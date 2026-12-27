import path from 'path';

export interface NamingContext {
  originalName: string;
  prefix: string;
  presetSlug: string;
  index: number;
  ext: string;
  date?: Date;
}

export function slugify(input: string): string {
  return (
    input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'Asset'
  );
}

export function formatOutputFilename(
  pattern: string,
  ctx: NamingContext
): string {
  const now = ctx.date || new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  const rawBase = path.basename(ctx.originalName, path.extname(ctx.originalName));
  const paddedIndex = String(ctx.index).padStart(3, '0');
  const safePattern = (pattern || '{prefix}_{index}_{date}').trim();

  const rendered = safePattern
    .replace(/\{prefix\}/gi, slugify(ctx.prefix || 'MARKFLOW'))
    .replace(/\{preset\}/gi, slugify(ctx.presetSlug || 'STD'))
    .replace(/\{index\}/gi, paddedIndex)
    .replace(/\{date\}/gi, dateStr)
    .replace(/\{orig\}/gi, slugify(rawBase));

  const cleanBase = slugify(rendered);
  const cleanExt = ctx.ext.replace(/^\./, '').toLowerCase();
  return `${cleanBase}.${cleanExt}`;
}

export function deduplicateFilename(
  filename: string,
  seen: Map<string, number>
): string {
  const count = seen.get(filename) || 0;
  seen.set(filename, count + 1);
  if (count === 0) return filename;

  const dotIdx = filename.lastIndexOf('.');
  return dotIdx > 0
    ? `${filename.slice(0, dotIdx)}_${count}${filename.slice(dotIdx)}`
    : `${filename}_${count}`;
}
