import { describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { PDFDocument } from 'pdf-lib';
import { app } from '../app';
import { processImageBuffer } from '../services/imageProcessor';
import { processPdfBuffer, parsePageIndices } from '../services/pdfProcessor';
import { formatOutputFilename } from '../services/namingService';

async function makeSamplePng(width = 640, height = 400): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 79, g: 70, b: 229, alpha: 1 },
    },
  })
    .png()
    .toBuffer();
}

async function makeSamplePdf(pageCount = 3): Promise<Buffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`HUTECH Media Document Page ${i + 1}`, { x: 50, y: 760, size: 18 });
  }
  const bytes = await doc.save();
  return Buffer.from(bytes);
}

describe('MarkFlow Studio Backend — Core Engine & API Tests', () => {
  it('GET /api/health returns 200 OK with service metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('MarkFlow Studio API');
  });

  it('formatOutputFilename normalizes Vietnamese names and placeholders cleanly', () => {
    const out = formatOutputFilename('{prefix}_{preset}_{index}_{date}', {
      originalName: 'Ảnh Sự Kiện HUTECH.png',
      prefix: 'Truyền Thông',
      presetSlug: 'FB Post',
      index: 7,
      ext: 'webp',
      date: new Date('2026-12-26T00:00:00Z'),
    });
    expect(out).toBe('Truyen_Thong_FB_Post_007_20261226.webp');
  });

  it('processImageBuffer applies watermark, resizes and converts to WebP', async () => {
    const sample = await makeSamplePng(800, 600);
    const result = await processImageBuffer(sample, {
      watermarkType: 'TILED',
      watermarkText: '© HUTECH IT • Nhóm 7',
      position: 'tiled',
      opacity: 0.35,
      fontSize: 28,
      rotation: -25,
      color: '#FFFFFF',
      targetWidth: 400,
      targetHeight: 300,
      fitMode: 'cover',
      outputFormat: 'webp',
      quality: 82,
    });

    expect(result.width).toBe(400);
    expect(result.height).toBe(300);
    expect(result.format).toBe('webp');
    expect(result.outputSize).toBeGreaterThan(100);
    const meta = await sharp(result.buffer).metadata();
    expect(meta.format).toBe('webp');
  });

  it('processPdfBuffer applies diagonal watermark and footer across chosen pages', async () => {
    const samplePdf = await makeSamplePdf(3);
    const indices = parsePageIndices('1-2', 3);
    expect(indices.size).toBe(2);

    const result = await processPdfBuffer(samplePdf, {
      watermarkText: '© HUTECH Nhóm 7 - Tài liệu mật',
      opacity: 0.25,
      fontSize: 38,
      rotation: 38,
      color: '#4F46E5',
      pageRange: '1-2',
      includeFooter: true,
      footerBrand: 'MarkFlow Studio',
    });

    expect(result.pageCount).toBe(3);
    expect(result.watermarkedPages).toBe(2);
    expect(result.outputSize).toBeGreaterThan(samplePdf.length);

    const reloaded = await PDFDocument.load(result.buffer);
    expect(reloaded.getPageCount()).toBe(3);
  });

  it('CRUD /api/presets creates, lists and deletes a Brand Preset', async () => {
    const createRes = await request(app).post('/api/presets').send({
      name: 'TikTok Vertical Test',
      description: 'Preset test CI/CD',
      watermarkType: 'TEXT',
      watermarkText: '© HUTECH',
      position: 'bottom-right',
      targetWidth: 1080,
      targetHeight: 1920,
      outputFormat: 'webp',
      quality: 82,
    });
    expect(createRes.status).toBe(201);
    const id = createRes.body.preset.id;
    expect(id).toBeTruthy();

    const listRes = await request(app).get('/api/presets');
    expect(listRes.status).toBe(200);
    expect(listRes.body.presets.some((p: { id: string }) => p.id === id)).toBe(true);

    const delRes = await request(app).delete(`/api/presets/${id}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);
  });

  it('POST /api/batch/process processes multiple images and returns ZIP archive', async () => {
    const img1 = await makeSamplePng(500, 350);
    const img2 = await makeSamplePng(600, 400);

    const res = await request(app)
      .post('/api/batch/process')
      .field('watermarkType', 'TEXT')
      .field('watermarkText', '© MarkFlow CI')
      .field('position', 'bottom-right')
      .field('targetWidth', '320')
      .field('targetHeight', '240')
      .field('outputFormat', 'webp')
      .field('prefix', 'CI')
      .field('triggerWebhook', 'false')
      .attach('files', img1, 'photo1.png')
      .attach('files', img2, 'photo2.png');

    expect(res.status).toBe(200);
    expect(res.body.job.totalFiles).toBe(2);
    expect(res.body.items).toHaveLength(2);
    expect(res.body.zipBase64.length).toBeGreaterThan(100);
    const zipBuf = Buffer.from(res.body.zipBase64, 'base64');
    // Standard ZIP magic header 'PK'
    expect(zipBuf.subarray(0, 2).toString('utf8')).toBe('PK');
  });

  it('POST /api/pdf/process processes PDF batch and records job history', async () => {
    const pdf1 = await makeSamplePdf(2);

    const res = await request(app)
      .post('/api/pdf/process')
      .field('watermarkText', 'HUTECH CMP186')
      .field('pageRange', 'all')
      .field('includeFooter', 'true')
      .field('triggerWebhook', 'false')
      .attach('files', pdf1, 'brochure.pdf');

    expect(res.status).toBe(200);
    expect(res.body.job.jobType).toBe('PDF_BATCH');
    expect(res.body.items[0].pageCount).toBe(2);
    expect(res.body.items[0].watermarkedPages).toBe(2);
  });

  it('POST /api/n8n/auto-process enforces x-api-key and processes image automatically', async () => {
    const img = await makeSamplePng(400, 300);

    const unauthorized = await request(app).post('/api/n8n/auto-process');
    expect(unauthorized.status).toBe(401);

    const okRes = await request(app)
      .post('/api/n8n/auto-process')
      .set('x-api-key', 'mf_live_hutech_nhom7_2026')
      .field('watermarkText', 'AUTO N8N')
      .attach('file', img, 'drive_upload.png');

    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.imageBase64.length).toBeGreaterThan(50);
  });
});
