# BÁO CÁO ĐỒ ÁN CUỐI KỲ — HỌC PHẦN CÔNG CỤ VÀ MÔI TRƯỜNG PHÁT TRIỂN PHẦN MỀM (CMP186)

- **Trường:** Đại học Công nghệ TP. Hồ Chí Minh (HUTECH) — Khoa Công nghệ Thông tin
- **Giảng viên hướng dẫn:** ThS. Bùi Phú Khuyên
- **Nhóm thực hiện:** **Nhóm 7** (06 thành viên)
- **Đề tài:** *Hệ thống tự động đóng dấu bản quyền (Watermark), đổi kích thước và chuẩn hóa tài nguyên hình ảnh – tài liệu truyền thông hàng loạt (**MarkFlow Studio** — Auto-Watermark & Media Batch Processor)*
- **Liên kết triển khai & kho mã nguồn:**
  - **GitHub Repository:** https://github.com/pqminh-4/markflow-studio
  - **GitHub Actions CI/CD:** https://github.com/pqminh-4/markflow-studio/actions
  - **Cloud Deploy (Vercel Live Production):** https://markflow-studio-ivory.vercel.app
  - **Docker Hub Registry (Public Multi-Tags):** https://hub.docker.com/r/pqminh4/markflow-frontend & https://hub.docker.com/r/pqminh4/markflow-backend *(đã đẩy thật `v1.0.0`, `latest`, `prod`)*
  - **Figma Design (12 màn hình):** https://www.figma.com/design/8D8eEBYgEdAqJtsSd0ktjG
  - **Git Submodule (`shared-brand-kit`):** https://github.com/pqminh-4/markflow-brand-kit • **PR #1:** https://github.com/pqminh-4/markflow-studio/pull/1
  - **Trello Board (4 Sprint — Public):** https://trello.com/b/oJOtdGHe/cmp186-nhom-7-markflow-studio

---

## Bảng Phân Công Thành Viên Nhóm 7

| STT | MSSV | Họ và Tên | Nhánh Git (`feature/*`) | 2 Màn Hình & Cụm Chức Năng Phụ Trách |
| :-: | :---: | :--- | :--- | :--- |
| 1 | `2410060273` | **Lê Minh Đạt** *(Nhóm trưởng)* | `feature/auth-dashboard` | Landing (01), Auth JWT & Dashboard (02), Core Infra, Trello, Docker, CI/CD, Vercel |
| 2 | `2410060238` | **Phan Quốc Minh** | `feature/batch-upload-zip` | Batch Upload & Naming Engine (03), Tiến độ & Xuất gói ZIP (04) |
| 3 | `2410060274` | **Lê Hoàng Huy** | `feature/watermark-designer` | Trình thiết kế Watermark Canvas (05), So sánh Trước/Sau Slider (06), Git Rebase |
| 4 | `2410060294` | **Cao Minh Tiến** | `feature/resize-presets` | Resize Social/Web & WebP/AVIF (07), Thư viện Brand Presets CRUD (08), Git Cherry-pick |
| 5 | `2410060220` | **Nguyễn Minh Tiến** | `feature/pdf-watermark-history` | Đóng dấu PDF hàng loạt `pdf-lib` (09), Lịch sử Job History (10), Git Submodule |
| 6 | `2410060257` | **Đoàn Tuấn Minh** | `feature/n8n-webhook-settings` | Automation Hub & Webhook n8n (11), Cài đặt, API Key & Export JSON (12) |

---

## I. GIỚI THIỆU ĐỀ TÀI / CƠ SỞ LÝ THUYẾT

### 1.1. Tên đề tài và Bối cảnh lĩnh vực
- **Tên hệ thống:** **MarkFlow Studio** — Hệ thống tự động đóng dấu bản quyền (Watermark), đổi kích thước và chuẩn hóa tài nguyên hình ảnh – tài liệu truyền thông hàng loạt (*Auto-Watermark & Media Batch Processor*).
- **Lĩnh vực ứng dụng:** Công nghệ Truyền thông số & Tự động hóa Quy trình (MarTech / Digital Media Automation), phục vụ các phòng truyền thông trường đại học, doanh nghiệp thương mại điện tử và đội ngũ sáng tạo nội dung.
- **Vấn đề thực tế cần giải quyết:**
  1. Thao tác đóng dấu bản quyền và cắt ảnh đa khung (Facebook `1200×630`, Instagram `1080×1080`, TikTok `1080×1920`, YouTube `1280×720`, Web Banner `1920×600`) bằng công cụ thủ công tốn nhiều giờ cho mỗi sự kiện.
  2. Khó duy trì tính đồng bộ nhận diện thương hiệu (vị trí logo, độ mờ, font chữ, quy tắc đặt tên file chuẩn hóa).
  3. Ảnh thô dung lượng lớn gây chậm tốc độ tải trang web và dễ bị sao chép khi thiếu lớp phủ bản quyền lặp chéo (Tiled).
  4. Thiếu quy trình tự động hóa thông báo và xử lý tài nguyên mới phát sinh theo thời gian thực.

### 1.2. Mô tả hệ thống
- **Mục tiêu chính:** Cung cấp một ứng dụng web tập trung, triển khai đồng thời trên Docker Compose (4 containers) và Cloud Vercel (Serverless), giúp chuẩn hóa hàng loạt ảnh và tài liệu PDF trong một cú nhấp, giảm 60–75% dung lượng đầu ra và tự động kích hoạt luồng hậu kỳ qua n8n.
- **06 cụm chức năng chính (12 màn hình):**
  1. *Giới thiệu, Xác thực JWT & Dashboard Tổng quan (01–02)*
  2. *Batch Upload, Quy tắc Đổi tên Chuẩn hóa & Xuất gói `.zip` (03–04)*
  3. *Thiết kế Watermark (Chữ UTF-8 / Logo PNG / Tiled lặp chéo) & So sánh Before–After (05–06)*
  4. *Đổi kích thước Đa kênh (Social/Web) & Quản lý Brand Presets PostgreSQL (07–08)*
  5. *Đóng dấu bản quyền + Chân trang Tài liệu PDF hàng loạt & Lịch sử Job (09–10)*
  6. *Trung tâm Automation n8n, Webhook Logs, API Token & Sao lưu JSON (11–12)*

### 1.3. Công nghệ và 8 Công cụ sử dụng
- **Frontend:** React 18, TypeScript 5.7, Vite 6, Tailwind CSS 3.4, Lucide Icons, HTML5 Canvas, Vitest + React Testing Library.
- **Backend:** Node.js 20, Express 4.21, Sharp 0.33, pdf-lib 1.17, Archiver 7, Multer (in-memory), Zod, JWT, Helmet, Vitest + Supertest.
- **Database:** PostgreSQL 16 (`postgres:16-alpine` / Neon Cloud) + Prisma ORM 5.22 (6 models: `User`, `WatermarkPreset`, `BatchJob`, `MediaItem`, `WebhookConfig`, `WebhookLog`) kèm Storage Adapter linh hoạt.
- **8 Công cụ CMP186:** Figma, Antigravity AI Agent, Sourcetree + GitHub, Trello, Docker + Docker Hub, GitHub Actions, Vercel Cloud, n8n Automation (+ Trivy Security).

---

## II. THỰC NGHIỆM / KẾT QUẢ

### 2.1. Thiết kế UX/UI — Figma (0,5 điểm)
- **Công cụ:** Figma — **Link dự án:** https://www.figma.com/design/8D8eEBYgEdAqJtsSd0ktjG
- **Design System (Light Mode):** Màu chủ đạo Indigo `#4F46E5`, nền `#FFFFFF`/`#F8FAFC`, Emerald `#059669`, font `Inter` + `JetBrains Mono`, 6 nhóm Component chuẩn hóa.
- **Wireframe, High-Fidelity (12 màn hình ≥ 10 màn hình) & Prototype Flow:** Chi tiết đặc tả tại [`docs/Figma_DesignSystem_12Screens_Spec.md`](./Figma_DesignSystem_12Screens_Spec.md). Mỗi thành viên thiết kế 2 màn hình đồng bộ 100% với giao diện React thực tế.

### 2.2. Phát triển hệ thống với AI Agent — Antigravity (1 điểm)
- **IDE & Model:** Google Antigravity IDE & Antigravity App với các dòng Model **Gemini Neon (Extra High)**, **Gemini Hydrogen (Medium/High)** và **Gemini Helium (Medium/High)** hỗ trợ `/plan`, `/grill-me`, Sidebar Agent, Preview diff, MCP Servers (Figma, Vercel, Docker) và chạy kiểm thử trực tiếp.
- **Kiến trúc:** Modular Monolith + Serverless Adapter (`backend/src/server.ts` dùng cho Docker & `api/index.ts` dùng cho Vercel Serverless) + Event-driven Webhook (n8n).
- **Kết quả kiểm thử tự động:**
  - Backend: **8/8 tests PASS** (`processor.test.ts` — Sharp Watermark/Resize/WebP, `pdf-lib` Watermark + Footer, Naming Service, CRUD Presets, ZIP Archive, `x-api-key` n8n Auto-Process).
  - Frontend: **3/3 tests PASS** (`App.test.tsx` — xác nhận đủ 12 màn hình, điều hướng & định dạng dung lượng).
- **Minh chứng ảnh:** 6 màn hình Antigravity IDE nền trắng (mỗi thành viên 1 kịch bản không trùng lặp trong bản `.docx`).

### 2.3. Quản lý mã nguồn — Sourcetree & GitHub (1 điểm)
- **Công cụ & Link Repo:** Sourcetree `v3.4.33` + GitHub — https://github.com/pqminh-4/markflow-studio
- **Chiến lược nhánh:** `main`, `develop`, 6 nhánh `feature/*` tương ứng 6 thành viên, nhánh `hotfix/preset-validation`, và Release Tag `v1.0.0`.
- **Kỹ thuật cơ bản & nâng cao áp dụng thực tế:** Conventional Commits, Commit History, Merge `--no-ff`, **Git Rebase** (`feature/watermark-designer`), **Git Cherry-pick** (`feature/resize-presets` lấy bản vá từ `hotfix/preset-validation`), **Git Submodule** (`feature/pdf-watermark-history`), Pull Request & Code Review.

### 2.4. Quản lý dự án — Trello (1 điểm)
- **Công cụ & Link Board:** Trello — https://trello.com/b/oJOtdGHe/cmp186-nhom-7-markflow-studio
- **Cấu trúc Kanban:** 4 danh sách chuẩn (`Backlog`, `To-do`, `In Progress/Doing`, `Done`), 24 thẻ chi tiết xuyên suốt **4 Sprint tuần (01/12 – 28/12/2026)**, gắn 6 nhãn màu, phân công đầy đủ 6 thành viên kèm Checklist và Deadline (chi tiết trong [`docs/Trello_Board_Blueprint.md`](./Trello_Board_Blueprint.md) & [`docs/Trello_Cards_Import.csv`](./Trello_Cards_Import.csv)).

### 2.5. Container với Docker & Docker Hub (1 điểm)
- **Công cụ:** Docker Desktop `v4.103.0` (`Docker Engine 29.10.2`, `Compose v5.8.1`) & Docker Hub Public.
- **Frontend Dockerfile:** Multi-stage `node:20-alpine` (build `dist/`) → `nginx:1.27-alpine` (phục vụ SPA + reverse proxy `/api/` sang `backend:4000`, kèm `HEALTHCHECK`).
- **Backend Dockerfile:** Multi-stage `node:20-slim` (cài Prisma + compile TypeScript) → `node:20-slim` (`npm ci --omit=dev`, chạy bằng tài khoản không đặc quyền `USER node`, tự chạy `prisma db push` & `HEALTHCHECK`).
- **Docker Compose (`docker-compose.yml`):** Điều phối 4 container (`postgres`, `backend`, `frontend`, `n8n`) trên mạng nội bộ `markflow-net` với 2 named volumes `pg_data`, `n8n_data`.
- **Registry Public & Kỹ thuật Tags:** Script `scripts/docker-build-push.ps1` đóng gói và đẩy đa thẻ `v1.0.0`, `latest`, `prod` lên Docker Hub Public.

### 2.6. CI/CD — GitHub Actions (0,5 điểm)
- **Công cụ & Link Actions:** GitHub Actions — https://github.com/pqminh-4/markflow-studio/actions
- **Pipeline 4 Job (`.github/workflows/ci-cd.yml`):**
  1. `ci-build-and-test`: `actions/checkout@v4`, `actions/setup-node@v4` (Node 20 + npm cache), `tsc --noEmit`, `vitest run` (BE + FE), `npm run build`, `actions/upload-artifact@v4`.
  2. `security-scan`: `npm audit --omit=dev` + `aquasecurity/trivy-action@v0.36.0`.
  3. `docker-publish`: `docker/setup-buildx-action@v3`, `docker/login-action@v3`, `docker/build-push-action@v6` build & push đa tags.
  4. `deploy-vercel`: `amondnet/vercel-action@v25` triển khai bản Production lên Vercel.

### 2.7. Triển khai hệ thống (Vercel) & Tool mở rộng (n8n, Trivy) (1 điểm)
- **Nền tảng Cloud & Link Production:** **Vercel** — https://markflow-studio-ivory.vercel.app
- **Kiến trúc Deploy:** Toàn bộ Frontend tĩnh (`frontend/dist`) phục vụ qua Vercel Edge CDN; mọi đường dẫn `/api/*` được `vercel.json` điều hướng vào Node.js Serverless Function `api/index.ts` bọc ứng dụng Express (xử lý `sharp`, `pdf-lib`, `archiver` hoàn toàn trong RAM, không ghi đĩa cục bộ).
- **Tool mở rộng 1 — Automation (n8n):**
  - `n8n/workflows/01-job-completed-notify-log.json`: Webhook Trigger → Normalize JSON → Node `IF` kiểm tra tiết kiệm ≥ 30% → Gửi thông báo & trả phản hồi.
  - `n8n/workflows/02-auto-ingest-watermark.json`: Tiếp nhận ảnh tự động → gọi `POST /api/n8n/auto-process` (kèm header `x-api-key`) → trả ảnh WebP đã đóng dấu bản quyền.
- **Tool mở rộng 2 — Security (Trivy + npm audit + Helmet):** Quét lỗ hổng tự động ngay trên pipeline CI/CD kết hợp bảo mật HTTP Headers (`helmet`) và xác thực khóa API riêng.

---

## III. KẾT LUẬN

### 3.1. Kết quả đạt được
- Hoàn thiện hệ thống **MarkFlow Studio** chạy thật 100% cả trên môi trường cục bộ/Docker lẫn Production Cloud Vercel (`https://markflow-studio-ivory.vercel.app`) với đủ 12 màn hình Light Mode và 11/11 bài kiểm thử tự động đạt PASS.
- Ứng dụng trọn vẹn cả 8 công cụ trọng tâm của môn học CMP186 kèm tài liệu, kịch bản video demo 10–15 phút và 3 slide mở đầu chuyên nghiệp.

### 3.2. Hạn chế
- Gói Vercel Hobby giới hạn kích thước request HTTP tối đa 4,5 MB nên các lô ảnh RAW dung lượng cực lớn cần chạy qua Docker Compose cục bộ.
- Phiên bản `v1.0.0` hiện hỗ trợ ảnh tĩnh và tài liệu PDF, chưa xử lý đóng dấu video MP4/MOV và chưa lưu trữ kho ZIP dài hạn trên S3/R2.

### 3.3. Hướng phát triển
- Mở rộng hàng đợi bất đồng bộ (Redis + BullMQ + FFmpeg container) xử lý Watermark cho video ngắn.
- Tích hợp AI tự động chọn vùng trống đặt Watermark (Smart Watermark Placement), lưu trữ dài hạn Cloudflare R2/AWS S3 và đăng nhập Google Workspace SSO.
