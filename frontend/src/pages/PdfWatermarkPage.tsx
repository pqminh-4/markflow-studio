import React, { useRef, useState } from 'react';
import { FileText, Sparkles, Play, Download, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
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
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL • HUTECH NHOM 7');
  const [opacity, setOpacity] = useState(0.26);
  const [fontSize, setFontSize] = useState(38);
  const [rotation, setRotation] = useState(38);
  const [color, setColor] = useState('#4F46E5');
  const [pageRange, setPageRange] = useState('all');
  const [includeFooter, setIncludeFooter] = useState(true);
  const [footerBrand, setFooterBrand] = useState('MarkFlow Studio • HUTECH CMP186');
  const [prefix, setPrefix] = useState('DOC');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    zipFilename: string;
    zipBase64: string;
    zipSize: number;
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
        namingPattern: '{prefix}_WM_{index}_{date}',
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
          <div className="bg-white rounded-2xl border-2 border-dashed border-emerald-300 p-7 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Đóng dấu bản quyền & Chân trang chuẩn hóa Tài liệu PDF hàng loạt
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Dành cho Brochure, Đề cương, Hồ sơ báo giá, Tài liệu nội bộ bằng lõi <code>pdf-lib</code>.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  setPdfFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }
              }}
            />
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => inputRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Chọn tệp PDF từ máy
              </button>
              <button
                onClick={handleLoadSamplePdf}
                className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Nạp Brochure PDF mẫu (2 trang)
              </button>
            </div>
          </div>

          {/* Queue list */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900 mb-3">
              Tài liệu PDF trong hàng đợi ({pdfFiles.length})
            </h4>
            {pdfFiles.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Chưa có tệp PDF nào. Nhấn &ldquo;Nạp Brochure PDF mẫu&rdquo; để kiểm thử ngay.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {pdfFiles.map((f, idx) => (
                  <li key={`${f.name}-${idx}`} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                      <span className="font-medium text-slate-800 truncate">{f.name}</span>
                      <span className="font-mono text-slate-400">{formatBytes(f.size)}</span>
                    </div>
                    <button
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Hoàn tất đóng dấu {result.items.length} tài liệu PDF!
                </div>
                <button
                  onClick={() =>
                    downloadBase64File(result.zipBase64, result.zipFilename, 'application/zip')
                  }
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Tải gói ZIP ({formatBytes(result.zipSize)})
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {result.items.map((it) => (
                  <div key={it.outputName} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-mono font-semibold text-slate-900">{it.outputName}</div>
                      <div className="text-slate-500">
                        Đã đóng dấu {it.watermarkedPages}/{it.pageCount} trang •{' '}
                        {formatBytes(it.outputSize)}
                      </div>
                    </div>
                    <button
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
              Nội dung dấu chéo (Watermark)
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
                placeholder="all / first / 1-2"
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
