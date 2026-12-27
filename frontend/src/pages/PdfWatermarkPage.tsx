import React, { useRef, useState } from 'react';
import {
  FileText,
  Sparkles,
  Play,
  Download,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { brandTokens } from '../config/brandTokens';
import { api } from '../services/api';
import type { FailedBatchItem } from '../types';
import {
  downloadBase64File,
  formatBytes,
  generateSampleDemoPdf,
} from '../utils/sampleAssets';

interface PdfWatermarkPageProps {
  onJobCreated: () => Promise<void>;
}

export const PdfWatermarkPage: React.FC<PdfWatermarkPageProps> = ({
  onJobCreated,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [watermarkText, setWatermarkText] = useState(
    `BẢN QUYỀN • ${brandTokens.brand}`
  );
  const [opacity, setOpacity] = useState(0.26);
  const [fontSize, setFontSize] = useState(38);
  const [rotation, setRotation] = useState(38);
  const [color, setColor] = useState(brandTokens.primaryColor);
  const [pageRange, setPageRange] = useState('all');
  const [includeFooter, setIncludeFooter] = useState(true);
  const [footerBrand, setFooterBrand] = useState(brandTokens.pdfFooter);
  const [prefix, setPrefix] = useState('DOC');
  const [namingPattern, setNamingPattern] = useState('{prefix}_WM_{index}_{date}');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    zipFilename: string;
    zipBase64: string;
    zipSize: number;
    failedItems?: FailedBatchItem[];
    items: {
      originalName: string;
      outputName: string;
      pageCount: number;
      watermarkedPages: number;
      originalSize: number;
      outputSize: number;
      pdfBase64: string;
    }[];
  } | null>(null);

  const handleLoadSamplePdf = () => {
    const sample = generateSampleDemoPdf();
    setPdfFiles((prev) => [...prev, sample]);
  };

  const handleDropPdf = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const list = Array.from(e.dataTransfer.files).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (list.length > 0) {
      setPdfFiles((prev) => [...prev, ...list]);
    } else {
      setError('Vui lòng chỉ kéo thả tệp định dạng PDF (.pdf).');
    }
  };

  const handleRunPdf = async () => {
    if (pdfFiles.length === 0) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await api.processPdfBatch(pdfFiles, {
        watermarkText,
        opacity,
        fontSize,
        rotation,
        color,
        pageRange,
        includeFooter,
        footerBrand,
        prefix,
        namingPattern,
      });
      setResult(res);
      await onJobCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi xử lý PDF');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & queue */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDropPdf}
            className={`bg-white rounded-2xl border-2 border-dashed p-7 text-center shadow-sm transition ${
              isDragging
                ? 'border-emerald-500 bg-emerald-50/40'
                : 'border-emerald-300 hover:border-emerald-500'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Đóng dấu bản quyền & Chân trang chuẩn hóa Tài liệu PDF hàng loạt
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Kéo & thả tệp PDF hoặc chọn từ máy. Hỗ trợ đầy đủ{' '}
              <strong>Tiếng Việt có dấu (Noto Sans Unicode)</strong> qua lõi{' '}
              <code>pdf-lib</code>.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  setPdfFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }
                e.target.value = '';
              }}
            />
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Chọn tệp PDF từ máy
              </button>
              <button
                type="button"
                onClick={handleLoadSamplePdf}
                className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Nạp Brochure PDF mẫu (2 trang)
              </button>
            </div>
          </div>

          {/* Queue list */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900">
                Tài liệu PDF trong hàng đợi ({pdfFiles.length})
              </h4>
              {pdfFiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPdfFiles([])}
                  className="text-xs text-rose-600 hover:underline font-medium"
                >
                  Xóa toàn bộ
                </button>
              )}
            </div>
            {pdfFiles.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Chưa có tệp PDF nào. Kéo thả tệp vào khung trên hoặc nhấn &ldquo;Nạp Brochure PDF
                mẫu&rdquo;.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {pdfFiles.map((f, idx) => (
                  <li
                    key={`${f.name}-${idx}`}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                      <span className="font-medium text-slate-800 truncate">{f.name}</span>
                      <span className="font-mono text-slate-400">{formatBytes(f.size)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPdfFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          {/* Result card */}
          {result && (
            <div className="bg-white rounded-xl border border-emerald-200 p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Hoàn tất đóng dấu {result.items.length} tài liệu PDF!
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadBase64File(result.zipBase64, result.zipFilename, 'application/zip')
                  }
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Tải gói ZIP ({formatBytes(result.zipSize)})
                </button>
              </div>

              {result.failedItems && result.failedItems.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                  <div className="font-bold inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {result.failedItems.length} tệp PDF lỗi đã được bỏ qua:
                  </div>
                  {result.failedItems.map((fi, idx) => (
                    <div key={`${fi.originalName}-${idx}`} className="font-mono">
                      • {fi.originalName}: {fi.error}
                    </div>
                  ))}
                </div>
              )}

              <div className="divide-y divide-slate-100">
                {result.items.map((it, idx) => (
                  <div
                    key={`${it.outputName}-${idx}`}
                    className="py-2 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-mono font-semibold text-slate-900">{it.outputName}</div>
                      <div className="text-slate-500">
                        Đã đóng dấu {it.watermarkedPages}/{it.pageCount} trang •{' '}
                        {formatBytes(it.outputSize)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBase64File(it.pdfBase64, it.outputName, 'application/pdf')
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                    >
                      Tải PDF
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 h-fit">
          <h4 className="text-sm font-bold text-slate-900">Cấu hình Dấu bản quyền PDF</h4>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nội dung dấu chéo (hỗ trợ Tiếng Việt có dấu)
            </label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phạm vi trang
              </label>
              <input
                type="text"
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                placeholder="all / first / last / 1-2"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tiền tố xuất file
              </label>
              <input
                type="text"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mẫu tên tệp PDF xuất ra
            </label>
            <input
              type="text"
              value={namingPattern}
              onChange={(e) => setNamingPattern(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Độ mờ (Opacity)</span>
              <span className="font-mono">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.8}
              step={0.02}
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cỡ chữ ({fontSize}pt)
              </label>
              <input
                type="range"
                min={20}
                max={64}
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                className="w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Góc xoay ({rotation}°)
              </label>
              <input
                type="range"
                min={-60}
                max={60}
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeFooter}
                onChange={(e) => setIncludeFooter(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Đóng dấu chân trang (Thương hiệu + Số trang)
            </label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-7 h-7 rounded border border-slate-300"
            />
          </div>

          {includeFooter && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nhãn chân trang chuẩn hóa
              </label>
              <input
                type="text"
                value={footerBrand}
                onChange={(e) => setFooterBrand(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleRunPdf}
            disabled={pdfFiles.length === 0 || processing}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {processing ? 'Đang xử lý pdf-lib...' : `Đóng dấu ${pdfFiles.length} tài liệu PDF`}
          </button>
        </div>
      </div>
    </div>
  );
};
