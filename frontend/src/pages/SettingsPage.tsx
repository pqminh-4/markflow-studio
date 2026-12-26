import React, { useState } from 'react';
import { KeyRound, Copy, RefreshCw, Download, Upload, Check } from 'lucide-react';
import type { UserInfo, WatermarkPreset } from '../types';
import { api } from '../services/api';

interface SettingsPageProps {
  user: UserInfo | null;
  presets: WatermarkPreset[];
  onApiKeyRotated: (newKey: string) => void;
  onRefreshPresets: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  presets,
  onApiKeyRotated,
  onRefreshPresets,
}) => {
  const [copied, setCopied] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const apiKey = user?.apiKey || 'mf_live_hutech_nhom7_2026';

  const handleCopy = () => {
    void navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleRotate = async () => {
    setRotating(true);
    try {
      const res = await api.rotateApiKey();
      onApiKeyRotated(res.apiKey);
    } finally {
      setRotating(false);
    }
  };

  const handleExportPresets = () => {
    const blob = new Blob([JSON.stringify(presets, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'markflow-brand-presets.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportPresets = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<WatermarkPreset>[];
      const list = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of list) {
        if (item.name) {
          await api.createPreset({ ...item, name: `${item.name} (Imported)` });
        }
      }
      await onRefreshPresets();
      setImportMsg(`Đã nhập thành công ${list.length} Brand Preset từ tệp JSON.`);
    } catch {
      setImportMsg('Tệp JSON không đúng định dạng Brand Presets.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account & API Key */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <KeyRound className="w-4 h-4 text-indigo-600" />
            Thông tin Tài khoản & API Token (n8n Auto-Ingest)
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div>
              <div className="text-slate-500">Họ tên</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {user?.fullName || 'Lê Minh Đạt (Nhóm trưởng - Nhóm 7)'}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Email</div>
              <div className="font-mono text-slate-800 mt-0.5">
                {user?.email || 'dat.lm@hutech.edu.vn'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              API Key dùng cho Header <code>x-api-key</code> trong n8n
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={apiKey}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 font-mono text-slate-800"
              />
              <button
                onClick={handleCopy}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50 inline-flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Đã chép' : 'Chép'}
              </button>
              <button
                onClick={handleRotate}
                disabled={rotating}
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${rotating ? 'animate-spin' : ''}`} />
                Đổi khóa
              </button>
            </div>
          </div>

          <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] overflow-x-auto">
            <div className="text-slate-400 mb-1"># Lệnh cURL / n8n HTTP Request mẫu:</div>
            <code>
              curl -X POST http://localhost:4000/api/n8n/auto-process \<br />
              &nbsp;&nbsp;-H &quot;x-api-key: {apiKey}&quot; \<br />
              &nbsp;&nbsp;-F &quot;file=@photo.png&quot; -F &quot;watermarkText=© HUTECH&quot;
            </code>
          </div>
        </div>

        {/* Backup / Export / Import Presets JSON */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Sao lưu & Chia sẻ Cấu hình Brand Presets (JSON)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Xuất toàn bộ {presets.length} Brand Presets hiện có ra tệp JSON chuẩn hóa để chia sẻ giữa
            môi trường Docker cục bộ, môi trường Staging và Cloud Vercel.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExportPresets}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Xuất file Presets (.json)
            </button>

            <label className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              Nhập Presets từ JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImportPresets}
              />
            </label>
          </div>

          {importMsg && (
            <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {importMsg}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <div className="font-semibold text-slate-800">Thông tin Đồ án Cuối kỳ CMP186</div>
            <div>• Trường Đại học Công nghệ TP.HCM (HUTECH) — Khoa CNTT</div>
            <div>• Giảng viên hướng dẫn: ThS. Bùi Phú Khuyên</div>
            <div>• Nhóm thực hiện: Nhóm 7 (06 thành viên) — Phiên bản v1.0.0</div>
          </div>
        </div>
      </div>
    </div>
  );
};
