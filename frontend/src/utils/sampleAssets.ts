export function formatBytes(bytes: number): string {
  const safe = Number.isFinite(bytes) ? Math.max(0, bytes) : 0;
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatSavedPercent(pct: number): string {
  if (!Number.isFinite(pct) || pct === 0) return '0%';
  return pct > 0 ? `-${pct}%` : `+${Math.abs(pct)}%`;
}

export function slugifyFilenamePart(input: string): string {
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

export function previewOutputFilename(
  pattern: string,
  ctx: {
    originalName: string;
    prefix: string;
    presetSlug: string;
    index: number;
    ext: string;
    date?: Date;
  }
): string {
  const now = ctx.date || new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  const dotIdx = ctx.originalName.lastIndexOf('.');
  const rawBase =
    dotIdx > 0 ? ctx.originalName.slice(0, dotIdx) : ctx.originalName;
  const paddedIndex = String(ctx.index).padStart(3, '0');
  const safePattern = (pattern || '{prefix}_{index}_{date}').trim();

  const rendered = safePattern
    .replace(/\{prefix\}/gi, slugifyFilenamePart(ctx.prefix || 'MARKFLOW'))
    .replace(/\{preset\}/gi, slugifyFilenamePart(ctx.presetSlug || 'STD'))
    .replace(/\{index\}/gi, paddedIndex)
    .replace(/\{date\}/gi, dateStr)
    .replace(/\{orig\}/gi, slugifyFilenamePart(rawBase));

  const cleanBase = slugifyFilenamePart(rendered);
  const cleanExt = ctx.ext.replace(/^\./, '').toLowerCase();
  return `${cleanBase}.${cleanExt}`;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp logo đã chọn.'));
    reader.readAsDataURL(file);
  });
}

export function downloadBase64File(base64: string, filename: string, mime: string): void {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function generateSampleDemoImages(): Promise<File[]> {
  const templates = [
    {
      name: 'HUTECH_HoiThao_AI_2026.png',
      title: 'HUTECH IT SUMMIT 2026',
      subtitle: 'Khoa Công nghệ Thông tin • Sự kiện Truyền thông',
      c1: '#312E81',
      c2: '#4F46E5',
      accent: '#38BDF8',
    },
    {
      name: 'MarkFlow_SanPham_Banner.png',
      title: 'MEDIA ASSET PIPELINE',
      subtitle: 'Tự động hóa Đóng dấu & Chuẩn hóa Đa kênh',
      c1: '#0F172A',
      c2: '#0D9488',
      accent: '#34D399',
    },
    {
      name: 'SinhVien_CMP186_Nhom7.png',
      title: 'DEVOPS & CLOUD LAB',
      subtitle: 'Docker • GitHub Actions • Vercel • n8n',
      c1: '#1E1B4B',
      c2: '#7C3AED',
      accent: '#F472B6',
    },
  ];

  const files: File[] = [];
  for (const tpl of templates) {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 1280, 720);
      grad.addColorStop(0, tpl.c1);
      grad.addColorStop(1, tpl.c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      ctx.globalAlpha = 0.16;
      ctx.fillStyle = tpl.accent;
      ctx.beginPath();
      ctx.arc(1060, 180, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(180, 620, 180, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(90, 210, 280, 44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px Inter, Arial, sans-serif';
      ctx.fillText('MEDIA ORIGINAL • RAW PNG', 110, 238);

      ctx.font = '800 58px Inter, Arial, sans-serif';
      ctx.fillText(tpl.title, 90, 340);

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '500 28px Inter, Arial, sans-serif';
      ctx.fillText(tpl.subtitle, 90, 405);

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 64, 1152, 592);
    }

    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b || new Blob()), 'image/png')
    );
    files.push(new File([blob], tpl.name, { type: 'image/png' }));
  }
  return files;
}

/**
 * Tạo tệp PDF-1.4 chuẩn 2 trang ngay trên trình duyệt với bảng xref & /Length tính toán chính xác theo byte.
 */
export function generateSampleDemoPdf(): File {
  const encoder = new TextEncoder();
  const stream1 =
    'BT /F1 22 Tf 60 740 Td (HUTECH - KHOA CONG NGHE THONG TIN) Tj 0 -36 Td /F1 14 Tf (Tai lieu truyen thong mau - Trang 1 - MarkFlow Studio CMP186) Tj ET';
  const stream2 =
    'BT /F1 22 Tf 60 740 Td (NHOM 7 - AUTO-WATERMARK PDF ENGINE) Tj 0 -36 Td /F1 14 Tf (Noi dung thu nghiem dong dau chong sao chep - Trang 2) Tj ET';

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 7 0 R >> >> >>\nendobj\n',
    '4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 6 0 R /Resources << /Font << /F1 7 0 R >> >> >>\nendobj\n',
    `5 0 obj\n<< /Length ${encoder.encode(stream1).length} >>\nstream\n${stream1}\nendstream\nendobj\n`,
    `6 0 obj\n<< /Length ${encoder.encode(stream2).length} >>\nstream\n${stream2}\nendstream\nendobj\n`,
    '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  const header = '%PDF-1.4\n';
  const parts: string[] = [header];
  const offsets: number[] = [];
  let byteOffset = encoder.encode(header).length;

  for (const obj of objects) {
    offsets.push(byteOffset);
    parts.push(obj);
    byteOffset += encoder.encode(obj).length;
  }

  const xrefOffset = byteOffset;
  parts.push(`xref\n0 ${objects.length + 1}\n`);
  parts.push('0000000000 65535 f \n');
  for (const off of offsets) {
    parts.push(`${String(off).padStart(10, '0')} 00000 n \n`);
  }
  parts.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const bytes = encoder.encode(parts.join(''));
  return new File([bytes], 'Brochure_TruyenThong_HUTECH_2026.pdf', {
    type: 'application/pdf',
  });
}
