import React, { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { StudioConfig, UploadedPreviewFile } from '../types';
import { api } from '../services/api';
import { formatBytes } from '../utils/sampleAssets';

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [afterData, setAfterData] = useState<{
    previewDataUrl: string;
    originalSize: number;
    outputSize: number;
    savedPercent: number;
    dimensions: string;
    format: string;
  } | null>(null);

  const runServerPreview = async () => {
    if (!sampleFile) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.previewImage(sampleFile.file, config, logoFile);
      setAfterData(res);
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
          Nạp nhanh bộ ảnh mẫu HUTECH để chạy thử trình so sánh kéo trượt trực tiếp với Sharp Backend.
        </p>
        <button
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
        <button
          onClick={runServerPreview}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-2 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Đang kết xuất từ Backend...' : 'Kết xuất bản Sau bằng Sharp'}
        </button>
      </div>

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
            <div className="text-base font-bold font-mono text-indigo-600">
              -{afterData.savedPercent}%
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

      {/* Interactive Before-After Slider */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="relative w-full max-w-3xl mx-auto aspect-video rounded-xl overflow-hidden border border-slate-200 select-none checkerboard-bg">
          {/* After image (bottom layer) */}
          <img
            src={afterData ? afterData.previewDataUrl : sampleFile.previewUrl}
            alt="Ảnh sau xử lý"
            className="w-full h-full object-contain"
          />

          {/* Before image clipped */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${sliderPos}%` }}
          >
            <img
              src={sampleFile.previewUrl}
              alt="Ảnh gốc"
              className="w-full h-full object-contain max-w-none"
              style={{ width: `${(100 / Math.max(1, sliderPos)) * 100}%` }}
            />
          </div>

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
        </div>
      </div>
    </div>
  );
};
