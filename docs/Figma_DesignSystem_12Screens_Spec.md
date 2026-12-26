# ĐẶC TẢ THIẾT KẾ UX/UI — FIGMA DESIGN SYSTEM & 12 MÀN HÌNH (MỤC 2.1)

- **Công cụ thiết kế:** Figma (Free / Education Plan)
- **Hệ thống:** MarkFlow Studio — Auto-Watermark & Media Batch Processor
- **Nhóm thực hiện:** Nhóm 7 (06 thành viên) — CMP186 (HUTECH)
- **Giao diện chủ đạo:** Light Mode (Nền trắng `#FFFFFF` & Slate nhạt `#F8FAFC`) tối ưu đọc báo cáo và trình chiếu.

---

## 1. Design System (Mục 2.1 — Font / Color / Component)

### 1.1. Bảng Màu (Color Palette)
| Nhóm màu | Token Name | Mã HEX | Vai trò trong giao diện |
| :--- | :--- | :---: | :--- |
| Primary | `Brand/Indigo-600` | `#4F46E5` | Nút CTA chính, thanh điều hướng đang chọn, icon nhấn |
| Primary Hover | `Brand/Indigo-700` | `#4338CA` | Trạng thái Hover nút chính |
| Primary Tint | `Brand/Indigo-50` | `#EEF2FF` | Nền badge, nền mục Sidebar đang chọn |
| Surface | `Neutral/White` | `#FFFFFF` | Nền thẻ Card, Sidebar, Header, Bảng dữ liệu |
| Canvas | `Neutral/Slate-50` | `#F8FAFC` | Nền tổng thể vùng làm việc chính |
| Border | `Neutral/Slate-200` | `#E2E8F0` | Viền mảnh 1px phân tách Card & bảng |
| Text Main | `Neutral/Slate-900` | `#0F172A` | Tiêu đề chính, số liệu KPI |
| Text Muted | `Neutral/Slate-500` | `#64748B` | Chú thích phụ, nhãn cột bảng |
| Success | `Semantic/Emerald-600` | `#059669` | Tỉ lệ tiết kiệm dung lượng (`-73.9%`), trạng thái Completed/200 OK |
| Warning | `Semantic/Amber-500` | `#F59E0B` | Trạng thái chờ, Webhook chưa phản hồi |
| Danger | `Semantic/Rose-600` | `#E11D48` | Nút Xóa, cảnh báo lỗi xác thực |

### 1.2. Hệ Thống Chữ (Typography)
- **Font UI chính:** `Inter` (`400 Regular`, `500 Medium`, `600 SemiBold`, `700 Bold`, `800 ExtraBold`).
- **Font Kỹ thuật / Thông số:** `JetBrains Mono` (mã Job, kích thước `1200×630`, API Key, mẫu đổi tên `{prefix}_{preset}_{index}_{date}`).
- **Thang kích thước:**
  - `H1 Hero`: `36px / 44px` — ExtraBold
  - `H2 Section`: `20px / 28px` — Bold
  - `H3 Card Title`: `14px / 20px` — Bold
  - `Body`: `14px / 22px` — Regular
  - `Caption / Table`: `12px / 18px` — Medium

### 1.3. Thư Viện Component Tái Sử Dụng (Figma Components & Variants)
1. **App Shell Layout:** Sidebar trái cố định `288px` (12 mục điều hướng kèm mã `01`–`12`) + Topbar cao `64px` (hiển thị tên màn hình + thành viên phụ trách + nút CTA).
2. **Button Variants:** `Primary (Indigo)`, `Success (Emerald)`, `Outline (Slate)`, `Ghost Icon`, trạng thái `Default / Hover / Disabled`.
3. **KPI Stat Card:** Tiêu đề viết hoa nhỏ + Icon trong khung tròn màu nhạt + Số lớn đậm + Dòng chú thích phụ.
4. **Dropzone Upload Area:** Viền đứt đoạn `2px dashed`, icon tải lên, 2 nút (`Chọn từ máy` + `Nạp mẫu HUTECH`).
5. **Data Table & Status Pill:** Bảng kẻ dòng mảnh + badge trạng thái bo tròn (`IMAGE_BATCH`, `PDF_BATCH`, `N8N_AUTO`, `200 OK`).
6. **Range Slider & 9-Grid Position Picker:** Bộ điều khiển tham số trực quan cho Watermark & Nén ảnh.

---

## 2. Danh Sách 12 Màn Hình Phân Công 1–1 (Khớp 100% Code React)

| Mã | Tên Màn Hình | Thành Viên Thiết Kế | Wireframe / Chức Năng Chính | Luồng Chuyển (Prototype Flow) |
| :-: | :--- | :--- | :--- | :--- |
| **01** | **Landing Page** | Lê Minh Đạt | Hero giới thiệu đề tài, 3 thẻ chỉ số hiệu năng, lưới 8 công cụ CMP186 | Nhấn *Thử ảnh mẫu* → **03**; Nhấn *Dashboard* → **02** |
| **02** | **Auth & Dashboard** | Lê Minh Đạt | 4 KPI Card, biểu đồ phân bổ kênh, bảng Job gần nhất, Form Login/Register JWT | Nhấn *Xem tất cả* → **10**; Đăng nhập thành công giữ nguyên Dashboard |
| **03** | **Batch Studio Upload** | Phan Quốc Minh | Vùng kéo-thả nhiều ảnh, lưới thumbnail xem trước tên chuẩn hóa, hộp quy tắc đổi tên | Nhấn *Sửa Watermark* → **05**; *Chạy xử lý* → **04** |
| **04** | **Tiến độ & Xuất ZIP** | Phan Quốc Minh | Banner tổng kết tiết kiệm MB, thanh tiến độ 100%, bảng đối chiếu Trước/Sau, nút tải ZIP | Nhấn *So sánh Trước/Sau* → **06**; *Lô khác* → **03** |
| **05** | **Thiết kế Watermark** | Lê Hoàng Huy | Canvas xem trước trực tiếp (720×420), chọn Chữ/Tiled/Logo, lưới neo 9 góc, thanh trượt Opacity/Size/Angle | Nhấn *Before–After* → **06**; *Áp dụng* → **03** |
| **06** | **So sánh Trước / Sau** | Lê Hoàng Huy | 4 chỉ số dung lượng thực tế từ Sharp Backend, khung kéo trượt Before–After trực quan | Kéo thanh trượt 5%–95%, bấm *Kết xuất lại* |
| **07** | **Resize & Chuẩn hóa** | Cao Minh Tiến | 6 Profile Social (FB/IG/TikTok/YT/Web), nhập W×H tùy chỉnh, chọn Fit Mode & định dạng WebP/AVIF/JPG/PNG | Nhấn *Lưu Preset* → **08**; *Sang Batch* → **03** |
| **08** | **Thư viện Brand Presets** | Cao Minh Tiến | Form lưu nhanh cấu hình thành Preset DB, danh sách thẻ Preset (Nhân bản/Xóa/Áp dụng 1-click) | Nhấn *Áp dụng ngay* → **03** |
| **09** | **Xử lý PDF hàng loạt** | Nguyễn Minh Tiến | Dropzone PDF, cấu hình chữ chéo, phạm vi trang (`all`/`1-2`), bật chân trang thương hiệu + số trang, tải PDF/ZIP | Xử lý xong → Cập nhật bảng kết quả & đồng bộ **10** |
| **10** | **Lịch sử Job History** | Nguyễn Minh Tiến | Bộ lọc theo loại luồng (Tất cả / Ảnh / PDF / n8n), bảng nhật ký đầy đủ & hiệu suất nén | Lọc động theo nút tab, bấm *Làm mới* |
| **11** | **Automation & n8n Hub** | Đoàn Tuấn Minh | 2 thẻ kiến trúc Workflow n8n, form cấu hình URL/Secret Webhook, nút *Test Webhook*, bảng Webhook Logs | Bấm *Gửi Test Webhook* → Cập nhật dòng log mới ngay lập tức |
| **12** | **Cài đặt & API Key** | Đoàn Tuấn Minh | Quản lý tài khoản, xem/chép/đổi `x-api-key` cho n8n, lệnh cURL mẫu, xuất/nhập Presets `.json` | Bấm *Đổi khóa* / *Xuất JSON* → Cập nhật trạng thái |

---

## 3. Quy Trình 10 Phút Đưa Đủ 12 Màn Hình Lên Figma (Giống Code Thật 100%)

Để đảm bảo yêu cầu chấm *"UI giống với code thực tế"* và *"≥ 10 màn hình + Wireframe + High-fi + Prototype + Design System"*:

1. Tạo file Figma mới tên **`CMP186_Nhom7_MarkFlow_Studio`** với **4 Pages**:
   - `Page 1: Design System` (chứa Color Styles, Text Styles và 6 Component trên).
   - `Page 2: Wireframes (Low-Fidelity)` (dựng khung xám bố cục Sidebar + Header + Khối nội dung chính cho 6 luồng).
   - `Page 3: High-Fidelity UI (12 Screens)` (12 Frame Desktop `1440×900`).
   - `Page 4: Interactive Prototype` (nối mũi tên xanh Prototype giữa 12 màn hình đúng bảng ở Mục 2).
2. Cài plugin miễn phí **`html.to.design`** trong Figma (hoặc dùng tiện ích Chrome Extension `html.to.design`):
   - Mở đường link **Vercel Production** của nhóm (hoặc `http://localhost:3000`).
   - Lần lượt bấm từng màn hình từ `01` đến `12`, nhấn **Capture** để import trực tiếp thành các Layer Figma sắc nét, chỉnh sửa được 100% và khớp tuyệt đối với mã nguồn React!
3. Chia sẻ file chế độ **Anyone with the link can view**, sao chép Link dán vào mục **2.1** của Báo cáo cuối kỳ.
