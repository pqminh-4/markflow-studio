import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  Sparkles,
  AlertTriangle,
  Columns2,
  SlidersHorizontal,
} from 'lucide-react';
import type { StudioConfig, UploadedPreviewFile } from '../types';
import { api } from '../services/api';
import { formatBytes, formatSavedPercent } from '../utils/sampleAssets';

interface BeforeAfterPageProps {
  sampleFile?: UploadedPreviewFile;
  config: StudioConfig;
  logoFile: File | null;
  onLoadSamples: () => Promise<void>;
}

export const BeforeAfterPage: React.FC<BeforeAfterPageProps> = ({
  sampleFile,
  config,
  logoFile,
  onLoadSamples,
}) => {
  const [sliderPos, setSliderPos] = useState(52);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [renderedSignature, setRenderedSignature] = useState<string | null>(null);
  const [afterData, setAfterData] = useState<{
    previewDataUrl: string;
    originalSize: number;
    outputSize: number;
    savedPercent: number;
    dimensions: string;
    format: string;
  } | null>(null);

  const currentSignature = useMemo(
    () =>
      JSON.stringify({
        fileId: sampleFile?.id || '',
        logoName: logoFile?.name || '',
        logoSize: logoFile?.size || 0,
        config,
      }),
    [sampleFile, logoFile, config]
  );

  const isStale = Boolean(afterData && renderedSignature !== currentSignature);

  const runServerPreview = async () => {
    if (!sampleFile) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.previewImage(sampleFile.file, config, logoFile);
      setAfterData(res);
      setRenderedSignature(currentSignature);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi gọi Backend Preview');
    } finally {
      setLoading(false);
    }
  };

  if (!sampleFile) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
        <h3 className="text-base font-bold text-slate-900">
          Chưa có ảnh mẫu để so sánh Trước / Sau
        </h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          Nạp nhanh bộ ảnh mẫu HUTECH để chạy thử trình so sánh kéo trượt trực tiếp với Sharp
          Backend.
        </p>
        <button
          type="button"
          onClick={onLoadSamples}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 inline-flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" /> Nạp ảnh mẫu HUTECH
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Đối chiếu trực tiếp Ảnh Gốc vs. Ảnh Đã Đóng Dấu (Sharp Engine)
          </h3>
          <p className="text-xs text-slate-500">
            Tệp kiểm thử: <span className="font-mono text-slate-700">{sampleFile.file.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('slider')}
              className={`px-2.5 py-1.5 rounded-md font-semibold inline-flex items-center gap-1 ${
                viewMode === 'slider'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Kéo trượt
            </button>
            <button
              type="button"
              onClick={() => setViewMode('side-by-side')}
              className={`px-2.5 py-1.5 rounded-md font-semibold inline-flex items-center gap-1 ${
                viewMode === 'side-by-side'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" /> Song song
            </button>
          </div>

          <button
            type="button"
            onClick={runServerPreview}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Đang kết xuất từ Backend...' : 'Kết xuất bản Sau bằng Sharp'}
          </button>
        </div>
      </div>

      {isStale && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            Cấu hình Watermark / Resize hoặc ảnh mẫu đã thay đổi so với bản kết xuất hiện tại.
          </span>
          <button
            type="button"
            onClick={runServerPreview}
            className="font-bold underline shrink-0"
          >
            Kết xuất lại ngay
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Metrics bar */}
      {afterData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-500">Dung lượng gốc</div>
            <div className="text-base font-bold font-mono text-slate-900">
              {formatBytes(afterData.originalSize)}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-500">Sau khi chuẩn hóa</div>
            <div className="text-base font-bold font-mono text-emerald-600">
              {formatBytes(afterData.outputSize)}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-500">Tỉ lệ tiết kiệm</div>
            <div
              className={`text-base font-bold font-mono ${
                afterData.savedPercent >= 0 ? 'text-indigo-600' : 'text-amber-600'
              }`}
            >
              {formatSavedPercent(afterData.savedPercent)}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5">
            <div className="text-[11px] text-slate-500">Kích thước & Định dạng</div>
            <div className="text-base font-bold font-mono text-slate-900 uppercase">
              {afterData.dimensions} • {afterData.format}
            </div>
          </div>
        </div>
      )}

      {/* Viewer */}
      {viewMode === 'slider' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="relative w-full max-w-3xl mx-auto aspect-video rounded-xl overflow-hidden border border-slate-200 select-none checkerboard-bg">
            {/* After image (bottom layer) */}
            <img
              src={afterData ? afterData.previewDataUrl : sampleFile.previewUrl}
              alt="Ảnh sau xử lý"
              className="absolute inset-0 w-full h-full object-contain"
            />

            {/* Before image clipped cleanly via clip-path without width distortion */}
            <img
              src={sampleFile.previewUrl}
              alt="Ảnh gốc"
              className="absolute inset-0 w-full h-full object-contain"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            />

            {/* Vertical divider */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)] pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            />

            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/75 text-white text-[11px] font-semibold">
              TRƯỚC (Ảnh gốc)
            </span>
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-indigo-600/90 text-white text-[11px] font-semibold">
              SAU ({afterData ? `${afterData.format.toUpperCase()} + Watermark` : 'Bấm kết xuất'})
            </span>
          </div>

          <div className="max-w-3xl mx-auto mt-4">
            <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
              <span>Kéo thanh trượt để so sánh độ nét & vị trí Watermark</span>
              <span className="font-mono">{sliderPos}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              value={sliderPos}
              onChange={(e) => setSliderPos(parseInt(e.target.value, 10))}
              className="w-full accent-indigo-600"
            />
            {config.targetWidth && config.targetHeight && (
              <p className="text-[11px] text-slate-500 mt-1.5">
                Mẹo: Nếu preset đang cắt sang tỷ lệ khác ảnh gốc (VD 1:1 hoặc 9:16), hãy chuyển sang
                chế độ <strong>Song song</strong> ở góc phải trên để quan sát toàn vẹn khung hình.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
            <div className="text-xs font-bold text-slate-700">TRƯỚC (Ảnh gốc)</div>
            <div className="checkerboard-bg rounded-xl overflow-hidden border border-slate-200 aspect-video flex items-center justify-center">
              <img
                src={sampleFile.previewUrl}
                alt="Ảnh gốc"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
            <div className="text-xs font-bold text-indigo-700">
              SAU ({afterData ? `${afterData.dimensions} • ${afterData.format.toUpperCase()}` : 'Chưa kết xuất'})
            </div>
            <div className="checkerboard-bg rounded-xl overflow-hidden border border-slate-200 aspect-video flex items-center justify-center">
              <img
                src={afterData ? afterData.previewDataUrl : sampleFile.previewUrl}
                alt="Ảnh sau xử lý"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
