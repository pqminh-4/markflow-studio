import React, { useState } from 'react';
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
  LogIn,
  Layers,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { brandTokens } from '../config/brandTokens';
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
  onDemoLogin: () => Promise<void>;
  demoLoading: boolean;
  onLogout: () => void;
  storageMode: string;
  queuedCount: number;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeScreen,
  onNavigate,
  user,
  onDemoLogin,
  demoLoading,
  onLogout,
  storageMode,
  queuedCount,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentMeta = NAV_ITEMS.find((n) => n.id === activeScreen) || NAV_ITEMS[1];

  const handleSelectNav = (id: ScreenId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — Responsive Drawer on <lg, Sticky on lg+ */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between h-screen overflow-y-auto transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-slate-900 leading-tight tracking-tight truncate">
                  MarkFlow Studio
                </div>
                <div className="text-xs text-slate-500 truncate">
                  CMP186 • {brandTokens.brand}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Đóng menu"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Điều hướng 12 màn hình">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeScreen;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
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

        <div className="p-4 border-t border-slate-100 bg-slate-50/60 space-y-3">
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Engine Online • {storageMode === 'postgresql' ? 'PostgreSQL' : 'Cloud Demo DB'}
            </span>
          </div>

          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Đăng xuất"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[11px] text-slate-500">
                Chế độ Khách (chỉ đọc & chạy thử)
              </div>
              <button
                type="button"
                onClick={() => void onDemoLogin()}
                disabled={demoLoading}
                className="w-full py-2 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <LogIn className="w-3.5 h-3.5" />
                {demoLoading ? 'Đang đăng nhập...' : 'Đăng nhập nhanh Demo'}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-mono text-xs font-semibold px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
              Màn hình {currentMeta.code}/12
            </span>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {currentMeta.label}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 text-xs shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 font-medium">
              Phụ trách: <strong className="text-slate-900">{currentMeta.owner}</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('batch-upload')}
              className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-sm"
            >
              + Xử lý lô mới
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto flex-1">{children}</main>
      </div>
    </div>
  );
};
