export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

      // Decorative geometric circles
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = tpl.accent;
      ctx.beginPath();
      ctx.arc(1060, 180, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(180, 620, 180, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Clean card badge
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

      // Grid lines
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
 * Tạo một tệp PDF hợp lệ 2 trang ngay trên trình duyệt để Demo không cần chọn file ngoài.
 */
export function generateSampleDemoPdf(): File {
  const pdfText = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 7 0 R >> >> >> endobj
4 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 6 0 R /Resources << /Font << /F1 7 0 R >> >> >> endobj
5 0 obj << /Length 138 >> stream
BT /F1 22 Tf 60 740 Td (HUTECH - KHOA CONG NGHE THONG TIN) Tj 0 -36 Td /F1 14 Tf (Tai lieu truyen thong mau - Trang 1 - MarkFlow Studio CMP186) Tj ET
endstream endobj
6 0 obj << /Length 132 >> stream
BT /F1 22 Tf 60 740 Td (NHOM 7 - AUTO-WATERMARK PDF ENGINE) Tj 0 -36 Td /F1 14 Tf (Noi dung thu nghiem dong dau chong sao chep - Trang 2) Tj ET
endstream endobj
7 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 8
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000123 00000 n 
0000000246 00000 n 
0000000369 00000 n 
0000000558 00000 n 
0000000741 00000 n 
trailer << /Size 8 /Root 1 0 R >>
startxref
811
%%EOF`;
  return new File([pdfText], 'Brochure_TruyenThong_HUTECH_2026.pdf', {
    type: 'application/pdf',
  });
}
