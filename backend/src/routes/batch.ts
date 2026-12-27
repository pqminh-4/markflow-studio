import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { brandTokens } from '../config/brandTokens';
import { store } from '../config/store';
import type { AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { processImageBuffer } from '../services/imageProcessor';
import {
  deduplicateFilename,
  formatOutputFilename,
} from '../services/namingService';
import { createZipBuffer } from '../services/batchZipService';
import {
  dispatchN8nWebhook,
  isWebhookEligible,
} from '../services/n8nWebhookService';
import type { ImageProcessOptions, MediaItemRecord } from '../types';

export const batchRouter = Router();

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/tiff',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB/file for Docker local
    files: 26, // up to 25 images + 1 logo
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
      return;
    }
    cb(
      new HttpError(
        400,
        `Định dạng tệp "${file.originalname}" (${file.mimetype}) không được hỗ trợ. Chỉ chấp nhận PNG, JPEG, WebP, AVIF, GIF, TIFF.`
      )
    );
  },
});

const optionalPositiveInt = z.preprocess(
  (v) => (v === '' || v === undefined || v === null ? undefined : Number(v)),
  z.number().int().min(16).max(8000).optional()
);

const imageOptionsSchema = z.object({
  watermarkType: z.enum(['TEXT', 'LOGO', 'TILED']).default('TEXT'),
  watermarkText: z.string().max(160).default(brandTokens.defaultWatermark),
  logoBase64: z.string().max(700_000).optional(),
  logoScale: z.coerce.number().min(0.08).max(0.5).default(0.2),
  position: z
    .enum([
      'top-left',
      'top-center',
      'top-right',
      'center-left',
      'center',
      'center-right',
      'bottom-left',
      'bottom-center',
      'bottom-right',
      'tiled',
    ])
    .default('bottom-right'),
  opacity: z.coerce.number().min(0.05).max(1).default(0.6),
  fontSize: z.coerce.number().min(12).max(140).default(32),
  rotation: z.coerce.number().min(-180).max(180).default(0),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{3,8}$/)
    .default('#FFFFFF'),
  targetWidth: optionalPositiveInt,
  targetHeight: optionalPositiveInt,
  fitMode: z.enum(['cover', 'contain', 'inside', 'fill']).default('cover'),
  outputFormat: z.enum(['webp', 'jpeg', 'png', 'avif']).default('webp'),
  quality: z.coerce.number().int().min(10).max(100).default(85),
});

function decodeBase64Image(raw?: string): Buffer | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
  if (!cleaned) return undefined;
  const buf = Buffer.from(cleaned, 'base64');
  return buf.length > 0 ? buf : undefined;
}

function parseImageOptions(
  body: Record<string, unknown>,
  logoBuffer?: Buffer
): ImageProcessOptions {
  const parsed = imageOptionsSchema.safeParse(body);
  if (!parsed.success) {
    throw new HttpError(
      400,
      'Tham số cấu hình xử lý ảnh không hợp lệ (kiểm tra kích thước, độ mờ, cỡ chữ hoặc màu sắc).'
    );
  }
  const data = parsed.data;
  const resolvedLogo = logoBuffer || decodeBase64Image(data.logoBase64);

  return {
    watermarkType: data.watermarkType,
    watermarkText: data.watermarkText,
    logoBuffer: resolvedLogo,
    logoScale: data.logoScale,
    position: data.position,
    opacity: data.opacity,
    fontSize: data.fontSize,
    rotation: data.rotation,
    color: data.color,
    targetWidth: data.targetWidth,
    targetHeight: data.targetHeight,
    fitMode: data.fitMode,
    outputFormat: data.outputFormat,
    quality: data.quality,
  };
}

batchRouter.post(
  '/preview',
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
      const imageFile = filesMap?.file?.[0];
      if (!imageFile) {
        res.status(400).json({ error: 'Vui lòng tải lên 1 hình ảnh để xem trước.' });
        return;
      }
      const logoFile = filesMap?.logo?.[0];
      const opts = parseImageOptions(req.body as Record<string, unknown>, logoFile?.buffer);
      const processed = await processImageBuffer(imageFile.buffer, opts);

      const savedPercent =
        processed.originalSize > 0
          ? Number(
              (
                ((processed.originalSize - processed.outputSize) /
                  processed.originalSize) *
                100
              ).toFixed(1)
            )
          : 0;

      const mime = `image/${processed.format === 'jpeg' ? 'jpeg' : processed.format}`;
      res.json({
        originalSize: processed.originalSize,
        outputSize: processed.outputSize,
        savedPercent,
        dimensions: `${processed.width}×${processed.height}`,
        format: processed.format,
        previewDataUrl: `data:${mime};base64,${processed.buffer.toString('base64')}`,
      });
    } catch (err) {
      next(err);
    }
  }
);

batchRouter.post(
  '/process',
  upload.fields([
    { name: 'files', maxCount: 25 },
    { name: 'logo', maxCount: 1 },
  ]),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
      const uploadedFiles = filesMap?.files || [];
      if (uploadedFiles.length === 0) {
        res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 tệp hình ảnh.' });
        return;
      }

      const logoFile = filesMap?.logo?.[0];
      const opts = parseImageOptions(req.body as Record<string, unknown>, logoFile?.buffer);
      const prefix = String(req.body.prefix || 'HUTECH').slice(0, 60);
      const presetName = String(req.body.presetName || 'Custom Studio').slice(0, 120);
      const namingPattern = String(
        req.body.namingPattern || '{prefix}_{preset}_{index}_{date}'
      ).slice(0, 120);

      const seenNames = new Map<string, number>();
      const zipEntries: { filename: string; buffer: Buffer }[] = [];
      const itemRecords: Omit<MediaItemRecord, 'id' | 'jobId'>[] = [];
      const previewItems: {
        originalName: string;
        outputName: string;
        originalSize: number;
        outputSize: number;
        dimensions: string;
        savedPercent: number;
        dataUrl: string;
      }[] = [];
      const failedItems: { originalName: string; error: string }[] = [];

      let totalOriginal = 0;
      let totalOutput = 0;

      for (let i = 0; i < uploadedFiles.length; i++) {
        const f = uploadedFiles[i];
        try {
          const result = await processImageBuffer(f.buffer, opts);
          const rawOutputName = formatOutputFilename(namingPattern, {
            originalName: f.originalname,
            prefix,
            presetSlug: presetName,
            index: i + 1,
            ext: result.format,
          });
          const outputName = deduplicateFilename(rawOutputName, seenNames);

          totalOriginal += result.originalSize;
          totalOutput += result.outputSize;

          zipEntries.push({ filename: outputName, buffer: result.buffer });

          const mime = `image/${result.format === 'jpeg' ? 'jpeg' : result.format}`;
          const savedPct =
            result.originalSize > 0
              ? Number(
                  (
                    ((result.originalSize - result.outputSize) /
                      result.originalSize) *
                    100
                  ).toFixed(1)
                )
              : 0;

          itemRecords.push({
            originalName: f.originalname,
            outputName,
            mimeType: mime,
            originalSize: result.originalSize,
            outputSize: result.outputSize,
            dimensions: `${result.width}×${result.height}`,
            status: 'DONE',
          });

          previewItems.push({
            originalName: f.originalname,
            outputName,
            originalSize: result.originalSize,
            outputSize: result.outputSize,
            dimensions: `${result.width}×${result.height}`,
            savedPercent: savedPct,
            dataUrl: `data:${mime};base64,${result.buffer.toString('base64')}`,
          });
        } catch (fileErr) {
          const msg =
            fileErr instanceof Error ? fileErr.message : 'Ảnh không hợp lệ hoặc bị hỏng.';
          failedItems.push({ originalName: f.originalname, error: msg });
          itemRecords.push({
            originalName: f.originalname,
            outputName: f.originalname,
            mimeType: f.mimetype || 'application/octet-stream',
            originalSize: f.size,
            outputSize: 0,
            dimensions: 'ERROR',
            status: 'FAILED',
          });
        }
      }

      if (previewItems.length === 0) {
        res.status(422).json({
          error: 'Không thể xử lý bất kỳ hình ảnh nào trong lô tải lên.',
          failedItems,
        });
        return;
      }

      const zipBuffer = await createZipBuffer(zipEntries);
      const totalSavedPercent =
        totalOriginal > 0
          ? Number((((totalOriginal - totalOutput) / totalOriginal) * 100).toFixed(1))
          : 0;

      const job = await store.createJob(
        {
          userId: req.user?.id || null,
          presetId: req.body.presetId ? String(req.body.presetId) : null,
          jobType: 'IMAGE_BATCH',
          status: failedItems.length > 0 ? 'PARTIAL' : 'COMPLETED',
          presetName,
          totalFiles: uploadedFiles.length,
          processedFiles: previewItems.length,
          originalBytes: totalOriginal,
          outputBytes: totalOutput,
          savedPercent: totalSavedPercent,
          namingPattern,
          completedAt: new Date().toISOString(),
        },
        itemRecords
      );

      let webhookDispatched = false;
      if (req.body.triggerWebhook !== 'false' && process.env.NODE_ENV !== 'test') {
        webhookDispatched = await isWebhookEligible('job.completed');
        if (webhookDispatched) {
          void dispatchN8nWebhook('job.completed', {
            jobId: job.id,
            jobType: job.jobType,
            presetName: job.presetName,
            totalFiles: job.totalFiles,
            processedFiles: job.processedFiles,
            failedFiles: failedItems.length,
            originalBytes: job.originalBytes,
            outputBytes: job.outputBytes,
            savedPercent: job.savedPercent,
          });
        }
      }

      if (req.query.download === 'zip') {
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="markflow_${job.id}.zip"`
        );
        res.send(zipBuffer);
        return;
      }

      res.json({
        job,
        items: previewItems,
        failedItems,
        webhookDispatched,
        zipFilename: `markflow_${job.id}.zip`,
        zipSize: zipBuffer.length,
        zipBase64: zipBuffer.toString('base64'),
      });
    } catch (err) {
      next(err);
    }
  }
);
