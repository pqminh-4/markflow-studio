import { Router } from 'express';
import multer from 'multer';
import { requireApiKey, type AuthenticatedRequest } from '../middleware/auth';
import { store } from '../config/store';
import { processImageBuffer } from '../services/imageProcessor';
import { formatOutputFilename } from '../services/namingService';
import type { OutputFormat, WatermarkPosition, WatermarkType } from '../types';

export const n8nRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

/**
 * Endpoint dành cho luồng n8n số 2 (Auto-Ingest Watermark):
 * n8n nhận ảnh mới (từ Form / Drive / Webhook) -> gọi POST /api/n8n/auto-process
 * kèm header `x-api-key` -> nhận về ảnh đã đóng dấu & chuẩn hóa WebP.
 */
n8nRouter.post(
  '/auto-process',
  requireApiKey,
  upload.single('file'),
  async (req: AuthenticatedRequest, res) => {
    try {
      let inputBuffer: Buffer | null = null;
      let originalName = req.body.filename || 'n8n_incoming.png';

      if (req.file) {
        inputBuffer = req.file.buffer;
        originalName = req.file.originalname;
      } else if (req.body.imageBase64) {
        const clean = String(req.body.imageBase64).replace(/^data:image\/\w+;base64,/, '');
        inputBuffer = Buffer.from(clean, 'base64');
      }

      if (!inputBuffer) {
        res.status(400).json({ error: 'Cần truyền tệp `file` (multipart) hoặc `imageBase64`.' });
        return;
      }

      const presets = await store.listPresets();
      const matchedPreset = presets.find((p) => p.id === req.body.presetId) || presets[0];

      const result = await processImageBuffer(inputBuffer, {
        watermarkType: (req.body.watermarkType as WatermarkType) || matchedPreset?.watermarkType || 'TEXT',
        watermarkText: req.body.watermarkText || matchedPreset?.watermarkText || '© HUTECH Auto-n8n',
        position: (req.body.position as WatermarkPosition) || matchedPreset?.position || 'bottom-right',
        opacity: req.body.opacity ? parseFloat(req.body.opacity) : matchedPreset?.opacity || 0.6,
        fontSize: req.body.fontSize ? parseInt(req.body.fontSize, 10) : matchedPreset?.fontSize || 30,
        rotation: req.body.rotation ? parseInt(req.body.rotation, 10) : matchedPreset?.rotation || 0,
        color: req.body.color || matchedPreset?.color || '#FFFFFF',
        targetWidth: req.body.targetWidth ? parseInt(req.body.targetWidth, 10) : matchedPreset?.targetWidth || 1200,
        targetHeight: req.body.targetHeight ? parseInt(req.body.targetHeight, 10) : matchedPreset?.targetHeight || 630,
        fitMode: matchedPreset?.fitMode || 'cover',
        outputFormat: (req.body.outputFormat as OutputFormat) || matchedPreset?.outputFormat || 'webp',
        quality: matchedPreset?.quality || 84,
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
          ? Number((((result.originalSize - result.outputSize) / result.originalSize) * 100).toFixed(1))
          : 0;

      const job = await store.createJob(
        {
          userId: req.user?.id || 'usr_nhom7_lead',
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
      res.status(500).json({
        error: 'n8n auto-process gặp lỗi.',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  }
);
