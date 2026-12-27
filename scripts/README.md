# MarkFlow Studio — Thư Mục Scripts Hỗ Trợ

Thư mục này chứa các script tiện ích phục vụ đóng gói container và vận hành đồ án **CMP186 (Nhóm 7 — HUTECH)**:

| Tệp | Vai trò | Lưu ý sử dụng |
| :--- | :--- | :--- |
| `docker-build-push.ps1` | Build & đẩy đa tag (`v1.2.0`, `latest`, `prod`) cho Backend & Frontend lên Docker Hub Public | Dùng build context tại thư mục gốc `.` (tương thích `npm workspaces` & `shared-brand-kit`) |
| `setup-git-workflow.ps1` | Script học thuật khởi tạo đồ thị nhánh Gitflow (6 nhánh `feature/*`, Rebase, Cherry-pick, Release Tag) cho Sourcetree | Chỉ dùng khi khởi tạo repo mới chưa có `.git` (tự động bỏ qua nếu `.git` đã tồn tại) |
| `generate_deliverables.py` | Script Python sinh báo cáo Word (`.docx`) và Slide mở đầu (`.pptx`) vào thư mục cục bộ `docs/` | Thư mục `docs/` đã được đưa vào `.gitignore` để không đẩy tệp nhị phân lớn lên GitHub |
