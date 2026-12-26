# KỊCH BẢN QUAY VIDEO DEMO BÁO CÁO ĐỒ ÁN CUỐI KỲ (CMP186)

- **Học phần:** Công cụ và Môi trường Phát triển Phần mềm (`CMP186`) — HUTECH
- **Giảng viên hướng dẫn:** ThS. Bùi Phú Khuyên
- **Nhóm thực hiện:** **Nhóm 7** (06 thành viên — bắt buộc **cả 6 bạn tham gia Google Meet/Zoom và bật Camera suốt quá trình quay**)
- **Đề tài:** *Hệ thống tự động đóng dấu bản quyền (Watermark), đổi kích thước và chuẩn hóa tài nguyên hình ảnh – tài liệu truyền thông hàng loạt (**MarkFlow Studio**)*
- **Tổng thời lượng mục tiêu:** **13 phút 30 giây** *(nằm gọn chuẩn giữa khung yêu cầu **10 – 15 phút**)*

---

## BẢNG PHÂN BỔ THỜI LƯỢNG TỔNG THỂ

| Phần | Thời gian | Người trình bày | Nội dung bám sát Đề cương PDF (Trang 1–2) | Màn hình chia sẻ |
| :--- | :---: | :--- | :--- | :--- |
| **Phần 1: Mở đầu** | `00:00 – 01:05` (1p05s) | **Lê Minh Đạt** (Nhóm trưởng) | Giới thiệu STT Nhóm 7, 6 thành viên, tên đề tài, Tech Stack (FE/BE/DB) & 8 công cụ | `Slide_MoDau_Nhom7.pptx` (3 slide) |
| **Phần 2A — Cá nhân 1** | `01:05 – 02:20` (1p15s) | **Lê Minh Đạt** | Phân công + Figma (01–02) + Antigravity (lịch sử chat/Plan/MCP) + Sourcetree (nhánh `feature/auth-dashboard`, `main`/`develop`, Tag) | Trình duyệt Figma → IDE Antigravity → Sourcetree |
| **Phần 2A — Cá nhân 2** | `02:20 – 03:35` (1p15s) | **Phan Quốc Minh** | Phân công + Figma (03–04) + Antigravity (Prompt sinh Batch Upload & ZIP) + Sourcetree (`feature/batch-upload-zip`, Commit/Push/PR) | Figma → Antigravity → Sourcetree |
| **Phần 2A — Cá nhân 3** | `03:35 – 04:50` (1p15s) | **Lê Hoàng Huy** | Phân công + Figma (05–06) + Antigravity (Sharp Watermark & Slider) + Sourcetree (`feature/watermark-designer`, kỹ thuật **Rebase**) | Figma → Antigravity → Sourcetree |
| **Phần 2A — Cá nhân 4** | `04:50 – 06:05` (1p15s) | **Cao Minh Tiến** | Phân công + Figma (07–08) + Antigravity (Resize Social & CRUD Presets) + Sourcetree (`feature/resize-presets`, kỹ thuật **Cherry-pick**) | Figma → Antigravity → Sourcetree |
| **Phần 2A — Cá nhân 5** | `06:05 – 07:20` (1p15s) | **Nguyễn Minh Tiến** | Phân công + Figma (09–10) + Antigravity (pdf-lib & Job History) + Sourcetree (`feature/pdf-watermark-history`, kỹ thuật **Submodule**) | Figma → Antigravity → Sourcetree |
| **Phần 2A — Cá nhân 6** | `07:20 – 08:35` (1p15s) | **Đoàn Tuấn Minh** | Phân công + Figma (11–12) + Antigravity (Automation Hub & API Key) + Sourcetree (`feature/n8n-webhook-settings`, Merge PR) | Figma → Antigravity → Sourcetree |
| **Phần 2B — Nhóm trưởng** | `08:35 – 13:30` (4p55s) | **Lê Minh Đạt** | **1.** Trello (45s) • **2.** Docker & Docker Hub (1p10s) • **3.** GitHub Actions CI/CD (1p00s) • **4.** Vercel Live Demo + n8n + Trivy Security (2p00s) | Trello → VS/Antigravity Dockerfile & Docker Desktop/Hub → GitHub Actions → Web Vercel Live & n8n |

---

## CHI TIẾT LỜI THOẠI & THAO TÁC TỪNG PHẦN

### PHẦN 1: MỞ ĐẦU (`00:00 – 01:05` — Lê Minh Đạt, chiếu 3 Slide `.pptx`)
- **Slide 1 (20 giây):**
  > "Em xin kính chào thầy Bùi Phú Khuyên. Chúng em là **Nhóm 7** môn *Công cụ và Môi trường Phát triển Phần mềm (CMP186)*. Đề tài đồ án cuối kỳ của nhóm là **MarkFlow Studio — Hệ thống tự động đóng dấu bản quyền (Watermark), đổi kích thước và chuẩn hóa tài nguyên hình ảnh – tài liệu truyền thông hàng loạt**."
- **Slide 2 (20 giây):**
  > "Nhóm 7 gồm 6 thành viên hiện đang bật camera đầy đủ: em là **Lê Minh Đạt** (Nhóm trưởng), cùng các bạn **Phan Quốc Minh, Lê Hoàng Huy, Cao Minh Tiến, Nguyễn Minh Tiến và Đoàn Tuấn Minh**. Mỗi bạn phụ trách trọn vẹn một cụm tính năng gồm 2 màn hình và 1 nhánh Git riêng."
- **Slide 3 (25 giây):**
  > "Về công nghệ, hệ thống dùng **React + Vite + Tailwind CSS** cho Frontend, **Node.js + Express + Sharp + pdf-lib** cho Backend, **PostgreSQL + Prisma** cho Database; và vận dụng đồng bộ cả **8 công cụ**: Figma, Antigravity AI Agent, Sourcetree/GitHub, Trello, Docker/Docker Hub, GitHub Actions, Cloud Vercel và Automation n8n kèm quét bảo mật Trivy. Sau đây từng thành viên sẽ trình bày phần thực hiện của mình."

---

### PHẦN 2A: DEMO CÁ NHÂN 6 THÀNH VIÊN (`01:05 – 08:35` — Mỗi bạn 1 phút 15 giây)

> **Quy tắc bắt buộc (Đề cương trang 2):** Mỗi thành viên mở sẵn 3 cửa sổ (Figma, Antigravity IDE, Sourcetree) và trình bày **đủ 4 ý trong 1 lượt**: *(1) Phân công → (2) Figma Wireframe/Flow → (3) Antigravity IDE + Model + Lịch sử chat/tính năng → (4) Sourcetree nhánh & lịch sử Commit/Merge/kỹ thuật nâng cao*.

#### 1. Lê Minh Đạt (`01:05 – 02:20`)
- **Phân công:** Core hệ thống, xác thực JWT, Database Prisma, Màn hình 01 (Landing Page) & 02 (Auth + Dashboard Tổng quan).
- **Figma (20s):** Chỉ Design System nền sáng (Indigo `#4F46E5`, font Inter), Wireframe và Prototype flow chuyển từ Landing → Dashboard / Batch Studio.
- **Antigravity (25s):** Mở lịch sử chat Antigravity, giới thiệu dùng lệnh `/plan` để lập Implementation Plan, dùng Model Gemini để sinh code đồng bộ FE/BE, và chạy kiểm thử tự động trong terminal tích hợp.
- **Sourcetree (25s):** Trình bày chiến lược nhánh `main` (production), `develop` (tích hợp), nhánh `feature/auth-dashboard`, lệnh Merge `--no-ff` và gắn Release Tag `v1.0.0`.

#### 2. Phan Quốc Minh (`02:20 – 03:35`)
- **Phân công:** Màn hình 03 (Batch Studio Upload + Quy tắc đổi tên chuẩn hóa) & 04 (Tiến độ xử lý & Xuất gói `.zip`).
- **Figma (20s):** Trình bày Wireframe kéo-thả nhiều ảnh, vùng xem trước tên file chuẩn hóa `{prefix}_{preset}_{index}_{date}` và flow chuyển sang màn hình kết quả ZIP.
- **Antigravity (25s):** Trình bày lịch sử chat hướng dẫn AI sinh `namingService.ts`, `batchZipService.ts` dùng `archiver` trong RAM (tương thích Serverless) và test Supertest `POST /api/batch/process`.
- **Sourcetree (25s):** Trình bày nhánh `feature/batch-upload-zip`, các commit chuẩn Conventional Commits (`feat(batch): ...`), lịch sử Push và tạo Pull Request gộp vào `develop`.

#### 3. Lê Hoàng Huy (`03:35 – 04:50`)
- **Phân công:** Màn hình 05 (Trình thiết kế Watermark chữ/logo/Tiled lặp chéo với Canvas Live Preview) & 06 (So sánh Trước/Sau Slider).
- **Figma (20s):** Trình bày lưới neo 9 vị trí, thanh trượt Opacity/Rotation và màn hình kéo trượt Before–After khớp code thật.
- **Antigravity (25s):** Demo đoạn chat Antigravity xây dựng `imageProcessor.ts` ghép lớp phủ SVG UTF-8 tiếng Việt bằng thư viện `sharp` và kiểm thử trực tiếp với Vitest.
- **Sourcetree (25s):** Trình bày nhánh `feature/watermark-designer` và chỉ rõ kỹ thuật **`git rebase develop`** giúp đồ thị lịch sử tuyến tính sạch đẹp trước khi tạo PR.

#### 4. Cao Minh Tiến (`04:50 – 06:05`)
- **Phân công:** Màn hình 07 (Đổi kích thước & chuẩn hóa Social/Web, chuyển WebP/AVIF) & 08 (Thư viện Brand Presets CRUD lưu PostgreSQL).
- **Figma (20s):** Giải thích flow chọn nhanh kích thước Facebook `1200×630` / Instagram `1080×1080` → nhấn *Lưu Preset* sang Màn hình 08 → *Áp dụng ngay*.
- **Antigravity (25s):** Demo lịch sử chat dùng Antigravity thiết kế REST API `/api/presets` kết hợp Prisma + Zod validation và test tạo/xóa Preset.
- **Sourcetree (25s):** Trình bày nhánh `feature/resize-presets` và minh họa kỹ thuật **`git cherry-pick`** đưa bản vá lỗi Preset từ nhánh phát triển sang nhánh tính năng.

#### 5. Nguyễn Minh Tiến (`06:05 – 07:20`)
- **Phân công:** Màn hình 09 (Đóng dấu bản quyền & chân trang tài liệu truyền thông PDF hàng loạt) & 10 (Lịch sử & Thống kê Job History).
- **Figma (20s):** Trình bày luồng tải nhiều PDF, chọn phạm vi trang `all` / `1-2`, bật chân trang số trang và bảng lọc lịch sử Job.
- **Antigravity (25s):** Cho xem lịch sử chat Antigravity tối ưu `pdfProcessor.ts` bằng `pdf-lib` (tự xử lý chuẩn hóa dấu tiếng Việt sang WinAnsi an toàn, không lỗi font) và chạy test PDF 3 trang.
- **Sourcetree (25s):** Trình bày nhánh `feature/pdf-watermark-history` và minh họa **Git Submodule** (`shared-brand-kit`) dùng để quản lý bộ tài nguyên nhận diện thương hiệu độc lập.

#### 6. Đoàn Tuấn Minh (`07:20 – 08:35`)
- **Phân công:** Màn hình 11 (Trung tâm Automation & Webhook n8n + Webhook Logs) & 12 (Cài đặt tài khoản, xoay vòng API Key & Export/Import Presets JSON).
- **Figma (20s):** Trình bày flow cấu hình Webhook URL → bấm *Test Webhook* xem log trạng thái HTTP ngay trên màn hình 11 và quản lý API Token ở màn hình 12.
- **Antigravity (25s):** Demo lịch sử chat Antigravity xây dựng `n8nWebhookService.ts`, endpoint bảo vệ bằng `x-api-key` (`/api/n8n/auto-process`) và sinh 2 file workflow JSON cho n8n.
- **Sourcetree (25s):** Trình bày nhánh `feature/n8n-webhook-settings`, kỹ thuật `git stash` lưu tạm thay đổi, quy trình Code Review và hoàn tất Merge vào `develop`.

---

### PHẦN 2B: TRÌNH BÀY NHÓM — NHÓM TRƯỞNG LÊ MINH ĐẠT (`08:35 – 13:30`)

1. **Plan Manager — Trello (`08:35 – 09:20`, 45s):**
   - Chia sẻ Board Trello nền sáng: chỉ rõ 4 cột `Backlog` – `To-do` – `In Progress/Doing` – `Done`, 4 Sprint tuần với 24 thẻ công việc, mở 1 thẻ chi tiết cho thấy Checklist + người phụ trách + Deadline.
2. **Container — Docker & Docker Hub (`09:20 – 10:30`, 1p10s):**
   - Mở `frontend/Dockerfile` (multi-stage `node:20-alpine` → `nginx:1.27-alpine` nhẹ ~45MB) và `backend/Dockerfile` (`node:20-slim` + Prisma + `USER node` + `HEALTHCHECK`).
   - Mở `docker-compose.yml`: giải thích 4 container (`postgres`, `backend`, `frontend`, `n8n`) giao tiếp qua mạng `markflow-net`.
   - Mở **Docker Desktop** (hiển thị 4 container đang `Running`) và trang **Docker Hub Public** (hiển thị 2 kho `markflow-frontend` & `markflow-backend` với kỹ thuật đa tags: `v1.0.0`, `latest`, `prod`).
3. **CI/CD — GitHub Actions (`10:30 – 11:30`, 1p00s):**
   - Mở `.github/workflows/ci-cd.yml`: giải thích 4 job liên hoàn *(1) Build & Vitest Test → (2) Security Scan `npm audit` + **Trivy** → (3) Docker Buildx Push Tags → (4) Deploy Vercel*.
   - Mở tab **Actions** trên GitHub: cho thầy xem lịch sử các lần chạy gồm cả **lần Failed cố ý để kiểm chứng cổng chất lượng** và **lần Passed xanh 100%** sau khi sửa lỗi.
4. **Cloud Deploy (Vercel) + Automation (n8n) + Demo chạy thật (`11:30 – 13:30`, 2p00s):**
   - Mở link Live **Vercel Production**: bấm *"Thử ngay với 3 ảnh mẫu HUTECH"* → chạy xử lý lô thật → cho xem kết quả giảm ~70% dung lượng + tải gói `.zip` → mở nhanh màn hình PDF Watermark xử lý brochure mẫu.
   - Mở giao diện **n8n** (`http://localhost:5678`): trình bày 2 workflow đã import *(Luồng 1 nhận Webhook hoàn tất tự phân loại & báo cáo; Luồng 2 Auto-Ingest gọi thẳng `/api/n8n/auto-process`)*, bấm nút *Test Webhook* ở Màn hình 11 để thấy n8n nhận dữ liệu tức thì.
   - **Kết thúc (15s):** "Trên đây là toàn bộ phần báo cáo và demo đồ án cuối kỳ của Nhóm 7. Em xin cảm ơn thầy đã theo dõi!"
