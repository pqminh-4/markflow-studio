import { describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { PDFDocument } from 'pdf-lib';
import { app } from '../app';
import { processImageBuffer } from '../services/imageProcessor';
import {
  InvalidPageRangeError,
  parsePageIndices,
  processPdfBuffer,
} from '../services/pdfProcessor';
import { formatOutputFilename } from '../services/namingService';

async function makeSamplePng(
  width = 640,
  height = 400,
  background = { r: 79, g: 70, b: 229, alpha: 1 }
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background,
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

describe('MarkFlow Studio Backend — Core Image, PDF & Batch Engines', () => {
  it('GET /api/health returns 200 OK with brand-kit metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('MarkFlow Studio API');
    expect(res.body.brand).toBeTruthy();
  });

  it('formatOutputFilename normalizes Vietnamese names and placeholders cleanly', () => {
    const out = formatOutputFilename('{prefix}_{preset}_{index}_{date}_{orig}', {
      originalName: 'Ảnh Sự Kiện Đại Học.png',
      prefix: 'Truyền Thông',
      presetSlug: 'FB Post',
      index: 7,
      ext: 'webp',
      date: new Date('2026-12-26T00:00:00Z'),
    });
    expect(out).toBe('Truyen_Thong_FB_Post_007_20261226_Anh_Su_Kien_Dai_Hoc.webp');
  });

  it('processImageBuffer applies TILED watermark, resizes and converts to WebP', async () => {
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

  it('processImageBuffer truly scales opacity on transparent PNG Logo and supports rotation', async () => {
    // Solid black base + solid white RGBA PNG logo -> at opacity 0.25, center pixel should be ~64 (not 255!)
    const base = await makeSamplePng(400, 300, { r: 0, g: 0, b: 0, alpha: 1 });
    const whiteLogo = await makeSamplePng(120, 120, { r: 255, g: 255, b: 255, alpha: 1 });

    const lowOpacity = await processImageBuffer(base, {
      watermarkType: 'LOGO',
      watermarkText: '',
      logoBuffer: whiteLogo,
      logoScale: 0.3,
      position: 'center',
      opacity: 0.25,
      fontSize: 32,
      rotation: 15,
      color: '#FFFFFF',
      fitMode: 'inside',
      outputFormat: 'png',
      quality: 100,
    });

    const fullOpacity = await processImageBuffer(base, {
      watermarkType: 'LOGO',
      watermarkText: '',
      logoBuffer: whiteLogo,
      logoScale: 0.3,
      position: 'center',
      opacity: 1,
      fontSize: 32,
      rotation: 15,
      color: '#FFFFFF',
      fitMode: 'inside',
      outputFormat: 'png',
      quality: 100,
    });

    const lowPixel = await sharp(lowOpacity.buffer)
      .extract({ left: 199, top: 149, width: 2, height: 2 })
      .raw()
      .toBuffer();
    const fullPixel = await sharp(fullOpacity.buffer)
      .extract({ left: 199, top: 149, width: 2, height: 2 })
      .raw()
      .toBuffer();

    // At 25% opacity on black, R channel is around 60-75; at 100% opacity, R channel is 255
    expect(lowPixel[0]).toBeGreaterThan(35);
    expect(lowPixel[0]).toBeLessThan(110);
    expect(fullPixel[0]).toBeGreaterThan(240);
  });

  it('processPdfBuffer embeds Unicode font for Vietnamese diacritics and validates pageRange strictly', async () => {
    const samplePdf = await makeSamplePdf(3);
    const indices = parsePageIndices('1-2', 3);
    expect(indices.size).toBe(2);

    expect(() => parsePageIndices('99-100', 3)).toThrow(InvalidPageRangeError);
    expect(() => parsePageIndices('3-1', 3)).toThrow(InvalidPageRangeError);
    expect(() => parsePageIndices('abc', 3)).toThrow(InvalidPageRangeError);

    const result = await processPdfBuffer(samplePdf, {
      watermarkText: '© HUTECH Nhóm 7 — Tài liệu mật tiếng Việt',
      opacity: 0.25,
      fontSize: 38,
      rotation: 38,
      color: '#4F46E5',
      pageRange: '1-2',
      includeFooter: true,
      footerBrand: 'MarkFlow Studio • Khoa CNTT',
    });

    expect(result.pageCount).toBe(3);
    expect(result.watermarkedPages).toBe(2);
    expect(result.unicodeFontEmbedded).toBe(true);
    expect(result.outputSize).toBeGreaterThan(samplePdf.length);

    const reloaded = await PDFDocument.load(result.buffer);
    expect(reloaded.getPageCount()).toBe(3);
  });

  it('POST /api/batch/process processes images, returns ZIP, and supports ?download=zip', async () => {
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
    expect(res.body.job.status).toBe('COMPLETED');
    expect(res.body.items).toHaveLength(2);
    expect(res.body.failedItems).toHaveLength(0);
    const zipBuf = Buffer.from(res.body.zipBase64, 'base64');
    expect(zipBuf.subarray(0, 2).toString('utf8')).toBe('PK');

    // Direct ZIP binary download query param
    const zipRes = await request(app)
      .post('/api/batch/process?download=zip')
      .field('triggerWebhook', 'false')
      .attach('files', img1, 'direct.png')
      .buffer(true)
      .parse((resStream, cb) => {
        const chunks: Buffer[] = [];
        resStream.on('data', (c: Buffer) => chunks.push(c));
        resStream.on('end', () => cb(null, Buffer.concat(chunks)));
      });

    expect(zipRes.status).toBe(200);
    expect(zipRes.headers['content-type']).toContain('application/zip');
    expect((zipRes.body as Buffer).subarray(0, 2).toString('utf8')).toBe('PK');
  });

  it('POST /api/batch/process handles partial failure gracefully and rejects non-image MIME via fileFilter', async () => {
    const goodImg = await makeSamplePng(300, 200);
    const corruptPng = Buffer.from('not-a-valid-png-binary');

    const partialRes = await request(app)
      .post('/api/batch/process')
      .field('triggerWebhook', 'false')
      .attach('files', goodImg, 'good.png')
      .attach('files', corruptPng, {
        filename: 'corrupt.png',
        contentType: 'image/png',
      });

    expect(partialRes.status).toBe(200);
    expect(partialRes.body.job.status).toBe('PARTIAL');
    expect(partialRes.body.items).toHaveLength(1);
    expect(partialRes.body.failedItems).toHaveLength(1);
    expect(partialRes.body.failedItems[0].originalName).toBe('corrupt.png');

    // Non-image MIME rejected cleanly as JSON 400
    const badMimeRes = await request(app)
      .post('/api/batch/process')
      .attach('files', Buffer.from('hello world'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(badMimeRes.status).toBe(400);
    expect(badMimeRes.body.error).toBeTruthy();
  });

  it('POST /api/pdf/process handles valid batches and returns 400 on invalid pageRange', async () => {
    const pdf1 = await makeSamplePdf(2);

    const badRangeRes = await request(app)
      .post('/api/pdf/process')
      .field('pageRange', '99-100')
      .field('triggerWebhook', 'false')
      .attach('files', pdf1, 'brochure.pdf');
    expect(badRangeRes.status).toBe(400);
    expect(badRangeRes.body.error).toContain('vượt quá');

    const okRes = await request(app)
      .post('/api/pdf/process')
      .field('watermarkText', 'HUTECH Nhóm 7 — Bảo mật')
      .field('pageRange', 'all')
      .field('includeFooter', 'true')
      .field('triggerWebhook', 'false')
      .attach('files', pdf1, 'brochure.pdf');

    expect(okRes.status).toBe(200);
    expect(okRes.body.job.jobType).toBe('PDF_BATCH');
    expect(okRes.body.items[0].pageCount).toBe(2);
    expect(okRes.body.items[0].watermarkedPages).toBe(2);
  });
});
