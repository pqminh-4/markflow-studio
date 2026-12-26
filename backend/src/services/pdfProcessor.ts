import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import type { PdfProcessOptions } from '../types';

export interface ProcessedPdfResult {
  buffer: Buffer;
  pageCount: number;
  watermarkedPages: number;
  originalSize: number;
  outputSize: number;
}

function toWinAnsiSafe(text: string): string {
  return text
    .replace(/©/g, '(c)')
    .replace(/•/g, '-')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .trim();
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

  if (spec === 'all' || spec === '') {
    for (let i = 0; i < totalPages; i++) result.add(i);
    return result;
  }
  if (spec === 'first') {
    if (totalPages > 0) result.add(0);
    return result;
  }
  if (spec === 'last') {
    if (totalPages > 0) result.add(totalPages - 1);
    return result;
  }

  for (const token of spec.split(',')) {
    const part = token.trim();
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = Math.max(1, parseInt(startStr, 10) || 1);
      const end = Math.min(totalPages, parseInt(endStr, 10) || totalPages);
      for (let p = start; p <= end; p++) result.add(p - 1);
    } else {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= totalPages) result.add(p - 1);
    }
  }

  if (result.size === 0) {
    for (let i = 0; i < totalPages; i++) result.add(i);
  }
  return result;
}

export async function processPdfBuffer(
  inputBuffer: Buffer,
  options: PdfProcessOptions
): Promise<ProcessedPdfResult> {
  const originalSize = inputBuffer.length;
  const pdfDoc = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const pages = pdfDoc.getPages();
  const targetIndices = parsePageIndices(options.pageRange, pages.length);

  const safeText = toWinAnsiSafe(options.watermarkText || 'CONFIDENTIAL - HUTECH NHOM 7');
  const safeFooter = toWinAnsiSafe(options.footerBrand || 'MarkFlow Studio - HUTECH CMP186');
  const { r, g, b } = hexToRgb(options.color || '#4F46E5');
  const opacity = Math.min(1, Math.max(0.08, options.opacity ?? 0.25));
  const fontSize = Math.min(84, Math.max(16, options.fontSize || 40));
  const rotation = Number.isFinite(options.rotation) ? options.rotation : 38;

  let watermarkedPages = 0;

  pages.forEach((page, idx) => {
    const { width, height } = page.getSize();

    if (targetIndices.has(idx)) {
      const textWidth = fontBold.widthOfTextAtSize(safeText, fontSize);
      const centerX = width / 2 - (textWidth / 2) * Math.cos((rotation * Math.PI) / 180);
      const centerY = height / 2 - (textWidth / 2) * Math.sin((rotation * Math.PI) / 180);

      page.drawText(safeText, {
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
      const footerLeft = `${safeFooter}`;
      const footerRight = `Page ${idx + 1} / ${pages.length}`;
      const rightWidth = fontRegular.widthOfTextAtSize(footerRight, 9);

      page.drawText(footerLeft, {
        x: 32,
        y: 18,
        size: 9,
        font: fontRegular,
        color: rgb(0.35, 0.39, 0.46),
        opacity: 0.85,
      });

      page.drawText(footerRight, {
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
  };
}
