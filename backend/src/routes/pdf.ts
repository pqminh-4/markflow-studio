import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { brandTokens } from '../config/brandTokens';
import { store } from '../config/store';
import type { AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import {
  InvalidPageRangeError,
  processPdfBuffer,
} from '../services/pdfProcessor';
import {
  deduplicateFilename,
  formatOutputFilename,
} from '../services/namingService';
import { createZipBuffer } from '../services/batchZipService';
import {
  dispatchN8nWebhook,
  isWebhookEligible,
} from '../services/n8nWebhookService';
import type { MediaItemRecord } from '../types';

export const pdfRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 15,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype.toLowerCase() === 'application/pdf';
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (isPdfMime || isPdfExt) {
      cb(null, true);
      return;
    }
    cb(
      new HttpError(
        400,
        `Tệp "${file.originalname}" không phải định dạng PDF hợp lệ.`
      )
    );
  },
});

const pdfOptionsSchema = z.object({
  watermarkText: z
    .string()
    .max(160)
    .default(`CONFIDENTIAL • ${brandTokens.brand}`),
  opacity: z.coerce.number().min(0.08).max(1).default(0.25),
  fontSize: z.coerce.number().min(16).max(84).default(40),
  rotation: z.coerce.number().min(-180).max(180).default(38),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{3,8}$/)
    .default(brandTokens.primaryColor),
  pageRange: z.string().max(80).default('all'),
  includeFooter: z
    .preprocess((v) => v !== 'false' && v !== false, z.boolean())
    .default(true),
  footerBrand: z.string().max(120).default(brandTokens.pdfFooter),
  prefix: z.string().max(60).default('DOC'),
  namingPattern: z.string().max(120).default('{prefix}_WM_{index}_{date}'),
});

pdfRouter.post(
  '/process',
  upload.array('files', 15),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'Vui lòng tải lên ít nhất 1 tài liệu PDF.' });
        return;
      }

      const parsed = pdfOptionsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Thông số cấu hình đóng dấu PDF không hợp lệ.',
          details: z.flattenError(parsed.error),
        });
        return;
      }

      const opts = parsed.data;
      const seenNames = new Map<string, number>();
      const zipEntries: { filename: string; buffer: Buffer }[] = [];
      const itemRecords: Omit<MediaItemRecord, 'id' | 'jobId'>[] = [];
      const processedResults: {
        originalName: string;
        outputName: string;
        pageCount: number;
        watermarkedPages: number;
        originalSize: number;
        outputSize: number;
        pdfBase64: string;
      }[] = [];
      const failedItems: { originalName: string; error: string }[] = [];

      let totalOriginal = 0;
      let totalOutput = 0;

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        try {
          const result = await processPdfBuffer(f.buffer, {
            watermarkText: opts.watermarkText,
            opacity: opts.opacity,
            fontSize: opts.fontSize,
            rotation: opts.rotation,
            color: opts.color,
            pageRange: opts.pageRange,
            includeFooter: opts.includeFooter,
            footerBrand: opts.footerBrand,
          });

          const rawOutputName = formatOutputFilename(opts.namingPattern, {
            originalName: f.originalname,
            prefix: opts.prefix,
            presetSlug: 'PDF',
            index: i + 1,
            ext: 'pdf',
          });
          const outputName = deduplicateFilename(rawOutputName, seenNames);

          totalOriginal += result.originalSize;
          totalOutput += result.outputSize;

          zipEntries.push({ filename: outputName, buffer: result.buffer });
          itemRecords.push({
            originalName: f.originalname,
            outputName,
            mimeType: 'application/pdf',
            originalSize: result.originalSize,
            outputSize: result.outputSize,
            dimensions: `${result.pageCount} pages`,
            status: 'DONE',
          });

          processedResults.push({
            originalName: f.originalname,
            outputName,
            pageCount: result.pageCount,
            watermarkedPages: result.watermarkedPages,
            originalSize: result.originalSize,
            outputSize: result.outputSize,
            pdfBase64: result.buffer.toString('base64'),
          });
        } catch (fileErr) {
          if (fileErr instanceof InvalidPageRangeError) {
            res.status(400).json({ error: fileErr.message });
            return;
          }
          const msg =
            fileErr instanceof Error
              ? fileErr.message
              : 'Tệp PDF bị hỏng hoặc không thể đọc.';
          failedItems.push({ originalName: f.originalname, error: msg });
          itemRecords.push({
            originalName: f.originalname,
            outputName: f.originalname,
            mimeType: 'application/pdf',
            originalSize: f.size,
            outputSize: 0,
            dimensions: 'ERROR',
            status: 'FAILED',
          });
        }
      }

      if (processedResults.length === 0) {
        res.status(422).json({
          error: 'Không thể xử lý bất kỳ tài liệu PDF nào trong lô tải lên.',
          failedItems,
        });
        return;
      }

      const zipBuffer = await createZipBuffer(zipEntries);
      const job = await store.createJob(
        {
          userId: req.user?.id || null,
          presetId: null,
          jobType: 'PDF_BATCH',
          status: failedItems.length > 0 ? 'PARTIAL' : 'COMPLETED',
          presetName: `PDF Watermark (${opts.pageRange})`,
          totalFiles: files.length,
          processedFiles: processedResults.length,
          originalBytes: totalOriginal,
          outputBytes: totalOutput,
          savedPercent: 0,
          namingPattern: opts.namingPattern,
          completedAt: new Date().toISOString(),
        },
        itemRecords
      );

      let webhookDispatched = false;
      if (req.body.triggerWebhook !== 'false' && process.env.NODE_ENV !== 'test') {
        webhookDispatched = await isWebhookEligible('pdf.completed');
        if (webhookDispatched) {
          void dispatchN8nWebhook('pdf.completed', {
            jobId: job.id,
            totalFiles: job.totalFiles,
            processedFiles: job.processedFiles,
            failedFiles: failedItems.length,
            watermarkText: opts.watermarkText,
            pageRange: opts.pageRange,
          });
        }
      }

      res.json({
        job,
        items: processedResults,
        failedItems,
        webhookDispatched,
        zipFilename: `markflow_pdf_${job.id}.zip`,
        zipSize: zipBuffer.length,
        zipBase64: zipBuffer.toString('base64'),
      });
    } catch (err) {
      next(err);
    }
  }
);
