import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { brandTokens } from '../config/brandTokens';
import { requireApiKey, type AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { store } from '../config/store';
import { processImageBuffer } from '../services/imageProcessor';
import { formatOutputFilename } from '../services/namingService';
import { dispatchN8nWebhook } from '../services/n8nWebhookService';

export const n8nRouter = Router();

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
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
      return;
    }
    cb(
      new HttpError(
        400,
        `Định dạng tệp "${file.originalname}" không phải hình ảnh hợp lệ.`
      )
    );
  },
});

const optionalNumber = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === '' || v === undefined || v === null ? undefined : Number(v)),
    z.number().min(min).max(max).optional()
  );

const n8nBodySchema = z.object({
  filename: z.string().max(160).optional(),
  imageBase64: z.string().optional(),
  presetId: z.string().max(80).optional(),
  watermarkType: z.enum(['TEXT', 'LOGO', 'TILED']).optional(),
  watermarkText: z.string().max(160).optional(),
  logoBase64: z.string().max(700_000).optional(),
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
    .optional(),
  opacity: optionalNumber(0.05, 1),
  fontSize: optionalNumber(12, 140),
  rotation: optionalNumber(-180, 180),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{3,8}$/)
    .optional(),
  targetWidth: optionalNumber(16, 8000),
  targetHeight: optionalNumber(16, 8000),
  outputFormat: z.enum(['webp', 'jpeg', 'png', 'avif']).optional(),
  quality: optionalNumber(10, 100),
});

function decodeBase64Buffer(raw?: string | null): Buffer | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
  if (!cleaned) return undefined;
  const buf = Buffer.from(cleaned, 'base64');
  return buf.length > 0 ? buf : undefined;
}

/**
 * Endpoint dành cho luồng n8n số 2 (Auto-Ingest Watermark):
 * n8n nhận ảnh mới (từ Form / Drive / Webhook) -> gọi POST /api/n8n/auto-process
 * kèm header `x-api-key` -> nhận về ảnh đã đóng dấu & chuẩn hóa WebP.
 */
n8nRouter.post(
  '/auto-process',
  requireApiKey,
  upload.single('file'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = n8nBodySchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          error: 'Tham số gửi lên /api/n8n/auto-process không hợp lệ.',
          details: z.flattenError(parsed.error),
        });
        return;
      }
      const body = parsed.data;

      let inputBuffer: Buffer | null = null;
      let originalName = body.filename || 'n8n_incoming.png';

      if (req.file) {
        inputBuffer = req.file.buffer;
        originalName = req.file.originalname;
      } else if (body.imageBase64) {
        inputBuffer = decodeBase64Buffer(body.imageBase64) || null;
      }

      if (!inputBuffer) {
        res.status(400).json({
          error: 'Cần truyền tệp `file` (multipart) hoặc `imageBase64`.',
        });
        return;
      }

      const presets = await store.listPresets();
      const matchedPreset =
        (body.presetId ? presets.find((p) => p.id === body.presetId) : undefined) ||
        presets.find((p) => p.isDefault) ||
        presets[0];

      const logoBuffer = decodeBase64Buffer(
        body.logoBase64 ?? matchedPreset?.logoBase64
      );

      const result = await processImageBuffer(inputBuffer, {
        watermarkType: body.watermarkType || matchedPreset?.watermarkType || 'TEXT',
        watermarkText:
          body.watermarkText ||
          matchedPreset?.watermarkText ||
          brandTokens.defaultWatermark,
        logoBuffer,
        position: body.position || matchedPreset?.position || 'bottom-right',
        opacity: body.opacity ?? matchedPreset?.opacity ?? 0.6,
        fontSize: body.fontSize ?? matchedPreset?.fontSize ?? 30,
        rotation: body.rotation ?? matchedPreset?.rotation ?? 0,
        color: body.color || matchedPreset?.color || '#FFFFFF',
        targetWidth: body.targetWidth ?? matchedPreset?.targetWidth ?? 1200,
        targetHeight: body.targetHeight ?? matchedPreset?.targetHeight ?? 630,
        fitMode: matchedPreset?.fitMode || 'cover',
        outputFormat: body.outputFormat || matchedPreset?.outputFormat || 'webp',
        quality: body.quality ?? matchedPreset?.quality ?? 84,
      });

      const outputName = formatOutputFilename(
        matchedPreset?.namingPattern || 'AUTO_{preset}_{index}_{date}',
        {
          originalName,
          prefix: 'N8N',
          presetSlug: matchedPreset?.name || 'AUTO',
          index: 1,
          ext: result.format,
        }
      );

      const savedPercent =
        result.originalSize > 0
          ? Number(
              (
                ((result.originalSize - result.outputSize) / result.originalSize) *
                100
              ).toFixed(1)
            )
          : 0;

      const job = await store.createJob(
        {
          userId: req.user?.id || null,
          presetId: matchedPreset?.id || null,
          jobType: 'N8N_AUTO',
          status: 'COMPLETED',
          presetName: matchedPreset?.name || 'n8n Auto Pipeline',
          totalFiles: 1,
          processedFiles: 1,
          originalBytes: result.originalSize,
          outputBytes: result.outputSize,
          savedPercent,
          namingPattern: matchedPreset?.namingPattern || 'N8N_AUTO',
          completedAt: new Date().toISOString(),
        },
        [
          {
            originalName,
            outputName,
            mimeType: `image/${result.format}`,
            originalSize: result.originalSize,
            outputSize: result.outputSize,
            dimensions: `${result.width}×${result.height}`,
            status: 'DONE',
          },
        ]
      );

      if (process.env.NODE_ENV !== 'test') {
        void dispatchN8nWebhook('n8n.ingest', {
          jobId: job.id,
          outputName,
          presetName: job.presetName,
          dimensions: `${result.width}×${result.height}`,
          savedPercent,
        });
      }

      res.json({
        success: true,
        jobId: job.id,
        outputName,
        dimensions: `${result.width}×${result.height}`,
        originalSize: result.originalSize,
        outputSize: result.outputSize,
        savedPercent,
        imageBase64: result.buffer.toString('base64'),
      });
    } catch (err) {
      next(err);
    }
  }
);
