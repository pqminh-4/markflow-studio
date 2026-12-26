import React from 'react';
import {
  ArrowRight,
  Layers,
  ShieldCheck,
  Zap,
  FileText,
  Workflow,
  Box,
  GitBranch,
  Cloud,
  Sparkles,
} from 'lucide-react';
import type { ScreenId } from '../types';

interface LandingPageProps {
  onNavigate: (s: ScreenId) => void;
  onLoadSampleAndGo: () => Promise<void>;
}

const TOOL_STACK = [
  { name: 'Figma', role: 'UX/UI 12 Màn hình', icon: Sparkles },
  { name: 'Antigravity', role: 'AI Agent IDE', icon: Zap },
  { name: 'Sourcetree', role: 'Gitflow 6 Nhánh', icon: GitBranch },
  { name: 'Trello', role: 'Quản lý 4 Sprint', icon: Layers },
  { name: 'Docker', role: '4 Containers + Hub', icon: Box },
  { name: 'GitHub Actions', role: 'CI/CD + Trivy', icon: ShieldCheck },
  { name: 'Vercel', role: 'Cloud Serverless', icon: Cloud },
  { name: 'n8n', role: '2 Luồng Automation', icon: Workflow },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onLoadSampleAndGo,
}) => {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="bg-white rounded-2xl border border-slate-200 p-8 lg:p-10 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold mb-4">
            <span>Đồ án cuối kỳ CMP186 • HUTECH • Nhóm 7</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Tự động Đóng dấu Bản quyền, Đổi kích thước & Chuẩn hóa Tài nguyên Truyền thông Hàng loạt
          </h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">
            <strong>MarkFlow Studio</strong> giúp đội ngũ truyền thông, giảng viên và doanh nghiệp
            đóng dấu Watermark (Chữ / Logo / Tiled chéo), cắt khung chuẩn Facebook – Instagram – YouTube,
            chuyển đổi WebP/AVIF, xử lý hàng loạt tài liệu PDF và tự động hóa quy trình qua{' '}
            <strong>n8n Webhook</strong> chỉ trong vài giây.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={onLoadSampleAndGo}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-sm"
            >
              Thử ngay với 3 ảnh mẫu HUTECH
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-800 font-semibold border border-slate-300 hover:bg-slate-50 transition"
            >
              Mở Dashboard Tổng quan
            </button>
            <button
              onClick={() => onNavigate('pdf-watermark')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200 hover:bg-emerald-100 transition"
            >
              <FileText className="w-4 h-4" />
              Đóng dấu PDF hàng loạt
            </button>
          </div>
        </div>

        {/* Highlights row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-8 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl font-extrabold text-indigo-600">~72%</div>
            <div className="text-sm font-semibold text-slate-800 mt-1">
              Giảm dung lượng ảnh truyền thông
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Tự động chuyển sang WebP/AVIF bằng lõi Sharp tốc độ cao.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl font-extrabold text-emerald-600">12 Màn hình</div>
            <div className="text-sm font-semibold text-slate-800 mt-1">
              Thiết kế đồng bộ Figma & React
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Phân chia 1–1 cho 6 thành viên Nhóm 7 theo kiến trúc module rõ ràng.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl font-extrabold text-amber-600">8 Công cụ</div>
            <div className="text-sm font-semibold text-slate-800 mt-1">
              Chuỗi DevOps & Cloud khép kín
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Docker, GitHub Actions, Sourcetree, Trello, Figma, Antigravity, Vercel & n8n.
            </p>
          </div>
        </div>
      </section>

      {/* 8 Tools ecosystem */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Hệ sinh thái 8 Công cụ & Môi trường Phát triển
            </h3>
            <p className="text-xs text-slate-500">
              Áp dụng đồng bộ từ khâu lên kế hoạch, thiết kế giao diện đến CI/CD, Container và Cloud Automation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TOOL_STACK.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.name}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/40 transition"
              >
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-indigo-600 mb-2.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="font-bold text-sm text-slate-900">{t.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{t.role}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
