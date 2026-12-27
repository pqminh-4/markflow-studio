import sharp from 'sharp';
import { brandTokens } from '../config/brandTokens';
import type { ImageProcessOptions, WatermarkPosition } from '../types';

export interface ProcessedImageResult {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
  originalSize: number;
  outputSize: number;
}

const MAX_TILED_NODES = 400;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clamp(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function splitPosition(position: WatermarkPosition): [string, string] {
  if (position === 'center' || position === 'tiled') {
    return ['center', 'center'];
  }
  if (position.includes('-')) {
    const [v, h] = position.split('-');
    return [v || 'bottom', h || 'right'];
  }
  return ['bottom', 'right'];
}

function computeAnchor(
  position: WatermarkPosition,
  width: number,
  height: number,
  padding: number
): { x: number; y: number; textAnchor: 'start' | 'middle' | 'end'; baseline: string } {
  const [vPos, hPos] = splitPosition(position);

  let x = width - padding;
  let textAnchor: 'start' | 'middle' | 'end' = 'end';
  if (hPos === 'left') {
    x = padding;
    textAnchor = 'start';
  } else if (hPos === 'center') {
    x = Math.round(width / 2);
    textAnchor = 'middle';
  }

  let y = height - padding;
  let baseline = 'auto';
  if (vPos === 'top') {
    y = padding + 10;
    baseline = 'hanging';
  } else if (vPos === 'center') {
    y = Math.round(height / 2);
    baseline = 'central';
  }

  return { x, y, textAnchor, baseline };
}

function computeLogoTopLeft(
  position: WatermarkPosition,
  baseW: number,
  baseH: number,
  logoW: number,
  logoH: number,
  padding: number
): { left: number; top: number } {
  const [vPos, hPos] = splitPosition(position);

  let left = baseW - logoW - padding;
  if (hPos === 'left') {
    left = padding;
  } else if (hPos === 'center') {
    left = Math.round((baseW - logoW) / 2);
  }

  let top = baseH - logoH - padding;
  if (vPos === 'top') {
    top = padding;
  } else if (vPos === 'center') {
    top = Math.round((baseH - logoH) / 2);
  }

  return {
    left: Math.max(0, Math.min(Math.max(0, baseW - logoW), Math.round(left))),
    top: Math.max(0, Math.min(Math.max(0, baseH - logoH), Math.round(top))),
  };
}

function buildTextSvg(
  width: number,
  height: number,
  options: ImageProcessOptions
): Buffer {
  const rawText = (options.watermarkText || brandTokens.defaultWatermark).trim() || brandTokens.defaultWatermark;
  const text = escapeXml(rawText);
  const opacity = clamp(options.opacity, 0.05, 1, 0.5);
  const baseFontSize = clamp(options.fontSize, 12, 140, 32);
  const scaledFontSize = Math.max(
    14,
    Math.round(baseFontSize * (Math.min(width, height) / 720))
  );
  const color = /^#[0-9a-fA-F]{3,8}$/.test(options.color)
    ? options.color
    : '#FFFFFF';
  const rotation = clamp(options.rotation, -180, 180, 0);

  if (options.watermarkType === 'TILED' || options.position === 'tiled') {
    let stepX = Math.max(220, Math.round(scaledFontSize * rawText.length * 0.72));
    let stepY = Math.max(140, Math.round(scaledFontSize * 4.2));
    const rot = rotation === 0 ? -28 : rotation;

    // Safeguard against excessive SVG node count on very large canvases
    const spanX = width * 1.45;
    const spanY = height * 1.45;
    const estCols = Math.ceil(spanX / stepX);
    const estRows = Math.ceil(spanY / stepY);
    if (estCols * estRows > MAX_TILED_NODES) {
      const factor = Math.sqrt((estCols * estRows) / MAX_TILED_NODES);
      stepX = Math.ceil(stepX * factor);
      stepY = Math.ceil(stepY * factor);
    }

    const nodes: string[] = [];
    for (let y = -height * 0.2; y < height * 1.25; y += stepY) {
      for (let x = -width * 0.2; x < width * 1.25; x += stepX) {
        nodes.push(
          `<text x="${Math.round(x)}" y="${Math.round(y)}" fill="${color}" fill-opacity="${opacity}" font-size="${scaledFontSize}" font-weight="700" font-family="DejaVu Sans, Arial, sans-serif" transform="rotate(${rot} ${Math.round(x)} ${Math.round(y)})">${text}</text>`
        );
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${nodes.join('')}</svg>`;
    return Buffer.from(svg);
  }

  const padding = Math.max(18, Math.round(Math.min(width, height) * 0.04));
  const anchor = computeAnchor(options.position, width, height, padding);
  const transformAttr =
    rotation !== 0 ? ` transform="rotate(${rotation} ${anchor.x} ${anchor.y})"` : '';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <defs>
        <filter id="wm-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="2.2" flood-color="#000000" flood-opacity="0.45"/>
        </filter>
      </defs>
      <text
        x="${anchor.x}"
        y="${anchor.y}"
        text-anchor="${anchor.textAnchor}"
        dominant-baseline="${anchor.baseline}"
        fill="${color}"
        fill-opacity="${opacity}"
        font-size="${scaledFontSize}"
        font-weight="700"
        font-family="DejaVu Sans, Arial, sans-serif"
        filter="url(#wm-shadow)"${transformAttr}
      >${text}</text>
    </svg>
  `;
  return Buffer.from(svg);
}

async function prepareLogoOverlay(
  logoBuffer: Buffer,
  baseWidth: number,
  baseHeight: number,
  options: ImageProcessOptions
): Promise<{ buffer: Buffer; width: number; height: number }> {
  const opacity = clamp(options.opacity, 0.05, 1, 0.6);
  const rotation = clamp(options.rotation, -180, 180, 0);
  const logoScale = clamp(options.logoScale ?? 0.2, 0.08, 0.5, 0.2);

  const maxW = Math.max(40, Math.min(baseWidth, Math.round(baseWidth * logoScale)));
  const maxH = Math.max(32, Math.min(baseHeight, Math.round(baseHeight * 0.45)));

  let logoPipeline = sharp(logoBuffer, { failOn: 'none' })
    .resize({
      width: maxW,
      height: maxH,
      fit: 'inside',
      withoutEnlargement: false,
    })
    .ensureAlpha();

  if (rotation !== 0) {
    logoPipeline = logoPipeline.rotate(rotation, {
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
  }

  let rotatedBuf = await logoPipeline.png().toBuffer();
  let logoMeta = await sharp(rotatedBuf).metadata();
  let lw = logoMeta.width || maxW;
  let lh = logoMeta.height || maxH;

  // After rotation, ensure overlay never exceeds the base canvas
  if (lw > baseWidth || lh > baseHeight) {
    rotatedBuf = await sharp(rotatedBuf)
      .resize({
        width: Math.min(lw, baseWidth),
        height: Math.min(lh, baseHeight),
        fit: 'inside',
      })
      .png()
      .toBuffer();
    logoMeta = await sharp(rotatedBuf).metadata();
    lw = logoMeta.width || Math.min(lw, baseWidth);
    lh = logoMeta.height || Math.min(lh, baseHeight);
  }

  // True opacity scaling on transparent PNGs via Porter-Duff dest-in mask
  if (opacity < 0.999) {
    const alphaMask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${lw}" height="${lh}"><rect width="100%" height="100%" fill="#ffffff" fill-opacity="${opacity}"/></svg>`
    );
    rotatedBuf = await sharp(rotatedBuf)
      .composite([{ input: alphaMask, blend: 'dest-in' }])
      .png()
      .toBuffer();
  }

  return { buffer: rotatedBuf, width: lw, height: lh };
}

export async function processImageBuffer(
  inputBuffer: Buffer,
  options: ImageProcessOptions
): Promise<ProcessedImageResult> {
  const originalSize = inputBuffer.length;
  let pipeline = sharp(inputBuffer, { failOn: 'none' }).rotate();

  // Step 1: Resize / standardize dimensions if specified
  if (options.targetWidth || options.targetHeight) {
    pipeline = pipeline.resize({
      width: options.targetWidth || undefined,
      height: options.targetHeight || undefined,
      fit: options.fitMode || 'inside',
      withoutEnlargement: false,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    });
  }

  // Materialize resized base so we know exact target W x H for SVG/Logo overlay
  const resizedBuffer = await pipeline.toBuffer();
  const meta = await sharp(resizedBuffer).metadata();
  const width = meta.width || 800;
  const height = meta.height || 600;

  let compositePipeline = sharp(resizedBuffer);

  // Step 2: Apply Watermark (Logo or Text / Tiled)
  if (options.watermarkType === 'LOGO' && options.logoBuffer) {
    const padding = Math.max(16, Math.round(Math.min(width, height) * 0.04));
    const prepared = await prepareLogoOverlay(
      options.logoBuffer,
      width,
      height,
      options
    );
    const { left, top } = computeLogoTopLeft(
      options.position,
      width,
      height,
      prepared.width,
      prepared.height,
      padding
    );

    compositePipeline = compositePipeline.composite([
      {
        input: prepared.buffer,
        left,
        top,
        blend: 'over',
      },
    ]);
  } else {
    const svgOverlay = buildTextSvg(width, height, options);
    compositePipeline = compositePipeline.composite([
      {
        input: svgOverlay,
        top: 0,
        left: 0,
      },
    ]);
  }

  // Step 3: Format standardization & compression
  const quality = Math.round(clamp(options.quality, 10, 100, 85));
  const fmt = options.outputFormat || 'webp';

  if (fmt === 'webp') {
    compositePipeline = compositePipeline.webp({ quality });
  } else if (fmt === 'jpeg') {
    compositePipeline = compositePipeline.jpeg({ quality, mozjpeg: true });
  } else if (fmt === 'avif') {
    compositePipeline = compositePipeline.avif({ quality: Math.min(quality, 80) });
  } else {
    compositePipeline = compositePipeline.png({ compressionLevel: 8 });
  }

  const outputBuffer = await compositePipeline.toBuffer();
  const outMeta = await sharp(outputBuffer).metadata();

  return {
    buffer: outputBuffer,
    width: outMeta.width || width,
    height: outMeta.height || height,
    format: fmt,
    originalSize,
    outputSize: outputBuffer.length,
  };
}
