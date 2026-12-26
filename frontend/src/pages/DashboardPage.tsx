import React, { useState } from 'react';
import {
  Files,
  HardDriveDownload,
  Bookmark,
  Webhook,
  LogIn,
  UserPlus,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import type { DashboardStats, ScreenId, UserInfo } from '../types';
import { api } from '../services/api';
import { formatBytes } from '../utils/sampleAssets';

interface DashboardPageProps {
  stats: DashboardStats | null;
  user: UserInfo | null;
  onAuthSuccess: (user: UserInfo, token: string) => void;
  onNavigate: (s: ScreenId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  user,
  onAuthSuccess,
  onNavigate,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('dat.lm@hutech.edu.vn');
  const [password, setPassword] = useState('Hutech@2026');
  const [fullName, setFullName] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthMsg(null);
    try {
      const res =
        authTab === 'login'
          ? await api.login(email, password)
          : await api.register(fullName, email, password);
      onAuthSuccess(res.user, res.token);
      setAuthMsg(`Đã xác thực thành công: ${res.user.fullName}`);
    } catch (err) {
      setAuthMsg(err instanceof Error ? err.message : 'Lỗi xác thực');
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    {
      label: 'Tổng tệp đã chuẩn hóa',
      value: `${stats?.totalFiles ?? 20} files`,
      sub: `${stats?.totalJobs ?? 3} phiên xử lý lô`,
      icon: Files,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Dung lượng tiết kiệm',
      value: `${stats?.savedMB ?? 24.4} MB`,
      sub: `Giảm trung bình ${stats?.avgSavedPercent ?? 68.5}%`,
      icon: HardDriveDownload,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Thư viện Brand Presets',
      value: `${stats?.totalPresets ?? 4} mẫu`,
      sub: 'Đồng bộ DB PostgreSQL',
      icon: Bookmark,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Sự kiện Webhook n8n',
      value: `${stats?.totalWebhookDispatches ?? 1} lượt`,
      sub: 'Tự động báo hoàn tất',
      icon: Webhook,
      color: 'text-violet-600 bg-violet-50',
    },
  ];

  const totalByType =
    (stats?.byType.IMAGE_BATCH || 0) +
    (stats?.byType.PDF_BATCH || 0) +
    (stats?.byType.N8N_AUTO || 0) || 1;

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {k.label}
                </span>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${k.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-3">{k.value}</div>
              <div className="text-xs text-slate-500 mt-1">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Main grid: Recent jobs + Auth Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Distribution + Recent Jobs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">
              Phân bổ luồng xử lý theo kênh (Image / PDF / n8n Auto)
            </h3>
            <div className="space-y-3">
              {[
                {
                  label: 'Lô hình ảnh (Sharp Watermark + Resize)',
                  count: stats?.byType.IMAGE_BATCH ?? 1,
                  bar: 'bg-indigo-600',
                },
                {
                  label: 'Tài liệu truyền thông PDF (pdf-lib)',
                  count: stats?.byType.PDF_BATCH ?? 1,
                  bar: 'bg-emerald-500',
                },
                {
                  label: 'Tự động từ n8n Auto-Ingest API',
                  count: stats?.byType.N8N_AUTO ?? 1,
                  bar: 'bg-amber-500',
                },
              ].map((row) => {
                const pct = Math.round((row.count / totalByType) * 100);
                return (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <span>{row.label}</span>
                      <span className="font-mono">
                        {row.count} jobs ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.bar}`}
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Phiên xử lý gần nhất</h3>
              <button
                onClick={() => onNavigate('job-history')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">Mã Job</th>
                    <th className="py-2 pr-3">Preset / Loại</th>
                    <th className="py-2 pr-3">Số tệp</th>
                    <th className="py-2 pr-3">Trước → Sau</th>
                    <th className="py-2">Tiết kiệm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(stats?.recentJobs || []).map((j) => (
                    <tr key={j.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-mono text-slate-700">{j.id}</td>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-800">{j.presetName}</div>
                        <div className="text-[11px] text-slate-400">{j.jobType}</div>
                      </td>
                      <td className="py-2.5 pr-3 font-medium">{j.totalFiles}</td>
                      <td className="py-2.5 pr-3 font-mono text-slate-600">
                        {formatBytes(j.originalBytes)} → {formatBytes(j.outputBytes)}
                      </td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                          -{j.savedPercent}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right col: Auth Card (Login / Register JWT) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm h-fit">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Xác thực Tài khoản (JWT)</h3>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
              <button
                onClick={() => setAuthTab('login')}
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  authTab === 'login' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Đăng nhập
              </button>
              <button
                onClick={() => setAuthTab('register')}
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  authTab === 'register' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Đăng ký
              </button>
            </div>
          </div>

          {user && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Đang đăng nhập: {user.fullName}</div>
                <div className="text-[11px] opacity-80">Role: {user.role}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authTab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Họ và tên thành viên
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email HUTECH
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {authTab === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {loading
                ? 'Đang xác thực...'
                : authTab === 'login'
                  ? 'Đăng nhập hệ thống'
                  : 'Tạo tài khoản mới'}
            </button>
          </form>

          {authMsg && (
            <p className="mt-3 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
              {authMsg}
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            Tài khoản Demo sẵn có: <code className="font-mono text-slate-700">dat.lm@hutech.edu.vn</code> /{' '}
            <code className="font-mono text-slate-700">Hutech@2026</code>
          </div>
        </div>
      </div>
    </div>
  );
};
