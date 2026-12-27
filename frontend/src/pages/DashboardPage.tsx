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
  Zap,
} from 'lucide-react';
import type { DashboardStats, ScreenId, UserInfo } from '../types';
import { api } from '../services/api';
import { formatBytes, formatSavedPercent } from '../utils/sampleAssets';

interface DashboardPageProps {
  stats: DashboardStats | null;
  statsLoading: boolean;
  user: UserInfo | null;
  onAuthSuccess: (user: UserInfo, token: string) => void;
  onDemoLogin: () => Promise<void>;
  demoLoading: boolean;
  onNavigate: (s: ScreenId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  statsLoading,
  user,
  onAuthSuccess,
  onDemoLogin,
  demoLoading,
  onNavigate,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('dat.lm@hutech.edu.vn');
  const [password, setPassword] = useState('Hutech@2026');
  const [fullName, setFullName] = useState('');
  const [authMsg, setAuthMsg] = useState<{ text: string; isError?: boolean } | null>(null);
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
      setAuthMsg({ text: `Đã xác thực thành công: ${res.user.fullName}` });
    } catch (err) {
      setAuthMsg({
        text: err instanceof Error ? err.message : 'Lỗi xác thực',
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    {
      label: 'Tổng tệp đã chuẩn hóa',
      value: statsLoading ? '...' : `${stats?.totalFiles ?? 0} files`,
      sub: statsLoading ? 'Đang tải thống kê...' : `${stats?.totalJobs ?? 0} phiên xử lý lô`,
      icon: Files,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Dung lượng tiết kiệm',
      value: statsLoading ? '...' : `${stats?.savedMB ?? 0} MB`,
      sub: statsLoading
        ? 'Đang tính toán...'
        : `Giảm trung bình ${stats?.avgSavedPercent ?? 0}%`,
      icon: HardDriveDownload,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Thư viện Brand Presets',
      value: statsLoading ? '...' : `${stats?.totalPresets ?? 0} mẫu`,
      sub:
        stats?.storageMode === 'postgresql'
          ? 'Đồng bộ DB PostgreSQL'
          : 'Đồng bộ Cloud Demo DB',
      icon: Bookmark,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Sự kiện Webhook n8n',
      value: statsLoading ? '...' : `${stats?.totalWebhookDispatches ?? 0} lượt`,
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
                  count: stats?.byType.IMAGE_BATCH ?? 0,
                  bar: 'bg-indigo-600',
                },
                {
                  label: 'Tài liệu truyền thông PDF (pdf-lib)',
                  count: stats?.byType.PDF_BATCH ?? 0,
                  bar: 'bg-emerald-500',
                },
                {
                  label: 'Tự động từ n8n Auto-Ingest API',
                  count: stats?.byType.N8N_AUTO ?? 0,
                  bar: 'bg-amber-500',
                },
              ].map((row) => {
                const pct =
                  stats && (stats.totalJobs || 0) > 0
                    ? Math.round((row.count / totalByType) * 100)
                    : 0;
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
                        className={`h-full rounded-full ${row.bar} transition-all`}
                        style={{ width: `${row.count > 0 ? Math.max(6, pct) : 0}%` }}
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
                type="button"
                onClick={() => onNavigate('job-history')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              {(stats?.recentJobs || []).length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  {statsLoading ? 'Đang tải danh sách phiên xử lý...' : 'Chưa có phiên xử lý nào.'}
                </div>
              ) : (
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
                        <td className="py-2.5 pr-3 font-medium">
                          {j.processedFiles}/{j.totalFiles}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-slate-600">
                          {formatBytes(j.originalBytes)} → {formatBytes(j.outputBytes)}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              j.savedPercent >= 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {formatSavedPercent(j.savedPercent)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Right col: Auth Card (Login / Register JWT + 1-Click Demo) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm h-fit">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Xác thực Tài khoản (JWT)</h3>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  authTab === 'login' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  authTab === 'register' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Đăng ký
              </button>
            </div>
          </div>

          {user ? (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Đang đăng nhập: {user.fullName}</div>
                <div className="text-[11px] opacity-80">
                  Role: {user.role} • Phiên JWT hợp lệ
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-4 p-3 rounded-lg bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-900 space-y-2">
              <p className="leading-relaxed">
                Đăng nhập JWT để mở khóa lưu/sửa/xóa Brand Presets, cấu hình Webhook n8n, xóa Job và đổi API Key.
              </p>
              <button
                type="button"
                onClick={() => void onDemoLogin()}
                disabled={demoLoading}
                className="w-full py-2 px-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <Zap className="w-3.5 h-3.5" />
                {demoLoading ? 'Đang đăng nhập...' : 'Đăng nhập nhanh Demo (Nhóm 7)'}
              </button>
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
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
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
            <p
              className={`mt-3 text-xs rounded-lg p-2.5 border ${
                authMsg.isError
                  ? 'text-rose-700 bg-rose-50 border-rose-200'
                  : 'text-emerald-700 bg-emerald-50 border-emerald-200'
              }`}
            >
              {authMsg.text}
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            Tài khoản Demo sẵn có:{' '}
            <code className="font-mono text-slate-700">dat.lm@hutech.edu.vn</code> /{' '}
            <code className="font-mono text-slate-700">Hutech@2026</code>
          </div>
        </div>
      </div>
    </div>
  );
};
