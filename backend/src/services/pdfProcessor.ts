import fs from 'fs';
import path from 'path';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { brandTokens } from '../config/brandTokens';
import type { PdfProcessOptions } from '../types';

export interface ProcessedPdfResult {
  buffer: Buffer;
  pageCount: number;
  watermarkedPages: number;
  originalSize: number;
  outputSize: number;
  unicodeFontEmbedded: boolean;
}

export class InvalidPageRangeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPageRangeError';
  }
}

let cachedFonts: { regular: Uint8Array; bold: Uint8Array } | null | undefined;

function loadUnicodeFonts(): { regular: Uint8Array; bold: Uint8Array } | null {
  if (cachedFonts !== undefined) return cachedFonts;

  const dirCandidates = [
    path.resolve(__dirname, '../../assets/fonts'),
    path.resolve(process.cwd(), 'backend/assets/fonts'),
    path.resolve(process.cwd(), 'assets/fonts'),
  ];

  for (const dir of dirCandidates) {
    const regPath = path.join(dir, 'NotoSans-Regular.ttf');
    const boldPath = path.join(dir, 'NotoSans-Bold.ttf');
    try {
      if (fs.existsSync(regPath) && fs.existsSync(boldPath)) {
        cachedFonts = {
          regular: new Uint8Array(fs.readFileSync(regPath)),
          bold: new Uint8Array(fs.readFileSync(boldPath)),
        };
        return cachedFonts;
      }
    } catch {
      // Try next candidate
    }
  }

  cachedFonts = null;
  return null;
}

function toWinAnsiSafe(text: string): string {
  const cleaned = text
    .replace(/©/g, '(c)')
    .replace(/•/g, '-')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .trim();
  return cleaned || 'MARKFLOW STUDIO';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0.31, g: 0.27, b: 0.9 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

export function parsePageIndices(rangeSpec: string, totalPages: number): Set<number> {
  const spec = (rangeSpec || 'all').trim().toLowerCase();
  const result = new Set<number>();

  if (totalPages <= 0) {
    throw new InvalidPageRangeError('Tài liệu PDF không có trang nào để xử lý.');
  }

  if (spec === 'all' || spec === '') {
    for (let i = 0; i < totalPages; i++) result.add(i);
    return result;
  }
  if (spec === 'first') {
    result.add(0);
    return result;
  }
  if (spec === 'last') {
    result.add(totalPages - 1);
    return result;
  }

  const tokens = spec
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new InvalidPageRangeError(
      'Phạm vi trang không hợp lệ. Hãy dùng "all", "first", "last" hoặc dạng "1-3,5".'
    );
  }

  for (const part of tokens) {
    if (part.includes('-')) {
      const match = /^(\d+)-(\d+)$/.exec(part);
      if (!match) {
        throw new InvalidPageRangeError(
          `Định dạng phạm vi trang "${part}" không hợp lệ (ví dụ đúng: 1-3).`
        );
      }
      const start = parseInt(match[1], 10);
      const end = parseInt(match[2], 10);
      if (start < 1 || end < start) {
        throw new InvalidPageRangeError(
          `Phạm vi trang "${part}" không hợp lệ (trang đầu phải ≥ 1 và ≤ trang cuối).`
        );
      }
      if (start > totalPages) {
        throw new InvalidPageRangeError(
          `Phạm vi trang "${part}" vượt quá tổng số ${totalPages} trang của tài liệu.`
        );
      }
      const clampedEnd = Math.min(end, totalPages);
      for (let p = start; p <= clampedEnd; p++) result.add(p - 1);
    } else {
      if (!/^\d+$/.test(part)) {
        throw new InvalidPageRangeError(
          `Giá trị trang "${part}" không hợp lệ. Chỉ chấp nhận số trang hoặc "all"/"first"/"last".`
        );
      }
      const p = parseInt(part, 10);
      if (p < 1 || p > totalPages) {
        throw new InvalidPageRangeError(
          `Trang ${p} nằm ngoài phạm vi tài liệu (1–${totalPages}).`
        );
      }
      result.add(p - 1);
    }
  }

  if (result.size === 0) {
    throw new InvalidPageRangeError(
      `Không có trang nào khớp với phạm vi "${rangeSpec}".`
    );
  }
  return result;
}

export async function processPdfBuffer(
  inputBuffer: Buffer,
  options: PdfProcessOptions
): Promise<ProcessedPdfResult> {
  const originalSize = inputBuffer.length;
  const pdfDoc = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });

  const unicodeFonts = loadUnicodeFonts();
  let unicodeFontEmbedded = false;
  let fontBold;
  let fontRegular;

  if (unicodeFonts) {
    pdfDoc.registerFontkit(fontkit);
    fontBold = await pdfDoc.embedFont(unicodeFonts.bold, { subset: true });
    fontRegular = await pdfDoc.embedFont(unicodeFonts.regular, { subset: true });
    unicodeFontEmbedded = true;
  } else {
    fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  }

  const pages = pdfDoc.getPages();
  const targetIndices = parsePageIndices(options.pageRange, pages.length);

  const rawWatermark =
    (options.watermarkText || `CONFIDENTIAL • ${brandTokens.brand}`).trim() ||
    'CONFIDENTIAL';
  const rawFooter = (options.footerBrand || brandTokens.pdfFooter).trim() || brandTokens.pdfFooter;

  const drawWatermarkText = unicodeFontEmbedded
    ? rawWatermark
    : toWinAnsiSafe(rawWatermark);
  const drawFooterText = unicodeFontEmbedded
    ? rawFooter
    : toWinAnsiSafe(rawFooter);

  const { r, g, b } = hexToRgb(options.color || brandTokens.primaryColor);
  const opacity = Number.isFinite(options.opacity)
    ? Math.min(1, Math.max(0.08, options.opacity))
    : 0.25;
  const fontSize = Number.isFinite(options.fontSize)
    ? Math.min(84, Math.max(16, options.fontSize))
    : 40;
  const rotation = Number.isFinite(options.rotation)
    ? Math.min(180, Math.max(-180, options.rotation))
    : 38;

  let watermarkedPages = 0;

  pages.forEach((page, idx) => {
    const { width, height } = page.getSize();

    if (targetIndices.has(idx)) {
      const textWidth = fontBold.widthOfTextAtSize(drawWatermarkText, fontSize);
      const centerX =
        width / 2 - (textWidth / 2) * Math.cos((rotation * Math.PI) / 180);
      const centerY =
        height / 2 - (textWidth / 2) * Math.sin((rotation * Math.PI) / 180);

      page.drawText(drawWatermarkText, {
        x: Math.max(24, Math.min(width - 40, centerX)),
        y: Math.max(40, Math.min(height - 40, centerY)),
        size: fontSize,
        font: fontBold,
        color: rgb(r, g, b),
        opacity,
        rotate: degrees(rotation),
      });
      watermarkedPages += 1;
    }

    if (options.includeFooter) {
      const footerRight = `Trang ${idx + 1} / ${pages.length}`;
      const rightLabel = unicodeFontEmbedded
        ? footerRight
        : `Page ${idx + 1} / ${pages.length}`;
      const rightWidth = fontRegular.widthOfTextAtSize(rightLabel, 9);

      page.drawText(drawFooterText, {
        x: 32,
        y: 18,
        size: 9,
        font: fontRegular,
        color: rgb(0.35, 0.39, 0.46),
        opacity: 0.85,
      });

      page.drawText(rightLabel, {
        x: Math.max(32, width - rightWidth - 32),
        y: 18,
        size: 9,
        font: fontRegular,
        color: rgb(0.35, 0.39, 0.46),
        opacity: 0.85,
      });
    }
  });

  const savedBytes = await pdfDoc.save();
  const outputBuffer = Buffer.from(savedBytes);

  return {
    buffer: outputBuffer,
    pageCount: pages.length,
    watermarkedPages,
    originalSize,
    outputSize: outputBuffer.length,
    unicodeFontEmbedded,
  };
}
