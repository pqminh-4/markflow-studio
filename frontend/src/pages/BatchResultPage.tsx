import React from 'react';
import { Download, CheckCircle2, ArrowLeft, Package, Eye } from 'lucide-react';
import type { BatchResultPayload, ScreenId } from '../types';
import { downloadBase64File, formatBytes } from '../utils/sampleAssets';

interface BatchResultPageProps {
  result: BatchResultPayload | null;
  onNavigate: (s: ScreenId) => void;
}

export const BatchResultPage: React.FC<BatchResultPageProps> = ({
  result,
  onNavigate,
}) => {
  if (!result) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
        <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800">
          Chưa có kết quả xuất lô nào trong phiên này
        </h3>
        <p className="text-xs text-slate-500 mt-1 mb-5">
          Hãy sang Màn hình 03 (Batch Studio Upload) để chọn ảnh và chạy xử lý hàng loạt.
        </p>
        <button
          onClick={() => onNavigate('batch-upload')}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
        >
          Đi tới Batch Studio Upload
        </button>
      </div>
    );
  }

  const { job, items, zipBase64, zipFilename, zipSize } = result;

  const handleDownloadZip = () => {
    downloadBase64File(zipBase64, zipFilename, 'application/zip');
  };

  const handleDownloadSingle = (dataUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      {/* Banner summary */}
      <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-900">
                Xử lý hoàn tất {job.processedFiles}/{job.totalFiles} tệp!
              </h3>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {job.id}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Tổng dung lượng giảm từ <strong>{formatBytes(job.originalBytes)}</strong> xuống{' '}
              <strong className="text-emerald-700">{formatBytes(job.outputBytes)}</strong> (tiết
              kiệm <strong>{job.savedPercent}%</strong>). Đã gửi thông báo tự động tới Webhook n8n.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('batch-upload')}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Xử lý lô khác
          </button>
          <button
            onClick={handleDownloadZip}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition shadow-sm inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Tải gói ZIP ({formatBytes(zipSize)})
          </button>
        </div>
      </div>

      {/* Progress bar 100% */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
          <span>Tiến độ hoàn thành Pipeline (Sharp + Naming + Archiver ZIP)</span>
          <span className="text-emerald-600 font-mono">100% COMPLETED</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 w-full rounded-full" />
        </div>
      </div>

      {/* Detailed items table */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-slate-900">
            Chi tiết từng tài nguyên đã đóng dấu & chuẩn hóa
          </h4>
          <button
            onClick={() => onNavigate('before-after')}
            className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Mở trình so sánh Trước/Sau
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Xem trước</th>
                <th className="py-2 pr-3">Tên gốc → Tên chuẩn hóa</th>
                <th className="py-2 pr-3">Kích thước</th>
                <th className="py-2 pr-3">Dung lượng</th>
                <th className="py-2 pr-3">Tối ưu</th>
                <th className="py-2 text-right">Tải lẻ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((it) => (
                <tr key={it.outputName} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3">
                    <img
                      src={it.dataUrl}
                      alt={it.outputName}
                      className="w-20 h-12 object-cover rounded-lg border border-slate-200"
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="text-slate-400 line-through text-[11px]">{it.originalName}</div>
                    <div className="font-mono font-semibold text-slate-900">{it.outputName}</div>
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-600">{it.dimensions}</td>
                  <td className="py-2.5 pr-3 font-mono text-slate-700">
                    {formatBytes(it.originalSize)} → <strong>{formatBytes(it.outputSize)}</strong>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                      {it.savedPercent >= 0 ? `-${it.savedPercent}%` : `+${Math.abs(it.savedPercent)}%`}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => handleDownloadSingle(it.dataUrl, it.outputName)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Tải
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
