import { Router } from 'express';
import multer from 'multer';
import { store } from '../config/store';
import type { AuthenticatedRequest } from '../middleware/auth';
import { processPdfBuffer } from '../services/pdfProcessor';
import { formatOutputFilename } from '../services/namingService';
import { createZipBuffer } from '../services/batchZipService';
import { dispatchN8nWebhook } from '../services/n8nWebhookService';
import type { MediaItemRecord } from '../types';

export const pdfRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 15,
  },
});

pdfRouter.post(
  '/process',
  upload.array('files', 15),
  async (req: AuthenticatedRequest, res) => {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'Vui lòng tải lên ít nhất 1 tài liệu PDF.' });
        return;
      }

      const watermarkText =
        req.body.watermarkText || 'CONFIDENTIAL - HUTECH NHOM 7';
      const opacity = req.body.opacity ? parseFloat(req.body.opacity) : 0.25;
      const fontSize = req.body.fontSize ? parseInt(req.body.fontSize, 10) : 40;
      const rotation = req.body.rotation ? parseInt(req.body.rotation, 10) : 38;
      const color = req.body.color || '#4F46E5';
      const pageRange = req.body.pageRange || 'all';
      const includeFooter = req.body.includeFooter !== 'false';
      const footerBrand =
        req.body.footerBrand || 'MarkFlow Studio - HUTECH CMP186';
      const prefix = req.body.prefix || 'DOC';
      const namingPattern = req.body.namingPattern || '{prefix}_WM_{index}_{date}';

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

      let totalOriginal = 0;
      let totalOutput = 0;

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const result = await processPdfBuffer(f.buffer, {
          watermarkText,
          opacity,
          fontSize,
          rotation,
          color,
          pageRange,
          includeFooter,
          footerBrand,
        });

        const outputName = formatOutputFilename(namingPattern, {
          originalName: f.originalname,
          prefix,
          presetSlug: 'PDF',
          index: i + 1,
          ext: 'pdf',
        });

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
      }

      const zipBuffer = await createZipBuffer(zipEntries);
      const job = await store.createJob(
        {
          userId: req.user?.id || 'usr_nhom7_lead',
          presetId: null,
          jobType: 'PDF_BATCH',
          status: 'COMPLETED',
          presetName: `PDF Watermark (${pageRange})`,
          totalFiles: files.length,
          processedFiles: files.length,
          originalBytes: totalOriginal,
          outputBytes: totalOutput,
          savedPercent: 0,
          namingPattern,
          completedAt: new Date().toISOString(),
        },
        itemRecords
      );

      if (req.body.triggerWebhook !== 'false' && process.env.NODE_ENV !== 'test') {
        void dispatchN8nWebhook('pdf.completed', {
          jobId: job.id,
          totalFiles: job.totalFiles,
          watermarkText,
          pageRange,
        });
      }

      res.json({
        job,
        items: processedResults,
        zipFilename: `markflow_pdf_${job.id}.zip`,
        zipSize: zipBuffer.length,
        zipBase64: zipBuffer.toString('base64'),
      });
    } catch (err) {
      res.status(500).json({
        error: 'Lỗi xử lý tài liệu PDF.',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  }
);
