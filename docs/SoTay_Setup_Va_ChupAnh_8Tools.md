# SỔ TAY THAO TÁC NHANH: TẠO LINK THẬT & CHỤP ĐỦ ẢNH 8 CÔNG CỤ (CMP186)

Tài liệu này hướng dẫn Nhóm 7 hoàn tất nốt các thao tác trên giao diện web/ứng dụng (để có **Link thật** và **ảnh chụp thật** dán vào các khung chờ sẵn trong file `BaoCao_CuoiKy_CMP186_Nhom7.docx`).

---

## Checklist Tổng Thể Ảnh Bắt Buộc Theo Đề Cương

| Mục | Công cụ | Tối thiểu đề cương | Nền chụp khuyên dùng | Link bắt buộc |
| :-: | :--- | :---: | :--- | :--- |
| 2.1 | **Figma** | ≥ 10 màn hình (Nhóm làm 12) | Nền sáng (Light Mode) | Link dự án Figma (Public view) |
| 2.2 | **Antigravity** | ≥ 1 ảnh / SV (6 ảnh) | Nền trắng (Light theme IDE) | Tên IDE + Model sử dụng |
| 2.3 | **Sourcetree + GitHub** | ≥ 1 ảnh / SV (6 ảnh) | Sáng / rõ đồ thị nhánh | Link GitHub Repository |
| 2.4 | **Trello** | ≥ 5 màn hình | Nền trắng / sáng | Link Trello Board (Public) |
| 2.5 | **Docker Desktop + Hub** | ≥ 3 màn hình | Rõ chữ (Images, Containers, Hub) | Link Docker Hub Public |
| 2.6 | **GitHub Actions** | ≥ 3 màn hình (Pass & Fail) | Giao diện GitHub Light | Link tab Actions của Repo |
| 2.7 | **Vercel + n8n + Trivy** | ≥ 3 màn hình | Giao diện Light | Link Deploy Vercel Production |

---

## Bước 1 — Sourcetree & GitHub (Mục 2.3 — 6 ảnh không trùng lặp)

1. Mở ứng dụng **Sourcetree (`v3.4.33`)** đã cài trên máy → chọn **Add** → trỏ tới thư mục `markflow-studio/`.
2. Chụp **6 ảnh khác nhau** phân chia cho 6 thành viên:
   - **Lê Minh Đạt:** Toàn cảnh đồ thị nhánh (`main`, `develop`, 6 nhánh `feature/*`) + Release Tag `v1.0.0`.
   - **Phan Quốc Minh:** Danh sách lịch sử commit Conventional Commits trên nhánh `feature/batch-upload-zip` & màn hình Diff code.
   - **Lê Hoàng Huy:** Đồ thị nhánh `feature/watermark-designer` sau thao tác **Rebase** tuyến tính lên `develop`.
   - **Cao Minh Tiến:** Lịch sử commit **Cherry-pick** trên nhánh `feature/resize-presets` (kèm chi tiết file thay đổi).
   - **Nguyễn Minh Tiến:** Mục **Submodules** ở thanh bên trái Sourcetree hiển thị `shared-brand-kit` trên nhánh `feature/pdf-watermark-history`.
   - **Đoàn Tuấn Minh:** Giao diện Pull Request + Code Review trên GitHub của nhánh `feature/n8n-webhook-settings`.

---

## Bước 2 — GitHub Actions: Tạo đủ 3 ảnh (Gồm Failed & Passed — Mục 2.6)

> Đề cương yêu cầu: *"≥ 3 màn hình có pipeline với các trạng thái khác nhau thành công/thất bại… và Lịch sử CI/CD"*.

1. Truy cập tab **Actions** trên GitHub Repository `markflow-studio` (hệ thống đã tự kích hoạt lần chạy **Passed** đầu tiên khi push `main` và `develop`).
2. Để có 1 lần chạy **Failed** thực tế rồi sửa lại thành **Passed** (chứng minh CI chặn lỗi thật):
   ```powershell
   git checkout -b feature/demo-ci-check develop
   # Sửa tạm 1 kỳ vọng trong backend/src/__tests__/processor.test.ts (VD đổi 200 thành 201), commit & push -> tạo PR vào develop
   # Chờ ~1 phút: chụp Ảnh 1 (Pipeline Failed đỏ tại job ci-build-and-test + log báo lỗi dòng test)
   # Sửa lại về 200, commit & push tiếp -> chụp Ảnh 2 (Pipeline Passed xanh đủ các job + Security Scan Trivy)
   # Chụp Ảnh 3: Trang danh sách lịch sử toàn bộ các lần chạy (Workflow Runs History có cả đỏ & xanh)
   ```

---

## Bước 3 — Docker Desktop & Docker Hub Public Tags (Mục 2.5 — ≥ 3 ảnh)

1. Mở **Docker Desktop** trên máy (chờ biểu tượng xanh *Engine running*).
2. Chạy khởi động đủ 4 container:
   ```powershell
   $env:PATH += ";C:\Program Files\Docker\Docker\resources\bin"
   cd markflow-studio
   docker compose up -d --build
   docker compose ps
   ```
3. Đăng nhập Docker Hub & đẩy 2 image kèm **kỹ thuật đa tags** (`v1.0.0`, `latest`, `prod`):
   ```powershell
   docker login
   .\scripts\docker-build-push.ps1 -DockerHubUser "<ten_tai_khoan_dockerhub>" -VersionTag "v1.0.0"
   ```
4. Chụp **4 ảnh** đưa vào Mục 2.5:
   - **Ảnh 1:** Tab **Containers** trên Docker Desktop hiển thị đủ 4 container (`markflow-postgres`, `markflow-backend`, `markflow-frontend`, `markflow-n8n`) đang chạy xanh.
   - **Ảnh 2:** Tab **Images** trên Docker Desktop hiển thị `markflow-frontend` và `markflow-backend` kèm dung lượng tối ưu (multi-stage).
   - **Ảnh 3:** Trang **Docker Hub Public** hiển thị 2 repository công khai kèm danh sách Tags (`v1.0.0`, `latest`, `prod`).
   - **Ảnh 4:** Terminal chạy `docker compose ps` & gọi `http://localhost:4000/api/health` trả `"storage": "postgresql"`.

---

## Bước 4 — Vercel Production & n8n Automation (Mục 2.7 — ≥ 3 ảnh)

1. **Vercel:** Mở Dashboard Vercel (`https://vercel.com/dashboard`) chụp trang Overview của dự án `markflow-studio` (hiển thị trạng thái *Ready*, Domain `.vercel.app`, Preview/Production Deployments) và chụp giao diện Web đang chạy trên tên miền Vercel thật.
2. **n8n Automation (`http://localhost:5678` từ Docker Compose):**
   - Đăng nhập lần đầu vào n8n (miễn phí cục bộ), chọn **Workflows → Import from File**.
   - Import lần lượt `n8n/workflows/01-job-completed-notify-log.json` và `02-auto-ingest-watermark.json`.
   - Bật **Active** cho Luồng 01 → Mở Màn hình **11 (Automation & n8n)** của MarkFlow Studio (`http://localhost:3000`), nhấn **Gửi Test Webhook ngay** → Chụp ảnh sơ đồ node xanh trên n8n + bảng Webhook Log trả `200 OK` trên MarkFlow!
3. **Trivy Security:** Chụp log job **`2. Security Scan (npm audit + Trivy)`** trong GitHub Actions.

---

## Bước 5 — Trello Board (Mục 2.4 — ≥ 5 ảnh nền sáng)

1. Truy cập `https://trello.com` → Tạo Board mới tên **`CMP186 - Nhóm 7 - MarkFlow Studio`**, chọn nền sáng, chuyển chế độ xem Public (để giảng viên kiểm tra link).
2. Mời 5 thành viên còn lại vào Board.
3. Tạo đúng 4 List: `Backlog`, `To-do`, `In Progress/Doing`, `Done` và tạo 24 thẻ theo `docs/Trello_Board_Blueprint.md` (hoặc import từ `docs/Trello_Cards_Import.csv`).
4. Chụp đủ 5 ảnh (Toàn cảnh 4 cột, Chi tiết thẻ có Checklist + Deadline, Bộ lọc thành viên, Timeline/Calendar theo tuần, Activity Log).

---

## Bước 6 — Figma 12 Màn Hình Khớp 100% Code (Mục 2.1 — ≥ 10 ảnh)

1. Mở đường link **Vercel Production** (hoặc `http://localhost:3000`).
2. Dùng plugin Figma **`html.to.design`** chụp lần lượt **12 màn hình** (`01` đến `12`) vào Page *High-Fidelity UI* của file Figma `CMP186_Nhom7_MarkFlow_Studio`.
3. Dựng thêm Page *Design System*, Page *Wireframes* và nối mũi tên *Prototype Flow* theo `docs/Figma_DesignSystem_12Screens_Spec.md`.
4. Bật chia sẻ *Anyone with the link can view*, dán Link vào Báo cáo và chụp đủ ảnh Wireframe, Design System, Prototype và 12 màn hình.

---

## Bước 7 — Antigravity AI Agent (Mục 2.2 — 6 ảnh nền trắng)

- Chuyển giao diện IDE sang **Light Theme (nền trắng)** theo khuyến nghị của đề cương.
- Mỗi thành viên chụp ít nhất 1 màn hình:
  1. **Lê Minh Đạt:** Bản kế hoạch `/plan` (`implementation_plan.md`) & sơ đồ kiến trúc.
  2. **Phan Quốc Minh:** Cửa sổ Chat Antigravity sinh module Batch Upload/ZIP & diff code preview.
  3. **Lê Hoàng Huy:** Chat Antigravity tinh chỉnh Sharp Watermark & chạy Vitest Test Debug xanh.
  4. **Cao Minh Tiến:** Cấu trúc thư mục dự án (Folder Structure) & Prisma Schema trong IDE.
  5. **Nguyễn Minh Tiến:** Debug module `pdf-lib` & kết quả chạy Integration Tests.
  6. **Đoàn Tuấn Minh:** Chat Antigravity tạo n8n Workflow JSON & công cụ MCP / Terminal tích hợp.
