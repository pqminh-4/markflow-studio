import React, { useEffect, useRef } from 'react';
import { Type, Image as ImageIcon, Grid3X3, ArrowRight } from 'lucide-react';
import type {
  ScreenId,
  StudioConfig,
  UploadedPreviewFile,
  WatermarkPosition,
} from '../types';

interface WatermarkDesignerPageProps {
  config: StudioConfig;
  onChangeConfig: (patch: Partial<StudioConfig>) => void;
  logoFile: File | null;
  onChangeLogo: (file: File | null) => void;
  sampleFile?: UploadedPreviewFile;
  onNavigate: (s: ScreenId) => void;
}

const POSITIONS: { id: WatermarkPosition; label: string }[] = [
  { id: 'top-left', label: '↖' },
  { id: 'top-center', label: '↑' },
  { id: 'top-right', label: '↗' },
  { id: 'center-left', label: '←' },
  { id: 'center', label: '•' },
  { id: 'center-right', label: '→' },
  { id: 'bottom-left', label: '↙' },
  { id: 'bottom-center', label: '↓' },
  { id: 'bottom-right', label: '↘' },
];

export const WatermarkDesignerPage: React.FC<WatermarkDesignerPageProps> = ({
  config,
  onChangeConfig,
  logoFile,
  onChangeLogo,
  sampleFile,
  onNavigate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 420;
    canvas.width = W;
    canvas.height = H;

    const drawWatermark = () => {
      ctx.save();
      ctx.globalAlpha = config.opacity;
      ctx.fillStyle = config.color;
      const fontPx = Math.max(14, Math.round(config.fontSize * 0.72));
      ctx.font = `700 ${fontPx}px Inter, Arial, sans-serif`;

      if (config.watermarkType === 'TILED' || config.position === 'tiled') {
        const text = config.watermarkText || 'MARKFLOW STUDIO';
        const rotRad = ((config.rotation === 0 ? -28 : config.rotation) * Math.PI) / 180;
        for (let y = -40; y < H + 80; y += 110) {
          for (let x = -60; x < W + 120; x += 220) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rotRad);
            ctx.fillText(text, 0, 0);
            ctx.restore();
          }
        }
      } else {
        const text =
          config.watermarkType === 'LOGO'
            ? `[LOGO: ${logoFile?.name || 'Brand.png'}]`
            : config.watermarkText || '© HUTECH IT • Nhóm 7';
        const pad = 28;
        const [vPos, hPos] =
          config.position === 'center' ? ['center', 'center'] : config.position.split('-');

        let x = W - pad;
        ctx.textAlign = 'right';
        if (hPos === 'left') {
          x = pad;
          ctx.textAlign = 'left';
        } else if (hPos === 'center') {
          x = W / 2;
          ctx.textAlign = 'center';
        }

        let y = H - pad;
        ctx.textBaseline = 'bottom';
        if (vPos === 'top') {
          y = pad;
          ctx.textBaseline = 'top';
        } else if (vPos === 'center') {
          y = H / 2;
          ctx.textBaseline = 'middle';
        }

        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 4;
        ctx.translate(x, y);
        ctx.rotate((config.rotation * Math.PI) / 180);
        ctx.fillText(text, 0, 0);
      }
      ctx.restore();
    };

    if (sampleFile) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(img, 0, 0, W, H);
        drawWatermark();
      };
      img.src = sampleFile.previewUrl;
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#312E81');
      grad.addColorStop(1, '#4F46E5');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.font = '700 26px Inter, sans-serif';
      ctx.fillText('LIVE CANVAS PREVIEW (720×420)', 140, 210);
      drawWatermark();
    }
  }, [config, sampleFile, logoFile]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Live Preview Canvas */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Xem trước trực tiếp (HTML5 Canvas)</h3>
            <p className="text-xs text-slate-500">
              Mọi thay đổi về vị trí, độ mờ, góc xoay hiển thị tức thời trước khi chạy batch.
            </p>
          </div>
          <span className="font-mono text-xs px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-semibold">
            {config.watermarkType}
          </span>
        </div>

        <div className="checkerboard-bg rounded-xl p-4 flex items-center justify-center flex-1 border border-slate-200">
          <canvas
            ref={canvasRef}
            className="max-w-full h-auto rounded-lg shadow-md border border-white/60"
          />
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={() => onNavigate('before-after')}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Kiểm tra Before–After bằng Backend
          </button>
          <button
            onClick={() => onNavigate('batch-upload')}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1"
          >
            Áp dụng cho Batch <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Thông số Đóng dấu Bản quyền</h3>

        {/* Mode selector */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'TEXT' as const, label: 'Chữ đơn', icon: Type },
            { id: 'TILED' as const, label: 'Lặp chéo', icon: Grid3X3 },
            { id: 'LOGO' as const, label: 'Logo PNG', icon: ImageIcon },
          ].map((m) => {
            const Icon = m.icon;
            const active = config.watermarkType === m.id;
            return (
              <button
                key={m.id}
                onClick={() =>
                  onChangeConfig({
                    watermarkType: m.id,
                    position: m.id === 'TILED' ? 'tiled' : 'bottom-right',
                  })
                }
                className={`py-2.5 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition ${
                  active
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {m.label}
              </button>
            );
          })}
        </div>

        {config.watermarkType === 'LOGO' ? (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tải tệp Logo PNG trong suốt
            </label>
            <input
              type="file"
              accept="image/png,image/webp"
              onChange={(e) => onChangeLogo(e.target.files?.[0] || null)}
              className="w-full text-xs border border-slate-300 rounded-lg p-2"
            />
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nội dung chữ bản quyền
            </label>
            <input
              type="text"
              value={config.watermarkText}
              onChange={(e) => onChangeConfig({ watermarkText: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
        )}

        {/* 9 positions grid */}
        {config.watermarkType !== 'TILED' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Vị trí neo (9 điểm)
            </label>
            <div className="grid grid-cols-3 gap-1.5 w-44">
              {POSITIONS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onChangeConfig({ position: p.id })}
                  className={`h-9 rounded-lg border text-sm font-bold transition ${
                    config.position === p.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sliders */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Độ mờ (Opacity)</span>
              <span className="font-mono">{Math.round(config.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={config.opacity}
              onChange={(e) => onChangeConfig({ opacity: parseFloat(e.target.value) })}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Cỡ chữ (px)</span>
              <span className="font-mono">{config.fontSize}px</span>
            </div>
            <input
              type="range"
              min={16}
              max={72}
              value={config.fontSize}
              onChange={(e) => onChangeConfig({ fontSize: parseInt(e.target.value, 10) })}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Góc xoay (độ)</span>
              <span className="font-mono">{config.rotation}°</span>
            </div>
            <input
              type="range"
              min={-60}
              max={60}
              value={config.rotation}
              onChange={(e) => onChangeConfig({ rotation: parseInt(e.target.value, 10) })}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Màu chữ Watermark</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.color}
                onChange={(e) => onChangeConfig({ color: e.target.value })}
                className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
              />
              <span className="font-mono text-xs text-slate-600">{config.color}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
