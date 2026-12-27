import React from 'react';
import { Monitor, Smartphone, Youtube, Globe, Check, ArrowRight } from 'lucide-react';
import type { FitMode, OutputFormat, ScreenId, StudioConfig } from '../types';

interface ResizeStandardizePageProps {
  config: StudioConfig;
  onChangeConfig: (patch: Partial<StudioConfig>) => void;
  onNavigate: (s: ScreenId) => void;
}

const SOCIAL_PROFILES = [
  { name: 'Facebook Post / OG', w: 1200, h: 630, ratio: '1.91:1', icon: Globe },
  { name: 'Instagram Square', w: 1080, h: 1080, ratio: '1:1', icon: Monitor },
  { name: 'TikTok / IG Reels', w: 1080, h: 1920, ratio: '9:16', icon: Smartphone },
  { name: 'YouTube Thumbnail', w: 1280, h: 720, ratio: '16:9', icon: Youtube },
  { name: 'Web Hero Banner', w: 1920, h: 600, ratio: '16:5', icon: Globe },
  { name: 'Giữ nguyên gốc', w: null, h: null, ratio: 'Auto', icon: Monitor },
];

const FORMATS: { id: OutputFormat; label: string; desc: string }[] = [
  { id: 'webp', label: 'WebP (Khuyên dùng)', desc: 'Giảm 60–75% dung lượng, hỗ trợ trình duyệt hiện đại' },
  { id: 'avif', label: 'AVIF (Siêu nén)', desc: 'Chuẩn nén thế hệ mới cho web tải siêu nhanh' },
  { id: 'jpeg', label: 'JPEG (MozJPEG)', desc: 'Tương thích 100% thiết bị & in ấn phổ thông' },
  { id: 'png', label: 'PNG (Không mất nét)', desc: 'Giữ nền trong suốt & độ chi tiết đồ họa UI' },
];

export const ResizeStandardizePage: React.FC<ResizeStandardizePageProps> = ({
  config,
  onChangeConfig,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      {/* Social platform quick profiles */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-1">
          Chọn nhanh khung kích thước Truyền thông (Social & Web)
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Tự động cắt khung và chuẩn hóa tỷ lệ ảnh phù hợp từng kênh xuất bản.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SOCIAL_PROFILES.map((p) => {
            const Icon = p.icon;
            const selected =
              (config.targetWidth ?? null) === p.w && (config.targetHeight ?? null) === p.h;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() =>
                  onChangeConfig({
                    presetId: null,
                    targetWidth: p.w,
                    targetHeight: p.h,
                    presetName: p.name,
                  })
                }
                className={`p-4 rounded-xl border text-left transition flex items-start justify-between ${
                  selected
                    ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                    <Icon className="w-4 h-4 text-indigo-600" />
                    {p.name}
                  </div>
                  <div className="font-mono text-xs text-slate-600 mt-1">
                    {p.w && p.h ? `${p.w} × ${p.h} px` : 'Original Dimensions'} • {p.ratio}
                  </div>
                </div>
                {selected && (
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom dimensions + Format & Compression */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-900">
            Tùy chỉnh Kích thước & Chế độ Fit
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chiều rộng (Width px)
              </label>
              <input
                type="number"
                min={16}
                max={8000}
                placeholder="Auto"
                value={config.targetWidth ?? ''}
                onChange={(e) =>
                  onChangeConfig({
                    presetId: null,
                    targetWidth: e.target.value ? parseInt(e.target.value, 10) : null,
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chiều cao (Height px)
              </label>
              <input
                type="number"
                min={16}
                max={8000}
                placeholder="Auto"
                value={config.targetHeight ?? ''}
                onChange={(e) =>
                  onChangeConfig({
                    presetId: null,
                    targetHeight: e.target.value ? parseInt(e.target.value, 10) : null,
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Thuật toán co giãn (Sharp Fit Mode)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'cover', label: 'Cover (Cắt lấp đầy khung)' },
                  { id: 'contain', label: 'Contain (Giữ trọn nội dung)' },
                  { id: 'inside', label: 'Inside (Thu vừa trong khung)' },
                  { id: 'fill', label: 'Fill (Kéo khớp W×H)' },
                ] as { id: FitMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeConfig({ fitMode: m.id })}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left ${
                    config.fitMode === m.id
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Chất lượng nén (Quality)</span>
              <span className="font-mono text-indigo-700">{config.quality}%</span>
            </div>
            <input
              type="range"
              min={30}
              max={100}
              value={config.quality}
              onChange={(e) =>
                onChangeConfig({ quality: parseInt(e.target.value, 10) })
              }
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Định dạng Xuất chuẩn hóa</h4>
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeConfig({ outputFormat: f.id })}
                className={`w-full p-3.5 rounded-xl border text-left transition flex items-center justify-between ${
                  config.outputFormat === f.id
                    ? 'bg-indigo-50 border-indigo-500'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">{f.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{f.desc}</div>
                </div>
                <span className="font-mono text-xs font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                  .{f.id}
                </span>
              </button>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('presets-library')}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Lưu thành Brand Preset
            </button>
            <button
              type="button"
              onClick={() => onNavigate('batch-upload')}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1"
            >
              Sang xử lý Batch <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
