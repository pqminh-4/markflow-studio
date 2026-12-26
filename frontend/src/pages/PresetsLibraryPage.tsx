import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Copy } from 'lucide-react';
import type { ScreenId, StudioConfig, WatermarkPreset } from '../types';
import { api } from '../services/api';

interface PresetsLibraryPageProps {
  presets: WatermarkPreset[];
  currentConfig: StudioConfig;
  onRefreshPresets: () => Promise<void>;
  onApplyPreset: (preset: WatermarkPreset) => void;
  onNavigate: (s: ScreenId) => void;
}

export const PresetsLibraryPage: React.FC<PresetsLibraryPageProps> = ({
  presets,
  currentConfig,
  onRefreshPresets,
  onApplyPreset,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('BRAND');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSaveCurrentAsPreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await api.createPreset({
        name: name.trim(),
        description:
          description.trim() ||
          `Preset xuất ${currentConfig.outputFormat.toUpperCase()} (${currentConfig.watermarkType})`,
        category,
        watermarkType: currentConfig.watermarkType,
        watermarkText: currentConfig.watermarkText,
        position: currentConfig.position,
        opacity: currentConfig.opacity,
        fontSize: currentConfig.fontSize,
        rotation: currentConfig.rotation,
        color: currentConfig.color,
        targetWidth: currentConfig.targetWidth,
        targetHeight: currentConfig.targetHeight,
        fitMode: currentConfig.fitMode,
        outputFormat: currentConfig.outputFormat,
        quality: currentConfig.quality,
        namingPattern: currentConfig.namingPattern,
      });
      setName('');
      setDescription('');
      await onRefreshPresets();
      setStatusMsg('Đã lưu Brand Preset mới vào cơ sở dữ liệu.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Lỗi lưu preset');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (p: WatermarkPreset) => {
    await api.createPreset({
      ...p,
      name: `${p.name} (Bản sao)`,
      isDefault: false,
    });
    await onRefreshPresets();
  };

  const handleDelete = async (id: string) => {
    await api.deletePreset(id);
    await onRefreshPresets();
  };

  return (
    <div className="space-y-6">
      {/* Create preset from current Studio config */}
      <form
        onSubmit={handleSaveCurrentAsPreset}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Tạo Brand Preset mới từ cấu hình Studio hiện tại
            </h3>
            <p className="text-xs text-slate-500">
              Lưu đồng bộ Watermark + Kích thước + Định dạng + Mẫu đặt tên vào PostgreSQL để tái sử dụng cho cả nhóm.
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-100 text-slate-700">
            {currentConfig.watermarkType} • {currentConfig.targetWidth || 'Auto'}×
            {currentConfig.targetHeight || 'Auto'} • {currentConfig.outputFormat.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            placeholder="Tên Preset (VD: HUTECH Fanpage Event 2026)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="md:col-span-4 px-3 py-2 text-sm rounded-lg border border-slate-300"
          />
          <input
            type="text"
            placeholder="Mô tả ngắn mục đích sử dụng..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="md:col-span-4 px-3 py-2 text-sm rounded-lg border border-slate-300"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="BRAND">BRAND</option>
            <option value="SOCIAL">SOCIAL</option>
            <option value="WEB">WEB</option>
            <option value="VIDEO">VIDEO</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="md:col-span-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Đang lưu...' : 'Lưu Preset'}
          </button>
        </div>

        {statusMsg && (
          <div className="mt-3 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {statusMsg}
          </div>
        )}
      </form>

      {/* Preset cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {presets.map((p) => {
          const isApplied = currentConfig.presetId === p.id;
          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition ${
                isApplied ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 mb-1.5">
                      {p.category}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{p.name}</h4>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDuplicate(p)}
                      title="Nhân bản"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      title="Xóa Preset"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-1">{p.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] bg-slate-50 border border-slate-100 rounded-xl p-3 font-mono text-slate-700">
                  <div>WM: {p.watermarkType} ({p.position})</div>
                  <div>Size: {p.targetWidth || 'Auto'}×{p.targetHeight || 'Auto'}</div>
                  <div>Out: .{p.outputFormat} (Q{p.quality})</div>
                  <div className="truncate">Text: {p.watermarkText}</div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">{p.id}</span>
                <button
                  onClick={() => {
                    onApplyPreset(p);
                    onNavigate('batch-upload');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Áp dụng ngay
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
