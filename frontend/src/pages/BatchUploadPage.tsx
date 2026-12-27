import React, { useRef } from 'react';
import {
  UploadCloud,
  Sparkles,
  Trash2,
  Play,
  SlidersHorizontal,
  FileImage,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import type { ScreenId, StudioConfig, UploadedPreviewFile } from '../types';
import { formatBytes, previewOutputFilename } from '../utils/sampleAssets';

interface BatchUploadPageProps {
  files: UploadedPreviewFile[];
  onAddFiles: (newFiles: File[]) => void;
  onRemoveFile: (id: string) => void;
  onClearFiles: () => void;
  onLoadSamples: () => Promise<void>;
  config: StudioConfig;
  onChangeConfig: (patch: Partial<StudioConfig>) => void;
  onRunBatch: () => Promise<void>;
  processing: boolean;
  onNavigate: (s: ScreenId) => void;
}

const VERCEL_SAFE_BYTES = 4 * 1024 * 1024; // 4 MB warning threshold for 4.5MB Hobby limit

export const BatchUploadPage: React.FC<BatchUploadPageProps> = ({
  files,
  onAddFiles,
  onRemoveFile,
  onClearFiles,
  onLoadSamples,
  config,
  onChangeConfig,
  onRunBatch,
  processing,
  onNavigate,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const totalQueueBytes = files.reduce((sum, item) => sum + item.file.size, 0);
  const exceedsVercelHint = totalQueueBytes > VERCEL_SAFE_BYTES;

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (list.length > 0) onAddFiles(list);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dropzone + Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="bg-white rounded-2xl border-2 border-dashed border-indigo-300 p-8 text-center hover:border-indigo-500 transition shadow-sm"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Kéo & thả nhiều hình ảnh vào đây (PNG, JPG, WebP, AVIF)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Hỗ trợ xử lý lô tới 25 ảnh/lần, tự động đóng dấu, resize và nén đóng gói ZIP.
            </p>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onAddFiles(Array.from(e.target.files));
                }
                e.target.value = '';
              }}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Chọn ảnh từ máy
              </button>
              <button
                type="button"
                onClick={onLoadSamples}
                className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-semibold hover:bg-emerald-100 transition inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Nạp 3 ảnh mẫu HUTECH
              </button>
            </div>
          </div>

          {exceedsVercelHint && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Lưu ý dung lượng ({formatBytes(totalQueueBytes)}):</strong> Gói Vercel
                Hobby giới hạn tổng kích thước request khoảng 4,5 MB. Nếu đang chạy trên Cloud
                Vercel, hãy chia nhỏ lô dưới 4 MB hoặc chạy bằng Docker Compose cục bộ (hỗ trợ
                tối đa 15 MB/ảnh).
              </div>
            </div>
          )}

          {processing && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-800">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang xử lý {files.length} ảnh qua Sharp Watermark + Archiver ZIP...
                </span>
                <span className="font-mono">PROCESSING</span>
              </div>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full w-2/3 animate-pulse" />
              </div>
            </div>
          )}

          {/* File queue list */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900">
                Hàng đợi xử lý ({files.length} ảnh • {formatBytes(totalQueueBytes)})
              </h4>
              {files.length > 0 && (
                <button
                  type="button"
                  onClick={onClearFiles}
                  className="text-xs text-rose-600 hover:underline font-medium"
                >
                  Xóa toàn bộ
                </button>
              )}
            </div>

            {files.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Chưa có ảnh nào trong hàng đợi. Hãy tải ảnh lên hoặc nhấn &ldquo;Nạp 3 ảnh mẫu
                HUTECH&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {files.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70"
                  >
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-16 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {item.file.name}
                      </div>
                      <div className="text-[11px] font-mono text-indigo-600 truncate">
                        →{' '}
                        {previewOutputFilename(config.namingPattern, {
                          originalName: item.file.name,
                          prefix: config.prefix,
                          presetSlug: config.presetName,
                          index: idx + 1,
                          ext: config.outputFormat,
                        })}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatBytes(item.file.size)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveFile(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                      title="Gỡ ảnh"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Naming rules & Active Preset summary */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileImage className="w-4 h-4 text-indigo-600" />
              Quy tắc Đổi tên Chuẩn hóa
            </h4>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tiền tố dự án ({'{prefix}'})
              </label>
              <input
                type="text"
                value={config.prefix}
                onChange={(e) => onChangeConfig({ prefix: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mẫu cấu trúc tên tệp
              </label>
              <input
                type="text"
                value={config.namingPattern}
                onChange={(e) => onChangeConfig({ namingPattern: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Hỗ trợ token: <code>{'{prefix}'}</code>, <code>{'{preset}'}</code>,{' '}
                <code>{'{index}'}</code>, <code>{'{date}'}</code>, <code>{'{orig}'}</code>
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="font-semibold text-slate-800">Tóm tắt cấu hình đang chọn:</div>
              <div className="flex justify-between text-slate-600">
                <span>Watermark:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {config.watermarkType} ({config.position})
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Kích thước đích:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {config.targetWidth && config.targetHeight
                    ? `${config.targetWidth}×${config.targetHeight}`
                    : 'Giữ nguyên gốc'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Định dạng & Nén:</span>
                <span className="font-mono font-semibold text-indigo-700 uppercase">
                  {config.outputFormat} • Q{config.quality}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('watermark-designer')}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center gap-1"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Sửa Watermark
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resize-standardize')}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sửa Resize
              </button>
            </div>

            <button
              type="button"
              onClick={onRunBatch}
              disabled={files.length === 0 || processing}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              {processing
                ? 'Đang xử lý Sharp Engine...'
                : `Chạy xử lý hàng loạt (${files.length} ảnh)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
