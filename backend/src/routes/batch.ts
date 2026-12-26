import { Router } from 'express';
import multer from 'multer';
import { store } from '../config/store';
import type { AuthenticatedRequest } from '../middleware/auth';
import { processImageBuffer } from '../services/imageProcessor';
import { formatOutputFilename } from '../services/namingService';
import { createZipBuffer } from '../services/batchZipService';
import { dispatchN8nWebhook } from '../services/n8nWebhookService';
import type {
  FitMode,
  ImageProcessOptions,
  MediaItemRecord,
  OutputFormat,
  WatermarkPosition,
  WatermarkType,
} from '../types';

export const batchRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB/file for Docker local
    files: 25,
  },
});

function parseImageOptions(body: Record<string, string | undefined>, logoBuffer?: Buffer): ImageProcessOptions {
  const targetWidth = body.targetWidth ? parseInt(body.targetWidth, 10) : undefined;
  const targetHeight = body.targetHeight ? parseInt(body.targetHeight, 10) : undefined;

  return {
    watermarkType: (body.watermarkType as WatermarkType) || 'TEXT',
    watermarkText: body.watermarkText || '© HUTECH IT • Nhóm 7',
    logoBuffer,
    position: (body.position as WatermarkPosition) || 'bottom-right',
    opacity: body.opacity ? parseFloat(body.opacity) : 0.6,
    fontSize: body.fontSize ? parseInt(body.fontSize, 10) : 32,
    rotation: body.rotation ? parseInt(body.rotation, 10) : 0,
    color: body.color || '#FFFFFF',
    targetWidth: targetWidth && targetWidth > 0 ? targetWidth : undefined,
    targetHeight: targetHeight && targetHeight > 0 ? targetHeight : undefined,
    fitMode: (body.fitMode as FitMode) || 'cover',
    outputFormat: (body.outputFormat as OutputFormat) || 'webp',
    quality: body.quality ? parseInt(body.quality, 10) : 85,
  };
}

batchRouter.post(
  '/preview',
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
      const imageFile = filesMap?.file?.[0];
      if (!imageFile) {
        res.status(400).json({ error: 'Vui lòng tải lên 1 hình ảnh để xem trước.' });
        return;
      }
      const logoFile = filesMap?.logo?.[0];
      const opts = parseImageOptions(req.body, logoFile?.buffer);
      const processed = await processImageBuffer(imageFile.buffer, opts);

      const savedPercent =
        processed.originalSize > 0
          ? Number(
              (
                ((processed.originalSize - processed.outputSize) / processed.originalSize) *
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
      res.status(500).json({
        error: 'Không thể xử lý ảnh xem trước.',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  }
);

batchRouter.post(
  '/process',
  upload.fields([
    { name: 'files', maxCount: 25 },
    { name: 'logo', maxCount: 1 },
  ]),
  async (req: AuthenticatedRequest, res) => {
    try {
      const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
      const uploadedFiles = filesMap?.files || [];
      if (uploadedFiles.length === 0) {
        res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 tệp hình ảnh.' });
        return;
      }

      const logoFile = filesMap?.logo?.[0];
      const opts = parseImageOptions(req.body, logoFile?.buffer);
      const prefix = req.body.prefix || 'HUTECH';
      const presetName = req.body.presetName || 'Custom Studio';
      const namingPattern = req.body.namingPattern || '{prefix}_{preset}_{index}_{date}';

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

      let totalOriginal = 0;
      let totalOutput = 0;

      for (let i = 0; i < uploadedFiles.length; i++) {
        const f = uploadedFiles[i];
        const result = await processImageBuffer(f.buffer, opts);
        const outputName = formatOutputFilename(namingPattern, {
          originalName: f.originalname,
          prefix,
          presetSlug: presetName,
          index: i + 1,
          ext: result.format,
        });

        totalOriginal += result.originalSize;
        totalOutput += result.outputSize;

        zipEntries.push({ filename: outputName, buffer: result.buffer });

        const mime = `image/${result.format === 'jpeg' ? 'jpeg' : result.format}`;
        const savedPct =
          result.originalSize > 0
            ? Number(
                (((result.originalSize - result.outputSize) / result.originalSize) * 100).toFixed(1)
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
      }

      const zipBuffer = await createZipBuffer(zipEntries);
      const totalSavedPercent =
        totalOriginal > 0
          ? Number((((totalOriginal - totalOutput) / totalOriginal) * 100).toFixed(1))
          : 0;

      const job = await store.createJob(
        {
          userId: req.user?.id || 'usr_nhom7_lead',
          presetId: req.body.presetId || null,
          jobType: 'IMAGE_BATCH',
          status: 'COMPLETED',
          presetName,
          totalFiles: uploadedFiles.length,
          processedFiles: uploadedFiles.length,
          originalBytes: totalOriginal,
          outputBytes: totalOutput,
          savedPercent: totalSavedPercent,
          namingPattern,
          completedAt: new Date().toISOString(),
        },
        itemRecords
      );

      if (req.body.triggerWebhook !== 'false' && process.env.NODE_ENV !== 'test') {
        void dispatchN8nWebhook('job.completed', {
          jobId: job.id,
          jobType: job.jobType,
          presetName: job.presetName,
          totalFiles: job.totalFiles,
          originalBytes: job.originalBytes,
          outputBytes: job.outputBytes,
          savedPercent: job.savedPercent,
        });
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
        zipFilename: `markflow_${job.id}.zip`,
        zipSize: zipBuffer.length,
        zipBase64: zipBuffer.toString('base64'),
      });
    } catch (err) {
      res.status(500).json({
        error: 'Lỗi xử lý lô hình ảnh.',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  }
);
