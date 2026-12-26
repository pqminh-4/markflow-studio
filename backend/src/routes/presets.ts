import { Router } from 'express';
import { z } from 'zod';
import { store } from '../config/store';
import type { AuthenticatedRequest } from '../middleware/auth';

export const presetsRouter = Router();

const presetSchema = z.object({
  name: z.string().min(2),
  description: z.string().default(''),
  category: z.string().default('BRAND'),
  watermarkType: z.enum(['TEXT', 'LOGO', 'TILED']).default('TEXT'),
  watermarkText: z.string().default('© HUTECH MarkFlow'),
  logoBase64: z.string().nullable().optional(),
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
  opacity: z.coerce.number().min(0.05).max(1).default(0.55),
  fontSize: z.coerce.number().min(12).max(120).default(32),
  rotation: z.coerce.number().min(-180).max(180).default(0),
  color: z.string().default('#FFFFFF'),
  targetWidth: z.coerce.number().int().positive().nullable().optional(),
  targetHeight: z.coerce.number().int().positive().nullable().optional(),
  fitMode: z.enum(['cover', 'contain', 'inside', 'fill']).default('cover'),
  outputFormat: z.enum(['webp', 'jpeg', 'png', 'avif']).default('webp'),
  quality: z.coerce.number().int().min(10).max(100).default(85),
  namingPattern: z.string().default('{prefix}_{preset}_{index}_{date}'),
  isDefault: z.boolean().default(false),
});

presetsRouter.get('/', async (_req, res) => {
  const presets = await store.listPresets();
  res.json({ presets });
});

presetsRouter.post('/', async (req: AuthenticatedRequest, res) => {
  const parsed = presetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dữ liệu Preset không hợp lệ.', details: parsed.error.flatten() });
    return;
  }

  const created = await store.createPreset({
    ...parsed.data,
    userId: req.user?.id || 'usr_nhom7_lead',
  });
  res.status(201).json({ preset: created });
});

presetsRouter.put('/:id', async (req, res) => {
  const updated = await store.updatePreset(req.params.id, req.body);
  if (!updated) {
    res.status(404).json({ error: 'Không tìm thấy Brand Preset.' });
    return;
  }
  res.json({ preset: updated });
});

presetsRouter.delete('/:id', async (req, res) => {
  const deleted = await store.deletePreset(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Không tìm thấy Brand Preset để xóa.' });
    return;
  }
  res.json({ deleted: true, id: req.params.id });
});
