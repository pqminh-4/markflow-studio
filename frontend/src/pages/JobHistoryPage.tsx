import React, { useEffect, useState } from 'react';
import { RefreshCw, Filter } from 'lucide-react';
import type { BatchJob } from '../types';
import { api } from '../services/api';
import { formatBytes } from '../utils/sampleAssets';

export const JobHistoryPage: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | 'IMAGE_BATCH' | 'PDF_BATCH' | 'N8N_AUTO'>('ALL');
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async (type: string) => {
    setLoading(true);
    try {
      const res = await api.listJobs(type);
      setJobs(res.jobs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(filter);
  }, [filter]);

  return (
    <div className="space-y-5">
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

        <button
          onClick={() => load(filter)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2.5 pr-3">Mã Job</th>
              <th className="py-2.5 pr-3">Loại luồng</th>
              <th className="py-2.5 pr-3">Brand Preset / Mẫu tên</th>
              <th className="py-2.5 pr-3">Số tệp</th>
              <th className="py-2.5 pr-3">Dung lượng Gốc → Xuất</th>
              <th className="py-2.5 pr-3">Hiệu suất nén</th>
              <th className="py-2.5">Thời gian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {jobs.map((j) => (
              <tr key={j.id} className="hover:bg-slate-50">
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
                  <div className="font-mono text-[11px] text-slate-400">{j.namingPattern}</div>
                </td>
                <td className="py-3 pr-3 font-semibold">{j.totalFiles}</td>
                <td className="py-3 pr-3 font-mono text-slate-600">
                  {formatBytes(j.originalBytes)} → {formatBytes(j.outputBytes)}
                </td>
                <td className="py-3 pr-3">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold font-mono">
                    -{j.savedPercent}%
                  </span>
                </td>
                <td className="py-3 text-slate-500 font-mono">
                  {new Date(j.createdAt).toLocaleString('vi-VN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
