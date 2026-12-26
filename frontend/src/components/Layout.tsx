import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  UploadCloud,
  PackageCheck,
  Stamp,
  SplitSquareHorizontal,
  Scaling,
  BookmarkCheck,
  FileText,
  History,
  Workflow,
  Settings,
  LogOut,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import type { ScreenId, UserInfo } from '../types';

interface NavItem {
  id: ScreenId;
  code: string;
  label: string;
  owner: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'landing', code: '01', label: 'Trang giới thiệu', owner: 'Lê Minh Đạt', icon: Sparkles },
  { id: 'dashboard', code: '02', label: 'Dashboard Tổng quan', owner: 'Lê Minh Đạt', icon: LayoutDashboard },
  { id: 'batch-upload', code: '03', label: 'Batch Studio Upload', owner: 'Phan Quốc Minh', icon: UploadCloud },
  { id: 'batch-result', code: '04', label: 'Tiến độ & Xuất ZIP', owner: 'Phan Quốc Minh', icon: PackageCheck },
  { id: 'watermark-designer', code: '05', label: 'Thiết kế Watermark', owner: 'Lê Hoàng Huy', icon: Stamp },
  { id: 'before-after', code: '06', label: 'So sánh Trước / Sau', owner: 'Lê Hoàng Huy', icon: SplitSquareHorizontal },
  { id: 'resize-standardize', code: '07', label: 'Resize & Chuẩn hóa', owner: 'Cao Minh Tiến', icon: Scaling },
  { id: 'presets-library', code: '08', label: 'Thư viện Presets', owner: 'Cao Minh Tiến', icon: BookmarkCheck },
  { id: 'pdf-watermark', code: '09', label: 'Xử lý PDF hàng loạt', owner: 'Nguyễn Minh Tiến', icon: FileText },
  { id: 'job-history', code: '10', label: 'Lịch sử Job History', owner: 'Nguyễn Minh Tiến', icon: History },
  { id: 'automation-hub', code: '11', label: 'Automation & n8n', owner: 'Đoàn Tuấn Minh', icon: Workflow },
  { id: 'settings', code: '12', label: 'Cài đặt & API Key', owner: 'Đoàn Tuấn Minh', icon: Settings },
];

interface LayoutProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  user: UserInfo | null;
  onLogout: () => void;
  storageMode: string;
  queuedCount: number;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeScreen,
  onNavigate,
  user,
  onLogout,
  storageMode,
  queuedCount,
  children,
}) => {
  const currentMeta = NAV_ITEMS.find((n) => n.id === activeScreen) || NAV_ITEMS[1];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar — Light Mode crisp white */}
      <aside className="w-72 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between sticky top-0 h-screen overflow-y-auto">
        <div>
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 leading-tight tracking-tight">
                MarkFlow Studio
              </div>
              <div className="text-xs text-slate-500">CMP186 • Nhóm 7 HUTECH</div>
            </div>
          </div>

          <nav className="p-3 space-y-1" aria-label="Điều hướng 12 màn hình">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeScreen;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {item.id === 'batch-upload' && queuedCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-indigo-600 text-white">
                        {queuedCount}
                      </span>
                    )}
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.code}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg mb-3">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Engine Online • {storageMode === 'postgresql' ? 'PostgreSQL' : 'Cloud Demo DB'}
            </span>
          </div>
          {user && (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
              </div>
              <button
                onClick={onLogout}
                title="Đăng xuất"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
              Màn hình {currentMeta.code}/12
            </span>
            <h1 className="text-base font-bold text-slate-900">{currentMeta.label}</h1>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 font-medium">
              Phụ trách: <strong className="text-slate-900">{currentMeta.owner}</strong>
            </span>
            <button
              onClick={() => onNavigate('batch-upload')}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-sm"
            >
              + Xử lý lô mới
            </button>
          </div>
        </header>

        <main className="p-6 max-w-7xl w-full mx-auto flex-1">{children}</main>
      </div>
    </div>
  );
};
