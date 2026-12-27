import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Copy,
  Pencil,
  Star,
  Search,
  X,
  Save,
  Lock,
} from 'lucide-react';
import type { ScreenId, StudioConfig, UserInfo, WatermarkPreset } from '../types';
import { api } from '../services/api';
import { fileToDataUrl } from '../utils/sampleAssets';

interface PresetsLibraryPageProps {
  presets: WatermarkPreset[];
  currentConfig: StudioConfig;
  logoFile: File | null;
  user: UserInfo | null;
  onDemoLogin: () => Promise<void>;
  onRefreshPresets: () => Promise<void>;
  onApplyPreset: (preset: WatermarkPreset) => void;
  onNavigate: (s: ScreenId) => void;
}

const CATEGORIES = ['ALL', 'BRAND', 'SOCIAL', 'WEB', 'VIDEO'] as const;

export const PresetsLibraryPage: React.FC<PresetsLibraryPageProps> = ({
  presets,
  currentConfig,
  logoFile,
  user,
  onDemoLogin,
  onRefreshPresets,
  onApplyPreset,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('BRAND');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    description: string;
    category: string;
    watermarkText: string;
    namingPattern: string;
    quality: number;
    isDefault: boolean;
  } | null>(null);

  const filteredPresets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return presets.filter((p) => {
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.watermarkText.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [presets, searchTerm, catFilter]);

  const handleSaveCurrentAsPreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      let logoBase64 = currentConfig.logoBase64 ?? null;
      if (currentConfig.watermarkType === 'LOGO' && logoFile) {
        if (logoFile.size > 500 * 1024) {
          throw new Error('Logo đính kèm vượt quá 500 KB để lưu vào Brand Preset.');
        }
        logoBase64 = await fileToDataUrl(logoFile);
      }

      await api.createPreset({
        name: name.trim(),
        description:
          description.trim() ||
          `Preset xuất ${currentConfig.outputFormat.toUpperCase()} (${currentConfig.watermarkType})`,
        category,
        watermarkType: currentConfig.watermarkType,
        watermarkText: currentConfig.watermarkText,
        logoBase64,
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
        isDefault,
      });
      setName('');
      setDescription('');
      setIsDefault(false);
      await onRefreshPresets();
      setStatusMsg({ text: 'Đã lưu Brand Preset mới vào cơ sở dữ liệu.' });
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : 'Lỗi lưu preset',
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: WatermarkPreset) => {
    setEditingId(p.id);
    setEditDraft({
      name: p.name,
      description: p.description,
      category: p.category,
      watermarkText: p.watermarkText,
      namingPattern: p.namingPattern,
      quality: p.quality,
      isDefault: p.isDefault,
    });
    setStatusMsg(null);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editDraft) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await api.updatePreset(id, editDraft);
      setEditingId(null);
      setEditDraft(null);
      await onRefreshPresets();
      setStatusMsg({ text: 'Đã cập nhật Brand Preset thành công.' });
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : 'Lỗi cập nhật preset',
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (p: WatermarkPreset) => {
    setStatusMsg(null);
    try {
      await api.updatePreset(p.id, { isDefault: true });
      await onRefreshPresets();
      setStatusMsg({ text: `Đã đặt "${p.name}" làm Brand Preset mặc định.` });
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : 'Không thể đặt preset mặc định',
        isError: true,
      });
    }
  };

  const handleDuplicate = async (p: WatermarkPreset) => {
    setStatusMsg(null);
    try {
      await api.createPreset({
        name: `${p.name} (Bản sao)`,
        description: p.description,
        category: p.category,
        watermarkType: p.watermarkType,
        watermarkText: p.watermarkText,
        logoBase64: p.logoBase64 ?? null,
        position: p.position,
        opacity: p.opacity,
        fontSize: p.fontSize,
        rotation: p.rotation,
        color: p.color,
        targetWidth: p.targetWidth,
        targetHeight: p.targetHeight,
        fitMode: p.fitMode,
        outputFormat: p.outputFormat,
        quality: p.quality,
        namingPattern: p.namingPattern,
        isDefault: false,
      });
      await onRefreshPresets();
      setStatusMsg({ text: `Đã nhân bản "${p.name}".` });
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : 'Không thể nhân bản preset',
        isError: true,
      });
    }
  };

  const handleDelete = async (id: string) => {
    setStatusMsg(null);
    try {
      await api.deletePreset(id);
      setConfirmDeleteId(null);
      await onRefreshPresets();
      setStatusMsg({ text: 'Đã xóa Brand Preset.' });
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : 'Không thể xóa preset',
        isError: true,
      });
    }
  };

  return (
    <div className="space-y-6">
      {!user && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            Bạn đang xem ở chế độ Khách. Đăng nhập JWT để tạo, sửa, đặt mặc định hoặc xóa Brand
            Presets.
          </span>
          <button
            type="button"
            onClick={() => void onDemoLogin()}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
          >
            Đăng nhập nhanh Demo
          </button>
        </div>
      )}

      {/* Create preset from current Studio config */}
      <form
        onSubmit={handleSaveCurrentAsPreset}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Tạo Brand Preset mới từ cấu hình Studio hiện tại
            </h3>
            <p className="text-xs text-slate-500">
              Lưu đồng bộ Watermark (kể cả Logo PNG ≤ 500KB) + Kích thước + Định dạng + Mẫu đặt tên.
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
            className="md:col-span-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Đang lưu...' : 'Lưu Preset'}
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="accent-indigo-600 rounded"
          />
          Đặt làm Brand Preset mặc định khi mở MarkFlow Studio
        </label>

        {statusMsg && (
          <div
            className={`text-xs rounded-lg px-3 py-2 border ${
              statusMsg.isError
                ? 'text-rose-700 bg-rose-50 border-rose-200'
                : 'text-emerald-700 bg-emerald-50 border-emerald-200'
            }`}
          >
            {statusMsg.text}
          </div>
        )}
      </form>

      {/* Search & Category filter bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                catFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat === 'ALL' ? `Tất cả (${presets.length})` : cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên, mô tả, watermark..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300"
          />
        </div>
      </div>

      {/* Preset cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPresets.map((p) => {
          const isApplied = currentConfig.presetId === p.id;
          const isEditing = editingId === p.id && editDraft !== null;

          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition ${
                isApplied ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'
              }`}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700">
                      Chỉnh sửa Brand Preset
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={editDraft.name}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, name: e.target.value })
                    }
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 font-semibold"
                    placeholder="Tên Preset"
                  />
                  <input
                    type="text"
                    value={editDraft.description}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, description: e.target.value })
                    }
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    placeholder="Mô tả"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={editDraft.category}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, category: e.target.value })
                      }
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="BRAND">BRAND</option>
                      <option value="SOCIAL">SOCIAL</option>
                      <option value="WEB">WEB</option>
                      <option value="VIDEO">VIDEO</option>
                    </select>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={editDraft.quality}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          quality: parseInt(e.target.value, 10) || 85,
                        })
                      }
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 font-mono"
                      placeholder="Quality"
                    />
                  </div>
                  <input
                    type="text"
                    value={editDraft.watermarkText}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, watermarkText: e.target.value })
                    }
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    placeholder="Nội dung Watermark"
                  />
                  <input
                    type="text"
                    value={editDraft.namingPattern}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, namingPattern: e.target.value })
                    }
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 font-mono"
                    placeholder="Mẫu tên file"
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={editDraft.isDefault}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, isDefault: e.target.checked })
                      }
                      className="accent-indigo-600"
                    />
                    Đặt làm mặc định
                  </label>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveEdit(p.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" /> Lưu thay đổi
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                            {p.category}
                          </span>
                          {p.isDefault && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                              Mặc định
                            </span>
                          )}
                          {p.logoBase64 && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                              Có Logo PNG
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">{p.name}</h4>
                      </div>
                      <div className="flex items-center gap-1">
                        {!p.isDefault && (
                          <button
                            type="button"
                            onClick={() => void handleSetDefault(p)}
                            title="Đặt làm mặc định"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          title="Chỉnh sửa Preset"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(p)}
                          title="Nhân bản"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === p.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDelete(p.id)}
                            className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700"
                          >
                            Xác nhận xóa
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            title="Xóa Preset"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-1">{p.description}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] bg-slate-50 border border-slate-100 rounded-xl p-3 font-mono text-slate-700">
                      <div>
                        WM: {p.watermarkType} ({p.position})
                      </div>
                      <div>
                        Size: {p.targetWidth || 'Auto'}×{p.targetHeight || 'Auto'}
                      </div>
                      <div>
                        Out: .{p.outputFormat} (Q{p.quality})
                      </div>
                      <div className="truncate">Text: {p.watermarkText}</div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">{p.id}</span>
                    <button
                      type="button"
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
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
