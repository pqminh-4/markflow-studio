import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '../App';
import { NAV_ITEMS } from '../components/Layout';
import { formatBytes } from '../utils/sampleAssets';

describe('MarkFlow Studio Frontend — 12 Screens & Utilities', () => {
  it('defines exactly 12 navigation screens matching Figma & 6 members', () => {
    expect(NAV_ITEMS).toHaveLength(12);
  });

  it('renders MarkFlow Studio landing page and switches between screens cleanly', () => {
    render(<App />);
    expect(screen.getAllByText('MarkFlow Studio').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Tự động Đóng dấu Bản quyền/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Resize & Chuẩn hóa'));
    expect(
      screen.getByText(/Chọn nhanh khung kích thước Truyền thông/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Xử lý PDF hàng loạt'));
    expect(
      screen.getByText(/Đóng dấu bản quyền & Chân trang chuẩn hóa Tài liệu PDF/i)
    ).toBeInTheDocument();
  });

  it('formatBytes formats bytes, KB and MB accurately', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(1024 * 1024 * 2.5)).toBe('2.50 MB');
  });
});
