import React, { useEffect, useState } from 'react';
import { Send, Save, CheckCircle2, AlertCircle, Workflow, RefreshCw } from 'lucide-react';
import type { WebhookConfig, WebhookLog } from '../types';
import { api } from '../services/api';

export const AutomationHubPage: React.FC = () => {
  const [config, setConfig] = useState<WebhookConfig | null>(null);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = async () => {
    const [cfgRes, logRes] = await Promise.all([
      api.getWebhookConfig(),
      api.listWebhookLogs(),
    ]);
    setConfig(cfgRes.config);
    setLogs(logRes.logs);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.saveWebhookConfig(config);
      setConfig(res.config);
      setNotice('Đã cập nhật cấu hình Webhook n8n thành công.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setNotice(null);
    try {
      const res = await api.testWebhook(config?.targetUrl);
      await loadAll();
      setNotice(
        res.log.success
          ? `Ping n8n thành công (HTTP ${res.log.statusCode}, ${res.log.durationMs}ms)!`
          : `Đã ghi nhận nhật ký gửi Webhook (HTTP ${res.log.statusCode} — kiểm tra container n8n cổng 5678 đang bật).`
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 2 Workflow architecture cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm mb-1">
            <Workflow className="w-4 h-4" />
            Luồng n8n #1: Thông báo & Lưu báo cáo tự động
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Khi MarkFlow hoàn tất đóng dấu hàng loạt → bắn <code>POST Webhook</code> sang n8n →
            chuẩn hóa dữ liệu → rẽ nhánh kiểm tra tỉ lệ tiết kiệm dung lượng → gửi thông báo
            Telegram/Discord và ghi log vào Google Sheets.
          </p>
          <div className="mt-3 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700">
            File import: n8n/workflows/01-job-completed-notify-log.json
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-1">
            <Workflow className="w-4 h-4" />
            Luồng n8n #2: Auto-Ingest đóng dấu không cần chạm tay
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            n8n theo dõi ảnh mới (Webhook / Google Drive / Form) → tự gọi{' '}
            <code>POST /api/n8n/auto-process</code> kèm header <code>x-api-key</code> → nhận về
            ảnh WebP đã đóng dấu bản quyền và lưu thẳng kho truyền thông.
          </p>
          <div className="mt-3 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700">
            File import: n8n/workflows/02-auto-ingest-watermark.json
          </div>
        </div>
      </div>

      {/* Config Form */}
      {config && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Cấu hình Endpoint Webhook n8n</h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                className="accent-indigo-600"
              />
              Kích hoạt bắn Webhook tự động sau mỗi Job
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target n8n Webhook URL
              </label>
              <input
                type="url"
                value={config.targetUrl}
                onChange={(e) => setConfig({ ...config, targetUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Signing Secret (Header X-MarkFlow-Secret)
              </label>
              <input
                type="text"
                value={config.secret}
                onChange={(e) => setConfig({ ...config, secret: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
            </button>
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {testing ? 'Đang gửi Test Payload...' : 'Gửi Test Webhook ngay'}
            </button>
          </div>

          {notice && (
            <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              {notice}
            </div>
          )}
        </form>
      )}

      {/* Webhook Logs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-slate-900">
            Nhật ký Webhook Dispatches ({logs.length})
          </h4>
          <button
            onClick={loadAll}
            className="text-xs font-semibold text-slate-600 hover:text-indigo-600 inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Tải lại
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Trạng thái</th>
                <th className="py-2 pr-3">Sự kiện</th>
                <th className="py-2 pr-3">Đích URL</th>
                <th className="py-2 pr-3">Độ trễ</th>
                <th className="py-2 pr-3">Phản hồi</th>
                <th className="py-2">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3">
                    {l.success ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> {l.statusCode}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">
                        <AlertCircle className="w-3 h-3" /> {l.statusCode}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-slate-800">{l.event}</td>
                  <td className="py-2.5 pr-3 font-mono text-slate-600 max-w-xs truncate">
                    {l.targetUrl}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-500">{l.durationMs} ms</td>
                  <td className="py-2.5 pr-3 text-slate-500 max-w-xs truncate">{l.responseBody}</td>
                  <td className="py-2.5 font-mono text-slate-400">
                    {new Date(l.createdAt).toLocaleTimeString('vi-VN')}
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
