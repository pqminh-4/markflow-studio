# MarkFlow Studio — Auto-Watermark & Media Batch Processor

> **Đồ án Cuối kỳ Học phần:** Công cụ và Môi trường Phát triển Phần mềm (`CMP186`)  
> **Trường:** Đại học Công nghệ TP.HCM (HUTECH) — Khoa Công nghệ Thông tin  
> **Giảng viên hướng dẫn:** ThS. Bùi Phú Khuyên  
> **Nhóm thực hiện:** **Nhóm 7** (06 thành viên)

## 1. Tổng Quan Hệ Thống

**MarkFlow Studio** là hệ thống Web Fullstack hỗ trợ **tự động đóng dấu bản quyền (Watermark chữ / logo / lặp chéo Tiled), đổi kích thước đa kênh truyền thông (Facebook, Instagram, TikTok, YouTube, Web), nén chuẩn hóa định dạng (WebP/AVIF/JPEG/PNG), đóng dấu hàng loạt tài liệu PDF** và tích hợp quy trình tự động hóa **n8n**.

## 2. Hệ Sinh Thái 8 Công Cụ & Môi Trường Phát Triển

| STT | Nhóm Công Cụ | Công Cụ Sử Dụng | Vai Trò Trong Đề Tài |
| :-: | :--- | :--- | :--- |
| 1 | Designer Tool | **Figma** | Thiết kế Design System, Wireframe, Prototype & 12 màn hình nền sáng khớp 100% mã nguồn |
| 2 | AI Agent IDE | **Antigravity** | Lập kế hoạch (`/plan`), sinh mã nguồn Fullstack, Preview, tích hợp MCP & Test/Debug |
| 3 | Git / Git Tool | **GitHub + Sourcetree** | Quản trị chiến lược nhánh `main` / `develop` / `feature/*`, PR Review, Merge, Rebase, Cherry-pick & Submodule |
| 4 | Plan / Teamwork | **Trello** | Quản lý 4 cột (`Backlog`, `To-do`, `In Progress/Doing`, `Done`), 4 Sprint tuần & 24 thẻ phân công 6 thành viên |
| 5 | Container | **Docker + Docker Hub** | Multi-stage `Dockerfile` (FE & BE), `docker-compose.yml` 4 services (`frontend`, `backend`, `postgres`, `n8n`), public tags (`v1.0.0`, `latest`, `prod`) |
| 6 | CI/CD | **GitHub Actions** | Pipeline 4 job tự động: Build & Test (Vitest), Security Scan (`npm audit` + Trivy), Docker Publish & Vercel Deploy |
| 7 | Cloud Deploy | **Vercel** | Triển khai đồng thời Frontend SPA (Edge CDN) và Backend Express Serverless (`/api/*`) trên 1 tên miền duy nhất |
| 8 | Automation & Security | **n8n + Trivy** | 2 workflow JSON tự động thông báo Webhook & Auto-Ingest đóng dấu không chạm tay; quét lỗ hổng bảo mật tự động |

## 3. Phân Công Thành Viên Nhóm 7

| STT | MSSV | Họ và Tên | Nhánh Git (`feature/*`) | Cụm Chức Năng & 2 Màn Hình Phụ Trách |
| :-: | :---: | :--- | :--- | :--- |
| 1 | `2410060273` | **Lê Minh Đạt** *(Nhóm trưởng)* | `feature/auth-dashboard` | Landing Page (01), Auth JWT & Dashboard (02), Core Infra, Docker, CI/CD, Vercel |
| 2 | `2410060238` | **Phan Quốc Minh** | `feature/batch-upload-zip` | Batch Studio Upload & Naming Engine (03), Tiến độ & Xuất gói ZIP (04) |
| 3 | `2410060274` | **Lê Hoàng Huy** | `feature/watermark-designer` | Thiết kế Watermark Canvas Preview (05), So sánh Trước/Sau Slider (06) |
| 4 | `2410060294` | **Cao Minh Tiến** (`@caominhtien96`) | `feature/resize-presets` | Đổi kích thước & Chuẩn hóa Social/Web (07), Thư viện Brand Presets CRUD (08) |
| 5 | `2410060220` | **Nguyễn Minh Tiến** | `feature/pdf-watermark-history` | Đóng dấu Tài liệu PDF hàng loạt (09), Lịch sử & Thống kê Job History (10) |
| 6 | `2410060257` | **Đoàn Tuấn Minh** | `feature/n8n-webhook-settings` | Trung tâm Automation & Webhook n8n (11), Cài đặt, API Key & Export JSON (12) |

## 4. Hướng Dẫn Chạy Nhanh

### Cách 1: Chạy Fullstack 4 Container bằng Docker Compose (Khuyên dùng)
```powershell
docker compose up -d --build
```
- **Frontend Web App:** http://localhost:3000
- **Backend REST API:** http://localhost:4000/api/health
- **n8n Automation Studio:** http://localhost:5678
- **PostgreSQL Database:** `localhost:5432`

### Cách 2: Chạy Chế Độ Phát Triển (Local Dev)
```powershell
# Terminal 1 — Backend
cd backend && npm install && npm run dev

# Terminal 2 — Frontend
cd frontend && npm install && npm run dev
```

### Chạy Kiểm Thử Tự Động (Unit & Integration Tests)
```powershell
npm --prefix backend test
npm --prefix frontend test
```

<!-- preset-validation-verified -->
