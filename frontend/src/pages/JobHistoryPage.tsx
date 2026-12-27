import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw,
  Filter,
  Search,
  ChevronDown,
  ChevronRight,
  Trash2,
  Lock,
} from 'lucide-react';
import type { BatchJob, UserInfo } from '../types';
import { api } from '../services/api';
import { formatBytes, formatSavedPercent } from '../utils/sampleAssets';

interface JobHistoryPageProps {
  user: UserInfo | null;
  onDemoLogin: () => Promise<void>;
  onJobDeleted: () => Promise<void>;
}

export const JobHistoryPage: React.FC<JobHistoryPageProps> = ({
  user,
  onDemoLogin,
  onJobDeleted,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'IMAGE_BATCH' | 'PDF_BATCH' | 'N8N_AUTO'>('ALL');
  const [search, setSearch] = useState('');
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailCache, setDetailCache] = useState<Record<string, BatchJob>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = useCallback(async (type: string, q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listJobs(type, q);
      setJobs(res.jobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch sử Job.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(filter, search);
  }, [filter, search, load]);

  const toggleExpand = async (job: BatchJob) => {
    if (expandedId === job.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(job.id);
    if (!detailCache[job.id]) {
      try {
        const res = await api.getJob(job.id);
        setDetailCache((prev) => ({ ...prev, [job.id]: res.job }));
      } catch {
        setDetailCache((prev) => ({ ...prev, [job.id]: job }));
      }
    }
  };

  const handleDeleteJob = async (id: string) => {
    setError(null);
    try {
      await api.deleteJob(id);
      setConfirmDeleteId(null);
      if (expandedId === id) setExpandedId(null);
      await load(filter, search);
      await onJobDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa phiên xử lý.');
    }
  };

  return (
    <div className="space-y-5">
      {!user && (
        <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            Đăng nhập JWT nếu cần xóa nhật ký phiên xử lý cũ.
          </span>
          <button
            type="button"
            onClick={() => void onDemoLogin()}
            className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
          >
            Đăng nhập nhanh Demo
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400" />
          {(
            [
              { id: 'ALL', label: 'Tất cả phiên' },
              { id: 'IMAGE_BATCH', label: 'Ảnh Batch (Sharp)' },
              { id: 'PDF_BATCH', label: 'Tài liệu PDF' },
              { id: 'N8N_AUTO', label: 'n8n Auto-Ingest' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã Job / Preset..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 w-48"
            />
          </div>
          <button
            type="button"
            onClick={() => void load(filter, search)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
        {jobs.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            {loading ? 'Đang tải lịch sử...' : 'Không tìm thấy phiên xử lý phù hợp.'}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-2 w-8" />
                <th className="py-2.5 pr-3">Mã Job</th>
                <th className="py-2.5 pr-3">Loại luồng</th>
                <th className="py-2.5 pr-3">Brand Preset / Mẫu tên</th>
                <th className="py-2.5 pr-3">Số tệp</th>
                <th className="py-2.5 pr-3">Dung lượng Gốc → Xuất</th>
                <th className="py-2.5 pr-3">Hiệu suất nén</th>
                <th className="py-2.5 pr-3">Thời gian</th>
                <th className="py-2.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((j) => {
                const isExpanded = expandedId === j.id;
                const detailed = detailCache[j.id] || j;
                const items = detailed.items || [];

                return (
                  <React.Fragment key={j.id}>
                    <tr className="hover:bg-slate-50">
                      <td className="py-3 pr-2">
                        <button
                          type="button"
                          onClick={() => void toggleExpand(j)}
                          title="Xem danh sách tệp chi tiết"
                          className="p-1 rounded hover:bg-slate-200 text-slate-500"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 pr-3 font-mono font-semibold text-slate-800">{j.id}</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                            j.jobType === 'IMAGE_BATCH'
                              ? 'bg-indigo-50 text-indigo-700'
                              : j.jobType === 'PDF_BATCH'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {j.jobType}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-900">{j.presetName}</div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {j.namingPattern}
                        </div>
                      </td>
                      <td className="py-3 pr-3 font-semibold">
                        {j.processedFiles}/{j.totalFiles}
                      </td>
                      <td className="py-3 pr-3 font-mono text-slate-600">
                        {formatBytes(j.originalBytes)} → {formatBytes(j.outputBytes)}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold font-mono ${
                            j.savedPercent >= 0
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {formatSavedPercent(j.savedPercent)}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-slate-500 font-mono">
                        {new Date(j.createdAt).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3 text-right">
                        {confirmDeleteId === j.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteJob(j.id)}
                            className="px-2 py-1 rounded bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700"
                          >
                            Xác nhận
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(j.id)}
                            title="Xóa phiên xử lý"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={9} className="px-6 py-4">
                          <div className="text-[11px] font-bold text-slate-700 mb-2">
                            Chi tiết tệp trong phiên {j.id} ({items.length} mục đã ghi nhận)
                          </div>
                          {items.length === 0 ? (
                            <p className="text-[11px] text-slate-400">
                              Phiên này không lưu danh sách tệp con chi tiết.
                            </p>
                          ) : (
                            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                              <table className="w-full text-left text-[11px]">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                  <tr>
                                    <th className="py-1.5 px-3">Tên gốc</th>
                                    <th className="py-1.5 px-3">Tên chuẩn hóa</th>
                                    <th className="py-1.5 px-3">Kích thước</th>
                                    <th className="py-1.5 px-3">Dung lượng</th>
                                    <th className="py-1.5 px-3">Trạng thái</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {items.map((it) => (
                                    <tr key={it.id}>
                                      <td className="py-1.5 px-3 text-slate-600">
                                        {it.originalName}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono font-semibold text-slate-800">
                                        {it.outputName}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono text-slate-500">
                                        {it.dimensions}
                                      </td>
                                      <td className="py-1.5 px-3 font-mono text-slate-600">
                                        {formatBytes(it.originalSize)} →{' '}
                                        {formatBytes(it.outputSize)}
                                      </td>
                                      <td className="py-1.5 px-3">
                                        <span
                                          className={`px-2 py-0.5 rounded-full font-semibold ${
                                            it.status === 'FAILED'
                                              ? 'bg-rose-50 text-rose-700'
                                              : 'bg-emerald-50 text-emerald-700'
                                          }`}
                                        >
                                          {it.status}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
