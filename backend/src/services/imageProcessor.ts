import sharp from 'sharp';
import type { ImageProcessOptions, WatermarkPosition } from '../types';

export interface ProcessedImageResult {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
  originalSize: number;
  outputSize: number;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function computeAnchor(
  position: WatermarkPosition,
  width: number,
  height: number,
  padding: number
): { x: number; y: number; textAnchor: 'start' | 'middle' | 'end'; baseline: string } {
  const [vPos, hPos] =
    position === 'center'
      ? ['center', 'center']
      : position.includes('-')
        ? position.split('-')
        : ['bottom', 'right'];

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

function buildTextSvg(
  width: number,
  height: number,
  options: ImageProcessOptions
): Buffer {
  const text = escapeXml(options.watermarkText || '© MarkFlow Studio');
  const opacity = Math.min(1, Math.max(0.05, options.opacity ?? 0.5));
  const scaledFontSize = Math.max(
    14,
    Math.round((options.fontSize || 32) * (Math.min(width, height) / 720))
  );
  const color = /^#[0-9a-fA-F]{3,8}$/.test(options.color)
    ? options.color
    : '#FFFFFF';
  const rotation = Number.isFinite(options.rotation) ? options.rotation : 0;

  if (options.watermarkType === 'TILED' || options.position === 'tiled') {
    const stepX = Math.max(220, Math.round(scaledFontSize * text.length * 0.72));
    const stepY = Math.max(140, Math.round(scaledFontSize * 4.2));
    const rot = rotation === 0 ? -28 : rotation;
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

function mapPositionToGravity(position: WatermarkPosition): sharp.Gravity {
  const map: Record<WatermarkPosition, sharp.Gravity> = {
    'top-left': 'northwest',
    'top-center': 'north',
    'top-right': 'northeast',
    'center-left': 'west',
    center: 'center',
    'center-right': 'east',
    'bottom-left': 'southwest',
    'bottom-center': 'south',
    'bottom-right': 'southeast',
    tiled: 'center',
  };
  return map[position] || 'southeast';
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

  // Materialize resized base so we know exact target W x H for SVG overlay
  const resizedBuffer = await pipeline.toBuffer();
  const meta = await sharp(resizedBuffer).metadata();
  const width = meta.width || 800;
  const height = meta.height || 600;

  let compositePipeline = sharp(resizedBuffer);

  // Step 2: Apply Watermark (Logo or Text / Tiled)
  if (options.watermarkType === 'LOGO' && options.logoBuffer) {
    const logoTargetW = Math.max(48, Math.round(width * 0.2));
    const preparedLogo = await sharp(options.logoBuffer)
      .resize({ width: logoTargetW, withoutEnlargement: true })
      .ensureAlpha(Math.min(1, Math.max(0.1, options.opacity ?? 0.6)))
      .png()
      .toBuffer();

    compositePipeline = compositePipeline.composite([
      {
        input: preparedLogo,
        gravity: mapPositionToGravity(options.position),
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
  const quality = Math.min(100, Math.max(10, Math.round(options.quality || 85)));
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
