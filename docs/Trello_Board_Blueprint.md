# KẾ HOẠCH QUẢN LÝ DỰ ÁN — TRELLO BOARD BLUEPRINT (MỤC 2.4)

- **Công cụ:** Trello (`https://trello.com`)
- **Tên Board:** `CMP186 - Nhóm 7 - MarkFlow Studio (Auto-Watermark & Batch Media)`
- **Giao diện chụp báo cáo:** Nền sáng (Board Background màu xanh nhạt / trắng xám nhẹ) để thẻ và nhãn màu nổi bật rõ ràng trên bản in/PDF.
- **Cấu trúc 4 Danh sách (Lists) chuẩn đề cương:**
  1. `Backlog` — Các tính năng nâng cao/mở rộng giai đoạn sau (chưa làm ở Sprint hiện tại).
  2. `To-do` — Công việc chuẩn bị triển khai trong Sprint kế tiếp / hoàn thiện biên tập.
  3. `In Progress / Doing` — Công việc đang thực hiện & kiểm thử trực tiếp.
  4. `Done` — Công việc đã hoàn tất, qua Code Review & Merge vào `develop`/`main`.

---

## 1. Hệ Thống Nhãn (Labels) & Thành Viên (Members)

| Nhãn màu (Label) | Ý nghĩa | Thành viên Nhóm 7 (6 người) |
| :--- | :--- | :--- |
| 🟦 **Blue — UX/UI Figma** | Thiết kế Wireframe, High-fi, Prototype | **Lê Minh Đạt** (`@leminhdat` — Nhóm trưởng) |
| 🟪 **Purple — Frontend** | React + Vite + Tailwind 12 màn hình | **Phan Quốc Minh** (`@phanquocminh`) |
| 🟩 **Green — Backend/DB** | Express + Sharp + pdf-lib + PostgreSQL | **Lê Hoàng Huy** (`@lehoanghuy`) |
| 🟧 **Orange — DevOps/CI-CD** | Docker, Docker Hub, GitHub Actions, Trivy | **Cao Minh Tiến** (`@caominhtien`) |
| 🟥 **Red — Cloud & n8n** | Triển khai Vercel & Automation n8n | **Nguyễn Minh Tiến** (`@nguyenminhtien`) |
| 🟨 **Yellow — Docs & QA** | Báo cáo cuối kỳ, Kiểm thử Vitest, Video Demo | **Đoàn Tuấn Minh** (`@doantuanminh`) |

---

## 2. Lộ Trình 4 Sprint Theo Tuần (Timeline & Deadline)

### Sprint 1 (Tuần 1: 01/12 – 07/12/2026) — Phân tích, Figma & Khởi tạo Repo
- `[S1-01]` Khởi tạo Trello Board, cấu trúc Gitflow (`main`/`develop`), Prisma Schema — **Lê Minh Đạt** — *Deadline: 03/12* — **[Done]**
- `[S1-02]` Thiết kế Design System + Màn hình 01 (Landing) & 02 (Auth/Dashboard) — **Lê Minh Đạt** — *Deadline: 05/12* — **[Done]**
- `[S1-03]` Thiết kế Figma Màn hình 03 (Batch Upload) & 04 (Xuất ZIP) — **Phan Quốc Minh** — *Deadline: 06/12* — **[Done]**
- `[S1-04]` Thiết kế Figma Màn hình 05 (Watermark Designer) & 06 (Before–After) — **Lê Hoàng Huy** — *Deadline: 06/12* — **[Done]**
- `[S1-05]` Thiết kế Figma Màn hình 07 (Resize) & 08 (Brand Presets) — **Cao Minh Tiến** — *Deadline: 07/12* — **[Done]**
- `[S1-06]` Thiết kế Figma Màn hình 09–12 (PDF, History, n8n Hub, Settings) & nối Prototype — **Nguyễn Minh Tiến & Đoàn Tuấn Minh** — *Deadline: 07/12* — **[Done]**

### Sprint 2 (Tuần 2: 08/12 – 14/12/2026) — Xây dựng Core Engine (BE + FE) với Antigravity
- `[S2-01]` Xây dựng Express Core, JWT Auth, Storage Adapter (PostgreSQL/Prisma) & Dashboard — **Lê Minh Đạt** — *Deadline: 10/12* — **[Done]**
- `[S2-02]` Lập trình Batch Upload (`multer`), Naming Engine & đóng gói ZIP (`archiver`) — **Phan Quốc Minh** — *Deadline: 12/12* — **[Done]**
- `[S2-03]` Lập trình Sharp Watermark (Chữ/Logo/Tiled 9 góc) + Canvas Preview + Before–After Slider — **Lê Hoàng Huy** — *Deadline: 13/12* — **[Done]**
- `[S2-04]` Lập trình Resize Social/Web, chuyển đổi WebP/AVIF & CRUD Brand Presets — **Cao Minh Tiến** — *Deadline: 14/12* — **[Done]**
- `[S2-05]` Lập trình PDF Batch Watermark (`pdf-lib`) & trang Lịch sử Job History — **Nguyễn Minh Tiến** — *Deadline: 14/12* — **[Done]**
- `[S2-06]` Lập trình Automation Hub, Webhook Logs, API Key & Export/Import JSON — **Đoàn Tuấn Minh** — *Deadline: 14/12* — **[Done]**

### Sprint 3 (Tuần 3: 15/12 – 21/12/2026) — Docker, CI/CD, Vercel & n8n Automation
- `[S3-01]` Viết Multi-stage Dockerfile (FE/BE), `docker-compose.yml` 4 services & push tags Docker Hub — **Lê Minh Đạt** — *Deadline: 17/12* — **[Done]**
- `[S3-02]` Thiết lập GitHub Actions CI/CD (Build, Vitest, npm audit, Trivy, Docker, Vercel) — **Lê Minh Đạt & Phan Quốc Minh** — *Deadline: 19/12* — **[Done]**
- `[S3-03]` Cấu hình Vercel (`vercel.json` + `api/index.ts`) deploy Fullstack Production — **Cao Minh Tiến & Lê Minh Đạt** — *Deadline: 20/12* — **[Done]**
- `[S3-04]` Thiết kế & import 2 workflow n8n JSON (Webhook Notify + Auto-Ingest API) — **Đoàn Tuấn Minh** — *Deadline: 21/12* — **[Done]**
- `[S3-05]` Thực hành kỹ thuật Git nâng cao trên Sourcetree (Rebase, Cherry-pick, Submodule) — **Lê Hoàng Huy, Cao Minh Tiến, Nguyễn Minh Tiến** — *Deadline: 21/12* — **[Done]**

### Sprint 4 (Tuần 4: 22/12 – 28/12/2026) — Kiểm thử tổng thể, Báo cáo & Video Demo
- `[S4-01]` Chạy kiểm thử hồi quy End-to-End (11 test cases Vitest + Supertest + Docker + Vercel) — **Phan Quốc Minh & Nguyễn Minh Tiến** — *Deadline: 25/12* — **[Done]**
- `[S4-02]` Hoàn thiện Báo cáo cuối kỳ CMP186 (`.docx`) & chèn đủ minh chứng 8 công cụ — **Cả nhóm (Lê Minh Đạt tổng hợp)** — *Deadline: 27/12* — **[In Progress/Doing]**
- `[S4-03]` Quay Video Demo Meeting 10–15 phút (bật camera 6 thành viên + 3 slide mở đầu) — **Cả nhóm** — *Deadline: 28/12* — **[To-do]**
- `[S4-04]` [Backlog] Hỗ trợ xử lý Watermark Video MP4 bằng FFmpeg Worker Queue — **Đoàn Tuấn Minh** — *Phase 2* — **[Backlog]**
- `[S4-05]` [Backlog] Tích hợp AI tự động chọn vùng trống trên ảnh (Smart Watermark Placement) — **Lê Hoàng Huy** — *Phase 2* — **[Backlog]**
- `[S4-06]` [Backlog] Lưu trữ kho tệp đầu ra lâu dài trên Cloudflare R2 / AWS S3 — **Cao Minh Tiến** — *Phase 2* — **[Backlog]**
- `[S4-07]` [Backlog] Hỗ trợ đa ngôn ngữ (Tiếng Việt / Tiếng Anh) & gói Enterprise SSO — **Nguyễn Minh Tiến** — *Phase 2* — **[Backlog]**

---

## 3. Danh Sách 5+ Màn Hình Cần Chụp Trên Trello (Mục 2.4 — Nền Trắng)
1. **Hình 2.4.1:** Toàn cảnh Trello Board đủ 4 cột (`Backlog`, `To-do`, `In Progress/Doing`, `Done`) có nhãn màu và avatar 6 thành viên.
2. **Hình 2.4.2:** Chi tiết 1 thẻ công việc mở ra (Card Detail) có Mô tả, Checklist tiến độ hoàn thành (`4/4`), Thành viên được gán và Ngày hết hạn (Due Date).
3. **Hình 2.4.3:** Chế độ xem **Filter theo thành viên / Nhãn** thể hiện sự phân chia công việc rõ ràng, đồng đều giữa 6 thành viên.
4. **Hình 2.4.4:** Chế độ xem **Calendar / Timeline (hoặc Power-Up Sprint)** minh họa kế hoạch 4 tuần với các mốc Deadline.
5. **Hình 2.4.5:** Nhật ký hoạt động (Activity Log) của Board chứng minh quá trình kéo thẻ thật từ `To-do` → `In Progress` → `Done`.
