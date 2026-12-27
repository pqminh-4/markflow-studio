import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../App';
import { NAV_ITEMS } from '../components/Layout';
import {
  formatBytes,
  formatSavedPercent,
  generateSampleDemoPdf,
  previewOutputFilename,
} from '../utils/sampleAssets';

function mockApiFetch(options: { authedUser?: { id: string; email: string; fullName: string; role: string; apiKey: string } } = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith('/api/health')) {
      return new Response(
        JSON.stringify({ status: 'ok', service: 'MarkFlow Studio API', storage: 'memory-fallback', version: '1.2.0' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.endsWith('/api/health/stats')) {
      return new Response(
        JSON.stringify({
          storageMode: 'memory-fallback',
          totalJobs: 3,
          totalFiles: 20,
          totalPresets: 4,
          totalWebhookDispatches: 1,
          totalOriginalMB: 36.8,
          totalOutputMB: 13.0,
          savedMB: 23.8,
          avgSavedPercent: 64.7,
          byType: { IMAGE_BATCH: 1, PDF_BATCH: 1, N8N_AUTO: 1 },
          recentJobs: [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.endsWith('/api/presets')) {
      return new Response(JSON.stringify({ presets: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.endsWith('/api/auth/me') && options.authedUser) {
      return new Response(JSON.stringify({ user: options.authedUser }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

describe('MarkFlow Studio Frontend — 12 Screens, Routing, Security & Utilities', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '#/');
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defines exactly 12 navigation screens matching Figma & 6 members', () => {
    expect(NAV_ITEMS).toHaveLength(12);
  });

  it('renders MarkFlow Studio landing page, switches screens cleanly, and updates URL hash', async () => {
    mockApiFetch();
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/Tự động Đóng dấu Bản quyền/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Resize & Chuẩn hóa'));
    expect(
      screen.getByText(/Chọn nhanh khung kích thước Truyền thông/i)
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/resize-standardize');

    fireEvent.click(screen.getByText('Xử lý PDF hàng loạt'));
    expect(
      screen.getByText(/Đóng dấu bản quyền & Chân trang chuẩn hóa Tài liệu PDF/i)
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/pdf-watermark');
  });

  it('does not expose hardcoded admin API Key in Settings when unauthenticated', async () => {
    mockApiFetch();
    window.history.replaceState(null, '', '#/settings');
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/Bạn chưa đăng nhập tài khoản/i)).toBeInTheDocument();
    });
    expect(screen.queryByDisplayValue('mf_live_hutech_nhom7_2026')).toBeNull();
  });

  it('restores authenticated user session via GET /api/auth/me when JWT token exists', async () => {
    localStorage.setItem('markflow_token', 'jwt-demo-token');
    mockApiFetch({
      authedUser: {
        id: 'usr_nhom7_lead',
        email: 'dat.lm@hutech.edu.vn',
        fullName: 'Lê Minh Đạt (Nhóm trưởng - Nhóm 7)',
        role: 'ADMIN',
        apiKey: 'mf_live_restored_key_999',
      },
    });
    window.history.replaceState(null, '', '#/settings');
    render(<App />);
    await waitFor(() => {
      expect(screen.getByDisplayValue('mf_live_restored_key_999')).toBeInTheDocument();
    });
  });

  it('formats bytes, saved percentages (without double minus), and Vietnamese filenames matching Backend', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(1024 * 1024 * 2.5)).toBe('2.50 MB');

    expect(formatSavedPercent(73.5)).toBe('-73.5%');
    expect(formatSavedPercent(-15)).toBe('+15%');
    expect(formatSavedPercent(0)).toBe('0%');

    const out = previewOutputFilename('{prefix}_{preset}_{index}_{date}_{orig}', {
      originalName: 'Ảnh Sự Kiện Đại Học.png',
      prefix: 'Truyền-Thông',
      presetSlug: 'FB Post',
      index: 3,
      ext: 'webp',
      date: new Date('2026-12-26T00:00:00Z'),
    });
    expect(out).toBe('Truyen-Thong_FB_Post_003_20261226_Anh_Su_Kien_Dai_Hoc.webp');
  });

  it('generates a structurally valid sample PDF with xref table', async () => {
    const pdf = generateSampleDemoPdf();
    expect(pdf.type).toBe('application/pdf');
    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(pdf);
    });
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('xref');
    expect(text).toContain('%%EOF');
  });
});
