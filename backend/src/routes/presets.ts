import { Router } from 'express';
import { z } from 'zod';
import { brandTokens } from '../config/brandTokens';
import { store } from '../config/store';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth';

export const presetsRouter = Router();

const MAX_LOGO_BASE64_LENGTH = 700_000; // ~500KB binary PNG/WebP

const positionEnum = z.enum([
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
]);

const presetBaseShape = {
  name: z.string().trim().min(2).max(120),
  description: z.string().max(400),
  category: z.string().trim().min(1).max(40),
  watermarkType: z.enum(['TEXT', 'LOGO', 'TILED']),
  watermarkText: z.string().max(160),
  logoBase64: z
    .string()
    .max(MAX_LOGO_BASE64_LENGTH, 'Logo vượt quá giới hạn tối đa (~500KB).')
    .nullable()
    .optional(),
  position: positionEnum,
  opacity: z.coerce.number().min(0.05).max(1),
  fontSize: z.coerce.number().min(12).max(120),
  rotation: z.coerce.number().min(-180).max(180),
  color: z.string().regex(/^#[0-9a-fA-F]{3,8}$/, 'Mã màu HEX không hợp lệ.'),
  targetWidth: z.coerce.number().int().min(16).max(8000).nullable().optional(),
  targetHeight: z.coerce.number().int().min(16).max(8000).nullable().optional(),
  fitMode: z.enum(['cover', 'contain', 'inside', 'fill']),
  outputFormat: z.enum(['webp', 'jpeg', 'png', 'avif']),
  quality: z.coerce.number().int().min(10).max(100),
  namingPattern: z.string().trim().min(1).max(120),
  isDefault: z.boolean(),
};

const presetCreateSchema = z.object({
  name: presetBaseShape.name,
  description: presetBaseShape.description.default(''),
  category: presetBaseShape.category.default('BRAND'),
  watermarkType: presetBaseShape.watermarkType.default('TEXT'),
  watermarkText: presetBaseShape.watermarkText.default(brandTokens.defaultWatermark),
  logoBase64: presetBaseShape.logoBase64,
  position: presetBaseShape.position.default('bottom-right'),
  opacity: presetBaseShape.opacity.default(0.55),
  fontSize: presetBaseShape.fontSize.default(32),
  rotation: presetBaseShape.rotation.default(0),
  color: presetBaseShape.color.default('#FFFFFF'),
  targetWidth: presetBaseShape.targetWidth,
  targetHeight: presetBaseShape.targetHeight,
  fitMode: presetBaseShape.fitMode.default('cover'),
  outputFormat: presetBaseShape.outputFormat.default('webp'),
  quality: presetBaseShape.quality.default(85),
  namingPattern: presetBaseShape.namingPattern.default(
    '{prefix}_{preset}_{index}_{date}'
  ),
  isDefault: presetBaseShape.isDefault.default(false),
});

const presetUpdateSchema = z.object(presetBaseShape).partial();

presetsRouter.get('/', async (_req, res) => {
  const presets = await store.listPresets();
  res.json({ presets });
});

presetsRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = presetCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Dữ liệu Brand Preset không hợp lệ.',
      details: z.flattenError(parsed.error),
    });
    return;
  }

  const created = await store.createPreset({
    ...parsed.data,
    logoBase64: parsed.data.logoBase64 ?? null,
    userId: req.user?.id || null,
  });
  res.status(201).json({ preset: created });
});

presetsRouter.put('/:id', requireAuth, async (req, res) => {
  const parsed = presetUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Dữ liệu cập nhật Brand Preset không hợp lệ.',
      details: z.flattenError(parsed.error),
    });
    return;
  }

  const updated = await store.updatePreset(req.params.id, parsed.data);
  if (!updated) {
    res.status(404).json({ error: 'Không tìm thấy Brand Preset.' });
    return;
  }
  res.json({ preset: updated });
});

presetsRouter.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await store.deletePreset(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Không tìm thấy Brand Preset để xóa.' });
    return;
  }
  res.json({ deleted: true, id: req.params.id });
});
