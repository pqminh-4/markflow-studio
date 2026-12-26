#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sinh bộ tài liệu nộp cuối kỳ chuẩn HUTECH (CMP186 — Nhóm 7):
  1. docs/BaoCao_CuoiKy_CMP186_Nhom7.docx  (Báo cáo Word chuẩn học thuật có khung chờ ảnh + caption)
  2. docs/Slide_MoDau_Nhom7.pptx           (3 Slide mở đầu chuẩn quay Video Demo 10-15 phút)
"""

import argparse
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

from pptx import Presentation
from pptx.util import Inches as PInches, Pt as PPt
from pptx.dml.color import RGBColor as PRGB
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE


ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
SHOTS_DIR = DOCS_DIR / "screenshots"
ASSETS_DIR = DOCS_DIR / "assets"


def set_table_no_borders(table):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        "</w:tblBorders>"
    )
    tblPr.append(borders)


def set_cell_shading(cell, fill_hex: str):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for m, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        node = OxmlElement(f"w:{m}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def set_table_borders(table, color="CBD5E1", sz="4"):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:left w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:bottom w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:right w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:insideH w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:insideV w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f"</w:tblBorders>"
    )
    tblPr.append(borders)


def add_page_number(section):
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_left = p.add_run("MarkFlow Studio — Báo cáo Đồ án Cuối kỳ CMP186 (Nhóm 7 - HUTECH)   |   Trang ")
    run_left.font.name = "Times New Roman"
    run_left.font.size = Pt(9.5)
    run_left.font.color.rgb = RGBColor(100, 116, 139)

    fldSimple = OxmlElement("w:fldSimple")
    fldSimple.set(qn("w:instr"), "PAGE")
    p._p.append(fldSimple)


def add_heading_styled(doc: Document, text: str, level: int = 1):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14 if level == 1 else 10)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Times New Roman"
    run.bold = True
    if level == 1:
        run.font.size = Pt(15)
        run.font.color.rgb = RGBColor(30, 58, 138)
    elif level == 2:
        run.font.size = Pt(13)
        run.font.color.rgb = RGBColor(79, 70, 229)
    else:
        run.font.size = Pt(12)
        run.font.color.rgb = RGBColor(15, 23, 42)
    return p


def add_body(doc: Document, text: str, bold_prefix: str = "", italic: bool = False):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.25
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if bold_prefix:
        rb = p.add_run(bold_prefix)
        rb.font.name = "Times New Roman"
        rb.font.size = Pt(12)
        rb.bold = True
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(12)
    r.italic = italic
    return p


def add_bullet(doc: Document, bold_prefix: str, text: str):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.2
    if bold_prefix:
        rb = p.add_run(bold_prefix)
        rb.font.name = "Times New Roman"
        rb.font.size = Pt(11.5)
        rb.bold = True
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(11.5)
    return p


def add_code_block(doc: Document, title: str, code_text: str):
    tbl = doc.add_table(rows=2, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl, color="CBD5E1", sz="4")

    c0 = tbl.cell(0, 0)
    set_cell_shading(c0, "EEF2FF")
    set_cell_margins(c0, 60, 60, 120, 120)
    p0 = c0.paragraphs[0]
    r0 = p0.add_run(title)
    r0.font.name = "Consolas"
    r0.font.size = Pt(9.5)
    r0.bold = True
    r0.font.color.rgb = RGBColor(67, 56, 202)

    c1 = tbl.cell(1, 0)
    set_cell_shading(c1, "F8FAFC")
    set_cell_margins(c1, 80, 80, 120, 120)
    p1 = c1.paragraphs[0]
    p1.paragraph_format.line_spacing = 1.08
    r1 = p1.add_run(code_text.strip())
    r1.font.name = "Consolas"
    r1.font.size = Pt(8.5)
    r1.font.color.rgb = RGBColor(15, 23, 42)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(4)


def add_screenshot_placeholder(doc: Document, fig_code: str, caption: str, guide: str, image_file: str = ""):
    img_path = SHOTS_DIR / image_file if image_file else None
    if img_path and img_path.exists():
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        set_table_borders(tbl, color="CBD5E1", sz="4")
        cell = tbl.cell(0, 0)
        set_cell_margins(cell, 60, 60, 60, 60)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        run.add_picture(str(img_path), width=Inches(6.2))
    else:
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        set_table_borders(tbl, color="6366F1", sz="6")
        cell = tbl.cell(0, 0)
        set_cell_shading(cell, "F8FAFC")
        set_cell_margins(cell, 200, 200, 180, 180)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r1 = p.add_run(f"[ KHUNG CHÈN ẢNH MINH CHỨNG — {fig_code} ]\n")
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(11)
        r1.bold = True
        r1.font.color.rgb = RGBColor(79, 70, 229)

        r2 = p.add_run(guide)
        r2.font.name = "Times New Roman"
        r2.font.size = Pt(10)
        r2.italic = True
        r2.font.color.rgb = RGBColor(71, 85, 105)

    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_before = Pt(3)
    cap.paragraph_format.space_after = Pt(9)
    rc = cap.add_run(f"{fig_code}: {caption}")
    rc.font.name = "Times New Roman"
    rc.font.size = Pt(10.5)
    rc.italic = True
    rc.bold = True
    rc.font.color.rgb = RGBColor(30, 41, 59)


def add_styled_table(doc: Document, headers, rows, col_widths=None):
    tbl = doc.add_table(rows=1 + len(rows), cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl, color="CBD5E1", sz="4")

    hdr_cells = tbl.rows[0].cells
    for i, h in enumerate(headers):
        set_cell_shading(hdr_cells[i], "1E3A8A")
        set_cell_margins(hdr_cells[i], 80, 80, 90, 90)
        hdr_cells[i].vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(h)
        r.font.name = "Times New Roman"
        r.font.size = Pt(10.5)
        r.bold = True
        r.font.color.rgb = RGBColor(255, 255, 255)

    for r_idx, row in enumerate(rows):
        cells = tbl.rows[r_idx + 1].cells
        bg = "FFFFFF" if r_idx % 2 == 0 else "F8FAFC"
        for c_idx, val in enumerate(row):
            set_cell_shading(cells[c_idx], bg)
            set_cell_margins(cells[c_idx], 65, 65, 90, 90)
            cells[c_idx].vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            p = cells[c_idx].paragraphs[0]
            p.paragraph_format.line_spacing = 1.12
            r = p.add_run(str(val))
            r.font.name = "Times New Roman"
            r.font.size = Pt(10)

    if col_widths:
        for row in tbl.rows:
            for idx, w in enumerate(col_widths):
                row.cells[idx].width = Inches(w)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)


def build_word_report(github_url: str, vercel_url: str, dockerhub_url: str, figma_url: str, trello_url: str):
    doc = Document()

    # Chuẩn khổ giấy A4 & căn lề theo mẫu [1]-Trang-bia-bao-cao.docx của HUTECH
    for sec in doc.sections:
        sec.page_width = Inches(8.27)
        sec.page_height = Inches(11.69)
        sec.top_margin = Inches(0.79)
        sec.bottom_margin = Inches(0.79)
        sec.left_margin = Inches(1.18)
        sec.right_margin = Inches(0.79)
        sec.different_first_page_header_footer = True
        add_page_number(sec)

    # ==================== TRANG BÌA (CHUẨN MẪU [1]-Trang-bia-bao-cao.docx) ====================
    # Header 1x2 không viền: Logo HUTECH bên trái | Bộ GD&ĐT + Trường ĐH Công nghệ TP.HCM bên phải
    hdr_tbl = doc.add_table(rows=1, cols=2)
    hdr_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_no_borders(hdr_tbl)
    hdr_tbl.autofit = False

    c_logo = hdr_tbl.cell(0, 0)
    c_school = hdr_tbl.cell(0, 1)
    c_logo.width = Inches(1.95)
    c_school.width = Inches(4.35)
    c_logo.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    c_school.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

    logo_path = ASSETS_DIR / "hutech_logo.jpg"
    p_logo = c_logo.paragraphs[0]
    p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_logo.paragraph_format.space_before = Pt(0)
    p_logo.paragraph_format.space_after = Pt(0)
    if logo_path.exists():
        p_logo.add_run().add_picture(str(logo_path), width=Inches(1.85))

    p_b1 = c_school.paragraphs[0]
    p_b1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_b1.paragraph_format.space_before = Pt(2)
    p_b1.paragraph_format.space_after = Pt(4)
    r_b1 = p_b1.add_run("BỘ GIÁO DỤC VÀ ĐÀO TẠO")
    r_b1.font.name = "Times New Roman"
    r_b1.font.size = Pt(12.5)
    r_b1.font.color.rgb = RGBColor(0, 0, 0)

    p_b2 = c_school.add_paragraph()
    p_b2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_b2.paragraph_format.space_before = Pt(0)
    p_b2.paragraph_format.space_after = Pt(0)
    r_b2 = p_b2.add_run("TRƯỜNG ĐẠI HỌC CÔNG NGHỆ TP. HCM")
    r_b2.font.name = "Times New Roman"
    r_b2.font.size = Pt(12.5)
    r_b2.bold = True
    r_b2.font.color.rgb = RGBColor(0, 0, 0)

    def cover_center(text, size, bold=False, italic=False, sp_before=0, sp_after=0):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(sp_before)
        p.paragraph_format.space_after = Pt(sp_after)
        p.paragraph_format.line_spacing = 1.2
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(size)
        r.bold = bold
        r.italic = italic
        r.font.color.rgb = RGBColor(0, 0, 0)
        return p

    # BÁO CÁO ĐỒ ÁN
    cover_center("BÁO CÁO ĐỒ ÁN", 16, bold=True, sp_before=44, sp_after=22)

    # TÊN ĐỀ TÀI
    cover_center(
        "HỆ THỐNG TỰ ĐỘNG ĐÓNG DẤU BẢN QUYỀN (WATERMARK),\n"
        "ĐỔI KÍCH THƯỚC VÀ CHUẨN HÓA TÀI NGUYÊN HÌNH ẢNH – TÀI LIỆU\n"
        "TRUYỀN THÔNG HÀNG LOẠT (MARKFLOW STUDIO)",
        14.5,
        bold=True,
        sp_before=4,
        sp_after=6,
    )
    cover_center(
        "(Auto-Watermark & Media Batch Processor)",
        13,
        bold=False,
        italic=True,
        sp_before=0,
        sp_after=30,
    )

    # Ngành & Tên học phần (hanging indent thẳng cột y hệt mẫu HUTECH)
    def cover_meta_row(label: str, value: str, sp_after: int = 8):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.left_indent = Inches(1.85)
        p.paragraph_format.first_line_indent = Inches(-1.40)
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(sp_after)
        p.paragraph_format.line_spacing = 1.18
        p.paragraph_format.tab_stops.add_tab_stop(Inches(1.85), WD_TAB_ALIGNMENT.LEFT)
        r1 = p.add_run(f"{label}\t")
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(13)
        r1.font.color.rgb = RGBColor(0, 0, 0)
        r2 = p.add_run(value)
        r2.font.name = "Times New Roman"
        r2.font.size = Pt(13)
        r2.bold = True
        r2.font.color.rgb = RGBColor(0, 0, 0)

    cover_meta_row("Ngành:", "CÔNG NGHỆ THÔNG TIN", sp_after=8)
    cover_meta_row("Tên học phần:", "CÔNG CỤ VÀ MÔI TRƯỜNG PHÁT TRIỂN PHẦN MỀM (CMP186)", sp_after=30)

    # Giảng viên hướng dẫn & Sinh viên thực hiện (khớp bố cục khối dưới bên phải mẫu HUTECH)
    def cover_info_line(left_text: str, right_text: str, bold_right: bool = False, sp_after: int = 6):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.left_indent = Inches(1.15)
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(sp_after)
        p.paragraph_format.tab_stops.add_tab_stop(Inches(3.15), WD_TAB_ALIGNMENT.LEFT)
        r1 = p.add_run(f"{left_text}\t")
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(13)
        r1.font.color.rgb = RGBColor(0, 0, 0)
        r2 = p.add_run(right_text)
        r2.font.name = "Times New Roman"
        r2.font.size = Pt(13)
        r2.bold = bold_right
        r2.font.color.rgb = RGBColor(0, 0, 0)

    cover_info_line("Giảng viên hướng dẫn", ": ThS. Bùi Phú Khuyên", bold_right=True, sp_after=6)
    cover_info_line("Sinh viên thực hiện", ": Nhóm 7 (06 sinh viên)", bold_right=True, sp_after=6)

    # Danh sách 6 thành viên theo đúng định dạng MSSV — Họ tên của mẫu
    members_cover = [
        ("2410060273", "Lê Minh Đạt (Nhóm trưởng)"),
        ("2410060238", "Phan Quốc Minh"),
        ("2410060274", "Lê Hoàng Huy"),
        ("2410060294", "Cao Minh Tiến"),
        ("2410060220", "Nguyễn Minh Tiến"),
        ("2410060257", "Đoàn Tuấn Minh"),
    ]
    p_hdr_sv = doc.add_paragraph()
    p_hdr_sv.paragraph_format.left_indent = Inches(1.15)
    p_hdr_sv.paragraph_format.space_before = Pt(0)
    p_hdr_sv.paragraph_format.space_after = Pt(3)
    p_hdr_sv.paragraph_format.tab_stops.add_tab_stop(Inches(2.85), WD_TAB_ALIGNMENT.LEFT)
    rh1 = p_hdr_sv.add_run("MSSV:\tHọ tên:")
    rh1.font.name = "Times New Roman"
    rh1.font.size = Pt(12.5)
    rh1.bold = True
    rh1.font.color.rgb = RGBColor(0, 0, 0)

    for mssv, fname in members_cover:
        p_sv = doc.add_paragraph()
        p_sv.paragraph_format.left_indent = Inches(1.15)
        p_sv.paragraph_format.space_before = Pt(0)
        p_sv.paragraph_format.space_after = Pt(3)
        p_sv.paragraph_format.tab_stops.add_tab_stop(Inches(2.85), WD_TAB_ALIGNMENT.LEFT)
        rs = p_sv.add_run(f"{mssv}\t{fname}")
        rs.font.name = "Times New Roman"
        rs.font.size = Pt(12.5)
        rs.font.color.rgb = RGBColor(0, 0, 0)

    # Dòng chân trang bìa (nằm gọn cuối Trang 1)
    cover_center("TP. Hồ Chí Minh, 2026", 13.5, bold=False, sp_before=36, sp_after=0)

    doc.add_page_break()

    # ==================== MỤC LỤC & TỔNG HỢP LINK ====================
    add_heading_styled(doc, "MỤC LỤC & DANH MỤC LIÊN KẾT DỰ ÁN", 1)
    add_styled_table(
        doc,
        ["Mục", "Nội dung báo cáo theo Đề cương CMP186", "Trọng số"],
        [
            ["I", "GIỚI THIỆU ĐỀ TÀI / CƠ SỞ LÝ THUYẾT (1.1 Tên đề tài, 1.2 Mô tả hệ thống, 1.3 Công nghệ)", "Nền tảng (3–5 trang)"],
            ["2.1", "Thiết kế UX/UI với Figma (Design System, Wireframe, 12 Màn hình, Prototype)", "0,5 điểm"],
            ["2.2", "Phát triển hệ thống với AI Agent — Antigravity (Plan, Preview, MCP, Debug)", "1,0 điểm"],
            ["2.3", "Quản lý mã nguồn với Sourcetree & GitHub (Gitflow, Rebase, Cherry-pick, Submodule)", "1,0 điểm"],
            ["2.4", "Quản lý dự án với Trello (4 cột, 4 Sprint tuần, 24 thẻ phân công)", "1,0 điểm"],
            ["2.5", "Container hóa với Docker & Docker Hub (Multi-stage, Compose 4 services, Tags)", "1,0 điểm"],
            ["2.6", "Tích hợp & Triển khai liên tục CI/CD với GitHub Actions", "0,5 điểm"],
            ["2.7", "Triển khai Cloud Vercel & Tool mở rộng (Automation n8n + Security Trivy)", "1,0 điểm"],
            ["III", "KẾT LUẬN (3.1 Kết quả đạt được, 3.2 Hạn chế, 3.3 Hướng phát triển)", "Tổng kết"],
        ],
        [0.6, 4.6, 1.4],
    )

    add_heading_styled(doc, "Bảng tổng hợp Liên kết bắt buộc (Links) của Nhóm 7", 2)
    add_styled_table(
        doc,
        ["Công cụ", "Liên kết dự án (URL)", "Ghi chú trạng thái"],
        [
            ["GitHub Repository", github_url, "Public — Đủ nhánh main, develop, 6 feature/*, Submodule shared-brand-kit, PR #1, tag v1.0.0"],
            ["Cloud Deploy (Vercel)", vercel_url, "Live Production — SPA + Express Serverless API (/api/*) HTTP 200 OK"],
            ["GitHub Actions CI/CD", f"{github_url}/actions", "Pipeline 4 Job (Build/Vitest, Trivy v0.36.0, Docker Buildx, Vercel) — đủ Failed & Passed"],
            ["Docker Hub Registry", dockerhub_url, "Public Tags đã push thật: v1.0.0, latest, prod (markflow-frontend 20MB & markflow-backend)"],
            ["Figma UX/UI (12 Screens)", figma_url, "Live Figma File — Design System Tokens, Wireframe Flow & 12 High-Fidelity Screens"],
            ["Trello Board (4 Sprints)", trello_url, "Public Board nền sáng — 4 cột Kanban, 18+ thẻ, 6 nhãn màu, Checklist & Deadline"],
        ],
        [1.6, 2.9, 2.1],
    )

    doc.add_page_break()

    # ==================== CHƯƠNG I ====================
    add_heading_styled(doc, "I. GIỚI THIỆU ĐỀ TÀI / CƠ SỞ LÝ THUYẾT", 1)

    add_heading_styled(doc, "1.1. Tên đề tài và Tổng quan lĩnh vực", 2)
    add_body(
        doc,
        "Hệ thống tự động đóng dấu bản quyền (Watermark), đổi kích thước và chuẩn hóa tài nguyên hình ảnh – tài liệu truyền thông hàng loạt (Auto-Watermark & Media Batch Processor — MarkFlow Studio).",
        bold_prefix="Tên hệ thống: ",
    )
    add_body(
        doc,
        "Trong bối cảnh truyền thông số (Digital Media), tiếp thị đa kênh (Omnichannel Marketing) và chuyển đổi số giáo dục hiện nay, các khoa/phòng ban tại trường đại học, đội ngũ thiết kế, đơn vị thương mại điện tử và cơ quan báo chí phải xuất bản hàng trăm hình ảnh sự kiện, banner website và tài liệu PDF (brochure, đề cương, ấn phẩm tuyển sinh) mỗi tuần. Quy trình thủ công truyền thống sử dụng phần mềm chỉnh sửa ảnh đơn lẻ (Photoshop, Canva) tồn tại bốn điểm nghẽn nghiêm trọng:",
    )
    add_bullet(doc, "Lãng phí thời gian lặp lại: ", "Nhân sự phải mở từng ảnh để chèn logo, chỉnh độ mờ, cắt lại kích thước riêng cho Facebook (1200×630), Instagram (1080×1080), TikTok/Reels (1080×1920) hay YouTube (1280×720) rồi lưu tay từng tệp.")
    add_bullet(doc, "Thiếu nhất quán nhận diện thương hiệu: ", "Mỗi thành viên đặt vị trí logo, kích thước chữ, độ mờ và cách đặt tên file khác nhau, gây khó khăn cho lưu trữ và kiểm duyệt.")
    add_bullet(doc, "Rủi ro vi phạm bản quyền & tải trang chậm: ", "Ảnh gốc dung lượng lớn (3–8 MB dạng PNG/JPG thô) khi đăng tải trực tiếp làm giảm điểm Core Web Vitals, đồng thời dễ bị sao chép khi thiếu lớp dấu bản quyền dạng lặp chéo (Tiled Watermark).")
    add_bullet(doc, "Thiếu tự động hóa hậu kỳ: ", "Sau khi xử lý xong tài nguyên, người phụ trách vẫn phải gửi thông báo thủ công cho nhóm qua chat, nhập tay báo cáo tiến độ vào bảng tính hoặc lặp lại quy trình mỗi khi có ảnh mới từ kho lưu trữ.")
    add_body(
        doc,
        "Xuất phát từ bài toán thực tiễn trên, Nhóm 7 lựa chọn xây dựng hệ thống MarkFlow Studio thuộc lĩnh vực Công nghệ Truyền thông & Tự động hóa Quy trình (MarTech / Media Automation), đồng thời ứng dụng trọn vẹn chuỗi 8 công cụ phát triển phần mềm hiện đại của học phần CMP186 từ thiết kế UX/UI, lập trình cùng AI Agent, quản trị mã nguồn, quản lý dự án, container hóa, CI/CD, triển khai đám mây cho đến tự động hóa luồng công việc và quét bảo mật.",
    )

    add_heading_styled(doc, "1.2. Mô tả hệ thống", 2)
    add_body(doc, "Xây dựng một nền tảng web tập trung, hoạt động mượt mà cả trên hạ tầng Docker cục bộ lẫn Cloud Serverless (Vercel), cho phép xử lý hàng loạt ảnh và tài liệu PDF trong một thao tác duy nhất, đảm bảo đồng bộ bộ nhận diện thương hiệu và giảm tối thiểu 60–75% dung lượng tệp đầu ra.", bold_prefix="Mục tiêu chính: ")

    add_body(doc, "Hệ thống gồm 06 cụm chức năng chính (tương ứng 12 màn hình giao diện phân công đều cho 06 thành viên):", bold_prefix="Các chức năng chính:")
    add_bullet(doc, "Cụm 1 — Giới thiệu, Xác thực JWT & Bảng điều khiển Tổng quan (Màn hình 01–02): ", "Quản lý tài khoản thành viên bằng JSON Web Token, hiển thị chỉ số KPI thời gian thực (tổng tệp chuẩn hóa, tổng MB tiết kiệm, phân bổ luồng Image/PDF/n8n và lịch sử phiên gần nhất).")
    add_bullet(doc, "Cụm 2 — Studio Tải lên Hàng loạt, Quy tắc Đổi tên & Xuất gói ZIP (Màn hình 03–04): ", "Kéo-thả tới 25 ảnh/lô, tích hợp sẵn nút nạp bộ 3 ảnh mẫu HUTECH để thử nghiệm tức thời, cấu hình mẫu đổi tên chuẩn hóa ({prefix}_{preset}_{index}_{date}), xem bảng so sánh dung lượng Trước/Sau từng ảnh và tải về 1 tệp .zip duy nhất bằng Archiver.")
    add_bullet(doc, "Cụm 3 — Trình Thiết kế Watermark & Đối chiếu Trước/Sau (Màn hình 05–06): ", "Xem trước trực tiếp trên HTML5 Canvas với 3 chế độ (Chữ đơn UTF-8 có đổ bóng, Lặp chéo Tiled chống cắt xén, Logo PNG trong suốt), lưới neo 9 vị trí, thanh trượt Opacity/FontSize/Rotation/Color; kết xuất thực tế qua Sharp Backend trên thanh kéo trượt Before–After Slider.")
    add_bullet(doc, "Cụm 4 — Đổi kích thước Truyền thông & Thư viện Brand Presets (Màn hình 07–08): ", "Chọn nhanh 6 khung kích thước Social/Web phổ biến, tùy chỉnh W×H và thuật toán co giãn (cover/contain/inside/fill), chuyển đổi định dạng WebP/AVIF/JPEG/PNG và lưu/nhân bản/xóa/áp dụng 1-click Brand Presets vào PostgreSQL.")
    add_bullet(doc, "Cụm 5 — Xử lý Tài liệu Truyền thông PDF Hàng loạt & Lịch sử Job (Màn hình 09–10): ", "Sử dụng pdf-lib đóng dấu bản quyền xoay chéo trên phạm vi trang tùy chọn (all, first, 1-2), tự động chèn chân trang thương hiệu kèm số trang (Page X / Y) và bộ lọc lịch sử Job theo kênh xử lý.")
    add_bullet(doc, "Cụm 6 — Trung tâm Automation n8n, Webhook Logs & API Token (Màn hình 11–12): ", "Cấu hình URL & Secret bắn Webhook tự động khi hoàn tất lô xử lý, gửi thử Test Webhook và theo dõi bảng HTTP logs ngay trên web; quản lý/xoay vòng x-api-key cho luồng n8n Auto-Ingest và xuất/nhập bộ Preset dạng JSON.")

    add_heading_styled(doc, "1.3. Công nghệ và Công cụ sử dụng", 2)
    add_styled_table(
        doc,
        ["Tầng hệ thống", "Công nghệ / Thư viện cụ thể", "Lý do lựa chọn & vai trò kỹ thuật"],
        [
            ["Frontend (FE)", "React 18, TypeScript 5.7, Vite 6, Tailwind CSS 3.4, Lucide Icons, HTML5 Canvas, Vitest + Testing Library", "Tốc độ build cực nhanh (~5 giây), đồng bộ TypeScript chặt chẽ, giao diện Light Mode sắc nét chuẩn 12 màn hình Figma."],
            ["Backend (BE)", "Node.js 20, Express 4.21, Sharp 0.33 (libvips), pdf-lib 1.17, Archiver 7, Multer (MemoryStorage), Zod, JWT, Helmet, Vitest + Supertest", "Sharp xử lý ảnh hàng loạt nhanh gấp 4–5 lần ImageMagick; pdf-lib & Archiver xử lý hoàn toàn trong RAM nên chạy đồng nhất cả Docker và Vercel Serverless."],
            ["Database (DB)", "PostgreSQL 16 (Docker Alpine / Neon Cloud) + Prisma ORM 5.22 + Storage Adapter", "Lưu 6 thực thể quan hệ (User, WatermarkPreset, BatchJob, MediaItem, WebhookConfig, WebhookLog); có cơ chế fallback thông minh khi demo không cần DB cục bộ."],
            ["8 Công cụ CMP186", "Figma • Antigravity • Sourcetree/GitHub • Trello • Docker/Docker Hub • GitHub Actions • Vercel • n8n + Trivy", "Phủ kín toàn bộ vòng đời SDLC từ lập kế hoạch, thiết kế, sinh code, kiểm thử, đóng gói, bảo mật đến vận hành tự động trên Cloud."],
        ],
        [1.3, 2.5, 2.8],
    )

    doc.add_page_break()

    # ==================== CHƯƠNG II ====================
    add_heading_styled(doc, "II. THỰC NGHIỆM / KẾT QUẢ", 1)

    # --- 2.1 FIGMA ---
    add_heading_styled(doc, "2.1. Thiết kế UX/UI với Figma (0,5 điểm)", 2)
    add_body(doc, f"Figma (bản Web/Desktop + MCP) — Link dự án: {figma_url}", bold_prefix="Tên công cụ & Liên kết bắt buộc: ")
    add_body(
        doc,
        "Nhằm đảm bảo giao diện thiết kế khớp 100% với mã nguồn thực tế và rõ nét khi xuất báo cáo, nhóm thiết kế theo phong cách SaaS chuyên nghiệp nền sáng (Light Mode) với hệ thống Design System thống nhất:",
    )
    add_bullet(doc, "Bảng màu (Color Tokens): ", "Màu thương hiệu chính Indigo-600 (#4F46E5), nền bề mặt trắng tinh (#FFFFFF), nền khung làm việc Slate-50 (#F8FAFC), đường viền mảnh Slate-200 (#E2E8F0), màu báo tiết kiệm/thành công Emerald-600 (#059669), cảnh báo Amber-500 (#F59E0B) và nguy hiểm Rose-600 (#E11D48).")
    add_bullet(doc, "Hệ thống kiểu chữ (Typography): ", "Inter (400/500/600/700/800) cho toàn bộ giao diện tiếng Việt rõ dấu; JetBrains Mono cho thông số kích thước (1200×630), mã Job, API Token và mẫu đổi tên chuẩn hóa.")
    add_bullet(doc, "Thư viện Component & Variants: ", "Gồm App Shell Layout (Sidebar trái 288px + Topbar 64px), KPI Stat Card, Dropzone 2px dashed, 9-Grid Watermark Anchor, Range Slider, Status Pill và Data Table.")
    add_bullet(doc, "Wireframe & Prototype Flow: ", "Thiết kế bố cục Low-Fidelity trước khi lên High-Fidelity 12 màn hình Desktop (1440×900), nối đầy đủ luồng chuyển cảnh tương tác: Landing (01) → Batch Upload (03) ↔ Watermark Designer (05) / Resize (07) / Presets (08) → Xuất ZIP (04) → Before–After (06), cùng nhánh độc lập PDF (09) → Job History (10) và n8n Hub (11) → Settings (12).")

    add_screenshot_placeholder(doc, "Hình 2.1.1", "Design System (Color Palette, Typography Inter/JetBrains Mono & Component Library) trên Figma", "Chụp Page 'Design System' trong file Figma.", "fig_2_1_1_design_system.png")
    add_screenshot_placeholder(doc, "Hình 2.1.2", "Sơ đồ Wireframe & Prototype Flow kết nối 12 màn hình trên Figma", "Chụp chế độ Prototype nối giữa 12 Frame màn hình.", "fig_2_1_2_wireframe_flow.png")

    figma_screens = [
        ("01", "Landing Page — Trang giới thiệu hệ thống & 8 công cụ", "Lê Minh Đạt"),
        ("02", "Auth (Login/Register JWT) & Dashboard Tổng quan KPI", "Lê Minh Đạt"),
        ("03", "Batch Studio Upload — Kéo thả ảnh & Quy tắc đổi tên chuẩn hóa", "Phan Quốc Minh"),
        ("04", "Tiến độ xử lý & Bảng kết quả xuất gói ZIP", "Phan Quốc Minh"),
        ("05", "Trình thiết kế Watermark Chữ/Logo/Tiled với Live Canvas Preview", "Lê Hoàng Huy"),
        ("06", "Trình so sánh Trước / Sau (Before–After Slider kết nối Sharp Backend)", "Lê Hoàng Huy"),
        ("07", "Cấu hình Đổi kích thước Social/Web & Chuẩn hóa WebP/AVIF", "Cao Minh Tiến"),
        ("08", "Thư viện Brand Presets (Lưu, Nhân bản, Xóa & Áp dụng 1-click)", "Cao Minh Tiến"),
        ("09", "Xử lý Đóng dấu & Chân trang Tài liệu truyền thông PDF hàng loạt", "Nguyễn Minh Tiến"),
        ("10", "Lịch sử & Thống kê Job History theo loại luồng xử lý", "Nguyễn Minh Tiến"),
        ("11", "Trung tâm Automation & Webhook n8n (Cấu hình, Test & Webhook Logs)", "Đoàn Tuấn Minh"),
        ("12", "Cài đặt tài khoản, API Key cho n8n Auto-Ingest & Xuất/Nhập Presets JSON", "Đoàn Tuấn Minh"),
    ]
    for code, title, owner in figma_screens:
        fig_num = int(code) + 2
        add_screenshot_placeholder(
            doc,
            f"Hình 2.1.{fig_num}",
            f"Màn hình {code}/12 — {title} (Thiết kế: {owner})",
            f"Chụp Frame High-Fidelity Màn hình {code} từ Figma.",
            f"fig_2_1_{fig_num}_screen{code}.png",
        )

    # --- 2.2 AI AGENT ---
    add_heading_styled(doc, "2.2. Phát triển hệ thống với AI Agent — Antigravity (1 điểm)", 2)
    add_body(doc, "Google Antigravity IDE & Antigravity App (hỗ trợ chế độ /plan, /grill-me, Artifact Preview, Sidebar Agent, Terminal Runner và MCP Servers: Figma, Vercel, Docker).", bold_prefix="Tên công cụ IDE sử dụng: ")
    add_body(doc, "Gemini Neon (Extra High) cho lập kế hoạch kiến trúc & xử lý Batch/ZIP phức tạp; Gemini Hydrogen (Medium/High) cho phân tích Prisma Schema, Zod Presets, Sharp Vitest & pdf-lib; Gemini Helium (Medium/High) cho cấu hình n8n Automation & các tác vụ kiểm thử nhanh.", bold_prefix="Model AI áp dụng: ")
    add_body(doc, "Modular Monolith kết hợp Serverless Adapter & Event-driven Webhook. Toàn bộ lõi xử lý nghiệp vụ nằm tập trung trong thư mục backend/src/services/, được nạp bởi 2 điểm khởi chạy: backend/src/server.ts (chạy container Docker / Local) và api/index.ts (chạy Vercel Serverless Function).", bold_prefix="Kiến trúc hệ thống: ")

    add_code_block(
        doc,
        "Cấu trúc thư mục dự án (Folder Structure — markflow-studio/)",
        """markflow-studio/
├── api/index.ts                  # Entrypoint Vercel Serverless bọc Express app
├── backend/
│   ├── prisma/schema.prisma      # 6 models PostgreSQL (User, Preset, BatchJob, MediaItem, Webhook...)
│   ├── src/
│   │   ├── config/               # env.ts, store.ts (Prisma + In-Memory Fallback Adapter)
│   │   ├── middleware/auth.ts    # JWT Bearer & API Key (x-api-key cho n8n)
│   │   ├── services/             # imageProcessor.ts (Sharp), pdfProcessor.ts (pdf-lib),
│   │   │                         # namingService.ts, batchZipService.ts, n8nWebhookService.ts
│   │   ├── routes/               # 8 REST routers: health, auth, presets, batch, pdf, jobs, webhooks, n8n
│   │   └── __tests__/            # processor.test.ts (8 Vitest + Supertest integration tests)
│   └── Dockerfile                # Multi-stage Node 20 Slim + Prisma + non-root USER
├── frontend/
│   ├── src/pages/                # 12 màn hình khớp 1-1 Figma (LandingPage -> SettingsPage)
│   ├── src/components/Layout.tsx # App Shell Light Mode đồng bộ Design System
│   ├── src/services/api.ts       # Typed Fetch client
│   ├── src/__tests__/App.test.tsx# 3 Vitest + React Testing Library tests
│   ├── nginx.conf                # Reverse Proxy /api -> backend:4000 & SPA fallback
│   └── Dockerfile                # Multi-stage Node 20 Alpine -> Nginx 1.27 Alpine
├── n8n/workflows/                # 2 file workflow JSON (Notify & Auto-Ingest)
├── .github/workflows/ci-cd.yml   # Pipeline 4 job CI/CD + Trivy Security Scan
├── docker-compose.yml            # 4 containers: postgres, backend, frontend, n8n
├── vercel.json                   # Cấu hình deploy All-in-Vercel
└── docs/ & scripts/              # Báo cáo .md/.docx, Slide .pptx, Script Git & Docker""",
    )

    add_body(doc, "Nhóm áp dụng quy trình 4 tác vụ bắt buộc khi phát triển cùng Antigravity:", bold_prefix="Quy trình & Tác vụ thực hiện với AI Agent:")
    add_bullet(doc, "1. Phỏng vấn yêu cầu & Lập kế hoạch (/grill-me + /plan): ", "Chốt kiến trúc, 12 màn hình, ma trận 8 công cụ vào tài liệu Artifact implementation_plan.md để cả nhóm duyệt trước khi viết dòng code đầu tiên.")
    add_bullet(doc, "2. Sinh mã nguồn đồng bộ Figma & Preview Diff: ", "Chuyển trực tiếp Design Tokens từ mục 2.1 sang tailwind.config.js và 12 file React Page, duyệt kỹ từng diff trước khi áp dụng.")
    add_bullet(doc, "3. Tích hợp năng lực IDE (MCP, Skills & Terminal tự động): ", "Tham chiếu tài liệu kỹ năng vercel-functions (phát hiện giới hạn read-only filesystem trên Serverless để chuyển sang multer.memoryStorage() và trả ZIP buffer không ghi đĩa) và chạy lệnh kiểm chứng môi trường trực tiếp.")
    add_bullet(doc, "4. Test & Debug tự động: ", "AI Agent tự phát hiện và sửa 3 lỗi thực tế trong quá trình kiểm thử: thiếu vite-env.d.ts cho ImportMeta.env, lỗi chọn phần tử trùng lặp trong React Testing Library, và lỗi cú pháp secrets trong job-level if của GitHub Actions — đạt kết quả cuối cùng 8/8 Backend tests & 3/3 Frontend tests PASS 100%.")

    ai_screens = [
        ("2.2.1", "Lê Minh Đạt", "Antigravity IDE nền trắng (Gemini Hydrogen Medium) phân tích schema.prisma, kiến trúc 6 bảng & xác thực JWT (Màn hình 01–02)", "fig_2_2_1_agy_dat.jpg"),
        ("2.2.2", "Phan Quốc Minh", "Antigravity IDE nền trắng (Gemini Neon Extra High) phân tích batch.ts, Naming Engine & đóng gói Archiver ZIP trong RAM (Màn hình 03–04)", "fig_2_2_2_agy_quocminh.jpg"),
        ("2.2.3", "Lê Hoàng Huy", "Antigravity IDE nền trắng (Gemini Hydrogen High) phân tích imageProcessor.ts & chạy kiểm thử Vitest PASS 8/8 test cases (Màn hình 05–06)", "fig_2_2_3_agy_huy.jpg"),
        ("2.2.4", "Cao Minh Tiến", "Antigravity IDE nền trắng (Gemini Hydrogen High) kiểm duyệt presets.ts, Zod validation & lưu trữ PostgreSQL/Prisma (Màn hình 07–08)", "fig_2_2_4_agy_caominhtien.jpg"),
        ("2.2.5", "Nguyễn Minh Tiến", "Antigravity IDE nền trắng (Gemini Hydrogen High) giải thích pdfProcessor.ts, xử lý tiếng Việt WinAnsi & chân trang PDF (Màn hình 09–10)", "fig_2_2_5_agy_nguyenminhtien.jpg"),
        ("2.2.6", "Đoàn Tuấn Minh", "Antigravity IDE nền trắng (Gemini Helium Medium) kiểm duyệt 01-job-completed-notify-log.json, x-api-key & 2 luồng n8n (Màn hình 11–12)", "fig_2_2_6_agy_tuanminh.jpg"),
    ]
    for code, owner, desc, img in ai_screens:
        add_screenshot_placeholder(doc, f"Hình {code}", f"{desc} ({owner})", f"Chụp màn hình Antigravity IDE (Light Theme / nền trắng) của thành viên {owner}.", img)

    # --- 2.3 GIT / SOURCETREE ---
    add_heading_styled(doc, "2.3. Quản lý mã nguồn với Sourcetree & GitHub (1 điểm)", 2)
    add_body(doc, f"Sourcetree v3.4.33 + GitHub — Link Repository: {github_url}", bold_prefix="Tên công cụ & Liên kết bắt buộc: ")
    add_body(doc, "Nhóm áp dụng mô hình Gitflow rút gọn kết hợp quy ước Conventional Commits (feat, fix, ci, chore, release) giúp lịch sử commit minh bạch và kích hoạt CI/CD chính xác:", bold_prefix="Chiến lược phân nhánh (Branching Strategy):")
    add_bullet(doc, "Nhánh main: ", "Nhánh phát hành ổn định (Production), chỉ nhận Merge từ develop khi đã vượt qua toàn bộ kiểm thử CI/CD và được gắn thẻ phiên bản (Release Tag v1.0.0).")
    add_bullet(doc, "Nhánh develop: ", "Nhánh tích hợp chung cho cả 6 thành viên, nơi hợp nhất các Pull Request từ các nhánh tính năng sau khi Code Review.")
    add_bullet(doc, "Các nhánh feature/* & hotfix/*: ", "Mỗi thành viên phát triển độc lập trên nhánh riêng, không đẩy code trực tiếp lên main/develop.")

    add_styled_table(
        doc,
        ["Thành viên", "Nhánh Git phụ trách", "Chức năng chính", "Kỹ thuật Git áp dụng & chụp Sourcetree"],
        [
            ["Lê Minh Đạt", "main, develop, feature/auth-dashboard", "Core, Auth JWT, Dashboard, DevOps", "Merge PR (--no-ff), quản trị đồ thị nhánh, tạo Release Tag v1.0.0"],
            ["Phan Quốc Minh", "feature/batch-upload-zip", "Batch Upload, Naming & Archiver ZIP", "Conventional Commits, Commit History, Push & Pull Request"],
            ["Lê Hoàng Huy", "feature/watermark-designer", "Sharp Watermark & Before–After", "Git Rebase lên develop giữ lịch sử tuyến tính trước khi Merge"],
            ["Cao Minh Tiến", "feature/resize-presets", "Resize Social & CRUD Presets", "Git Cherry-pick bản vá hotfix/preset-validation vào nhánh tính năng"],
            ["Nguyễn Minh Tiến", "feature/pdf-watermark-history", "PDF Watermark & Job History", "Git Submodule (tích hợp kho tài nguyên chuẩn hóa) & quản lý lịch sử"],
            ["Đoàn Tuấn Minh", "feature/n8n-webhook-settings", "n8n Webhook Hub & API Key", "Git Stash, tạo Pull Request & thực hiện Code Review trên GitHub"],
        ],
        [1.2, 1.7, 1.7, 2.0],
    )

    git_screens = [
        ("2.3.1", "Lê Minh Đạt", "Đồ thị nhánh tổng thể (main, develop, 6 nhánh feature/*, tag v1.0.0) & Diff Trivy trên Sourcetree v3.4.33", "fig_2_3_1_sourcetree_overview.png"),
        ("2.3.2", "Phan Quốc Minh", "Lịch sử Commit chuẩn Conventional Commits (feat(batch)) & khung Diff batch.ts trên Sourcetree", "fig_2_3_2_sourcetree_batch.jpg"),
        ("2.3.3", "Lê Hoàng Huy", "Minh họa thao tác Git Rebase nhánh feature/watermark-designer & Diff imageProcessor.ts trên Sourcetree", "fig_2_3_3_sourcetree_rebase.jpg"),
        ("2.3.4", "Cao Minh Tiến", "Minh họa thao tác Git Cherry-pick từ hotfix/preset-validation sang feature/resize-presets trên Sourcetree", "fig_2_3_4_sourcetree_cherrypick.jpg"),
        ("2.3.5", "Nguyễn Minh Tiến", "Tích hợp & quản lý Git Submodule shared-brand-kit (.gitmodules) trên Sourcetree", "fig_2_3_5_sourcetree_submodule.jpg"),
        ("2.3.6", "Đoàn Tuấn Minh", "Quy trình Pull Request #1 (Submodule + Dockerignore) đạt All checks have passed trên GitHub", "fig_2_3_6_github_pr1.png"),
    ]
    for code, owner, desc, img in git_screens:
        add_screenshot_placeholder(doc, f"Hình {code}", f"{desc} ({owner})", f"Mở kho markflow-studio trên Sourcetree v3.4.33 và chụp góc nhìn riêng của {owner}.", img)

    # --- 2.4 TRELLO ---
    add_heading_styled(doc, "2.4. Quản lý dự án với Trello (1 điểm)", 2)
    add_body(doc, f"Trello (Public Board — Light Theme) — Link dự án: {trello_url}", bold_prefix="Tên công cụ & Liên kết bắt buộc: ")
    add_body(
        doc,
        "Nhóm tổ chức không gian làm việc Kanban trên Trello gồm 4 danh sách chuẩn (Backlog, To-do, In Progress/Doing, Done), phân chia 24 thẻ công việc xuyên suốt 4 Sprint tuần (01/12/2026 – 28/12/2026), gắn 6 nhãn màu theo mảng kỹ thuật (UX/UI Figma, Frontend, Backend/DB, DevOps/CI-CD, Cloud & n8n, Docs & QA) và gán rõ thành viên cùng Checklist + Deadline cho từng thẻ.",
    )
    add_styled_table(
        doc,
        ["Sprint / Tuần", "Thời gian", "Trọng tâm công việc & Số thẻ", "Trạng thái"],
        [
            ["Sprint 1 (Tuần 1)", "01/12 – 07/12/2026", "Phân tích đề tài, khởi tạo Repo/Prisma, thiết kế Figma Design System & 12 màn hình (6 thẻ)", "Done (6/6)"],
            ["Sprint 2 (Tuần 2)", "08/12 – 14/12/2026", "Xây dựng trọn bộ 6 cụm tính năng Fullstack FE + BE + DB cùng Antigravity (6 thẻ)", "Done (6/6)"],
            ["Sprint 3 (Tuần 3)", "15/12 – 21/12/2026", "Dockerize 4 container, GitHub Actions CI/CD, Vercel Cloud, 2 luồng n8n & Git nâng cao (5 thẻ)", "Done (5/5)"],
            ["Sprint 4 (Tuần 4)", "22/12 – 28/12/2026", "Kiểm thử hồi quy, hoàn thiện Báo cáo .docx, quay Video Demo 10–15p & Backlog Phase 2 (7 thẻ)", "In Progress"],
        ],
        [1.2, 1.3, 3.1, 1.0],
    )

    trello_screens = [
        ("2.4.1", "Toàn cảnh Trello Board nền sáng Public đủ 4 cột Backlog – To-do – In Progress/Doing – Done", "fig_2_4_1_trello_board.png"),
        ("2.4.2", "Chi tiết thẻ công việc [S4-02] có Mô tả, Nhãn màu, Deadline (Dec 30) & Checklist tiến độ (3/4 — 75%)", "fig_2_4_2_trello_card_detail.png"),
        ("2.4.3", "Chế độ lọc theo Nhãn màu (DevOps/Docker & Docs & QA) minh chứng phân loại công việc theo từng mảng", "fig_2_4_3_trello_filter.png"),
        ("2.4.4", "Thẻ hoàn thành Sprint 3 [S3-01] với Deadline xanh (Dec 20 — Complete) & Checklist hoàn tất 4/4 (100%)", "fig_2_4_4_trello_sprint_done.png"),
        ("2.4.5", "Nhật ký hoạt động (Activity Log) trên Trello minh chứng quá trình tạo thẻ, gán nhãn và cập nhật tiến độ thật", "fig_2_4_5_trello_activity.png"),
    ]
    for code, desc, img in trello_screens:
        add_screenshot_placeholder(doc, f"Hình {code}", desc, "Chụp màn hình Trello Board (ưu tiên nền sáng rõ chữ).", img)

    # --- 2.5 DOCKER ---
    add_heading_styled(doc, "2.5. Container với Docker & Docker Hub (1 điểm)", 2)
    add_body(doc, f"Docker Desktop v4.103.0 (Docker Engine 29.10.2, Compose v5.8.1) & Docker Hub Public — Link Registry: {dockerhub_url}", bold_prefix="Tên công cụ & Liên kết bắt buộc: ")
    add_body(
        doc,
        "Nhằm giải quyết triệt để vấn đề sai lệch môi trường chạy và tối ưu dung lượng Image, nhóm viết 2 file Dockerfile theo kỹ thuật Multi-stage Build cùng tệp docker-compose.yml điều phối đồng bộ 4 container độc lập trên mạng nội bộ markflow-net.",
    )

    add_code_block(
        doc,
        "frontend/Dockerfile — Multi-stage Build (Node 20 Alpine -> Nginx 1.27 Alpine)",
        """FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
CMD ["nginx", "-g", "daemon off;"]""",
    )
    add_body(
        doc,
        "Giai đoạn 1 (builder) dùng image nhẹ node:20-alpine, sao chép package*.json trước để tận dụng cơ chế Docker Layer Cache rồi biên dịch bundle tĩnh vào /app/dist. Giai đoạn 2 (runner) chuyển sang nginx:1.27-alpine (~45MB), chỉ sao chép tệp tĩnh dist/ và cấu hình nginx.conf (làm Reverse Proxy chuyển tiếp /api/ sang container backend:4000 và hỗ trợ SPA history fallback), loại bỏ hoàn toàn node_modules và mã nguồn TypeScript khỏi bản chạy thực tế.",
        bold_prefix="Giải thích công thức Frontend Dockerfile: ",
    )

    add_code_block(
        doc,
        "backend/Dockerfile — Multi-stage Build (Node 20 Slim + Prisma + Non-root Security)",
        """FROM node:20-slim AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund && npx prisma generate
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production PORT=4000
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates curl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev --no-audit --no-fund
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/dist ./dist
RUN chown -R node:node /app
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 CMD curl -fsS http://127.0.0.1:4000/api/health || exit 1
CMD ["sh", "-c", "npx prisma db push --skip-generate || true; node dist/server.js"]""",
    )
    add_body(
        doc,
        "Dùng node:20-slim (glibc) để tương thích mượt với thư viện nhị phân libvips của Sharp và Prisma Query Engine. Giai đoạn runner chỉ cài production dependencies (--omit=dev), chuyển quyền chạy sang tài khoản không đặc quyền USER node để tăng bảo mật container, khai báo HEALTHCHECK kiểm tra sống chết tại /api/health và tự động đồng bộ lược đồ bảng sang PostgreSQL trước khi khởi động máy chủ Express.",
        bold_prefix="Giải thích công thức Backend Dockerfile: ",
    )

    add_styled_table(
        doc,
        ["Service (docker-compose.yml)", "Image / Build", "Cổng & Volume", "Vai trò & Phụ thuộc"],
        [
            ["postgres", "postgres:16-alpine", "5432:5432 • pg_data", "Cơ sở dữ liệu chính, kèm healthcheck pg_isready."],
            ["backend", "./backend/Dockerfile", "4000:4000", "API xử lý ảnh/PDF/ZIP; chỉ khởi chạy khi postgres healthy."],
            ["frontend", "./frontend/Dockerfile", "3000:80", "Giao diện React + Nginx Reverse Proxy; chờ backend healthy."],
            ["n8n", "docker.n8n.io/n8nio/n8n:1.72.1", "5678:5678 • n8n_data", "Máy chủ Automation gắn sẵn thư mục ./n8n/workflows, giao tiếp trực tiếp http://backend:4000 qua mạng markflow-net."],
        ],
        [1.1, 1.7, 1.3, 2.5],
    )
    add_body(
        doc,
        "Nhóm đóng gói và phát hành cả 2 image lên Docker Hub Public bằng script scripts/docker-build-push.ps1 kèm kỹ thuật đa thẻ phiên bản (Multi-tag): v1.0.0 (định danh bản phát hành cố định theo Semantic Versioning), latest (bản mới nhất cho phát triển) và prod (nhãn triển khai môi trường vận hành).",
        bold_prefix="Kỹ thuật Tags trên Docker Hub Public: ",
    )

    docker_screens = [
        ("2.5.1", "Giao diện Containers trên Docker Desktop v4.103.0 hiển thị đủ 4 container (postgres, n8n, backend, frontend) đang chạy xanh", "fig_2_5_1_docker_containers.png"),
        ("2.5.2", "Giao diện Images trên Docker Desktop hiển thị dung lượng tối ưu (markflow-frontend 73.98 MB, backend 890.61 MB, đủ 3 tags)", "fig_2_5_2_docker_images.png"),
        ("2.5.3", "Trang Docker Hub Public (pqminh4/markflow-frontend) với kỹ thuật đa Tags (prod, latest, v1.0.0 — 20.06 MB)", "fig_2_5_3_dockerhub_tags.png"),
        ("2.5.4", "Ứng dụng MarkFlow Studio chạy từ Docker Compose (http://localhost:3000) kết nối sống Engine Online • PostgreSQL", "fig_2_5_4_docker_postgres_live.png"),
    ]
    for code, desc, img in docker_screens:
        add_screenshot_placeholder(doc, f"Hình {code}", desc, "Chụp tab Containers / Images trực tiếp trên ứng dụng Docker Desktop (4 container đang chạy sẵn trên máy).", img)

    # --- 2.6 CI/CD ---
    add_heading_styled(doc, "2.6. CI/CD với GitHub Actions (0,5 điểm)", 2)
    add_body(doc, f"GitHub Actions — Link lịch sử chạy: {github_url}/actions", bold_prefix="Tên công cụ sử dụng: ")
    add_body(
        doc,
        "Quy trình CI/CD được khai báo tập trung tại .github/workflows/ci-cd.yml, tự động kích hoạt mỗi khi có thao tác push lên nhánh main/develop, tạo tag v* hoặc mở Pull Request. Pipeline gồm 4 Job nối tiếp kiểm soát chất lượng nghiêm ngặt:",
    )
    add_bullet(doc, "Job 1 — ci-build-and-test (Build & Test): ", "Cài đặt độc lập Backend & Frontend với cache npm, sinh Prisma Client, kiểm tra kiểu tĩnh TypeScript (tsc --noEmit), chạy toàn bộ bộ kiểm thử tự động Vitest + Supertest (11 test cases) và biên dịch gói production; lưu gói frontend/dist làm Artifact trong 7 ngày.")
    add_bullet(doc, "Job 2 — security-scan (Security Gate): ", "Chạy song song kiểm toán thư viện sản xuất bằng npm audit và quét lỗ hổng mã nguồn / cấu hình Docker bằng Trivy Scanner (chỉ chạy khi Job 1 thành công).")
    add_bullet(doc, "Job 3 — docker-publish (CD Container): ", "Khi đẩy code lên nhánh main hoặc tag phát hành v*, tự động dùng Docker Buildx biên dịch lại cả 2 Dockerfile và đẩy kèm thẻ phiên bản (latest, v1.0.0, git SHA) lên Docker Hub (khi đã thiết lập Secrets).")
    add_bullet(doc, "Job 4 — deploy-vercel (CD Cloud): ", "Tự động kích hoạt triển khai bản Production lên nền tảng Cloud Vercel sau khi toàn bộ các cổng kiểm thử và bảo mật đã xanh.")

    add_styled_table(
        doc,
        ["Thư viện / Action sử dụng", "Phiên bản", "Chức năng trong file YAML (.github/workflows/ci-cd.yml)"],
        [
            ["actions/checkout", "v4", "Tải mã nguồn nhánh/PR hiện tại vào máy ảo runner ubuntu-latest."],
            ["actions/setup-node", "v4", "Thiết lập môi trường Node.js 20 kèm cơ chế cache package-lock.json tăng tốc CI."],
            ["actions/upload-artifact", "v4", "Lưu trữ bản build tĩnh frontend/dist phục vụ kiểm chứng và truy vết."],
            ["aquasecurity/trivy-action", "v0.36.0", "Quét lỗ hổng CVE/IaC mức độ HIGH & CRITICAL trên toàn bộ kho mã nguồn."],
            ["docker/setup-buildx-action", "v3", "Kích hoạt bộ máy build container Docker Buildx hiện đại."],
            ["docker/login-action & build-push-action", "v3 / v6", "Đăng nhập Docker Hub an toàn qua GitHub Secrets, build và đẩy đa tags."],
            ["amondnet/vercel-action", "v25", "Kết nối Vercel API để triển khai tự động môi trường Production."],
        ],
        [2.0, 0.8, 3.8],
    )

    ci_screens = [
        ("2.6.1", "Trạng thái Pipeline FAILED (#1 — run 51954965706) phát hiện lỗi phiên bản action — chứng minh cổng kiểm soát chất lượng CI", "fig_2_6_1_actions_failed.png"),
        ("2.6.2", "Trạng thái Pipeline PASSED (#3 — run 51955176937) xanh 4/4 Job (Build/Test, Trivy v0.36.0, Docker Buildx, Vercel)", "fig_2_6_2_actions_passed.png"),
        ("2.6.3", "Danh sách lịch sử các lần chạy CI/CD (Workflow Runs History) gồm đủ trạng thái Failed và Passed trên GitHub Actions", "fig_2_6_3_actions_history.png"),
    ]
    for code, desc, img in ci_screens:
        add_screenshot_placeholder(doc, f"Hình {code}", desc, "Chụp tab Actions trên GitHub.", img)

    # --- 2.7 VERCEL + N8N + TRIVY ---
    add_heading_styled(doc, "2.7. Triển khai hệ thống (Cloud Vercel) và các Tool mở rộng (1 điểm)", 2)
    add_body(doc, f"Vercel (PaaS / Frontend Cloud + Node.js Serverless Functions) — Link dự án Production: {vercel_url}", bold_prefix="Tên nền tảng triển khai & Liên kết bắt buộc: ")
    add_body(
        doc,
        "Nhóm triển khai theo kiến trúc All-in-Vercel: toàn bộ giao diện tĩnh React/Vite (frontend/dist) được phân phối qua mạng Vercel Global Edge CDN tốc độ cao kèm chứng chỉ HTTPS tự động; mọi yêu cầu tới đường dẫn /api/* được tệp vercel.json điều hướng (rewrite) trực tiếp vào Serverless Function api/index.ts bọc lõi ứng dụng Express. Nhờ thiết kế xử lý hình ảnh Sharp, đóng dấu PDF bằng pdf-lib và nén gói Archiver ZIP hoàn toàn trên bộ nhớ RAM (không ghi đĩa cục bộ), hệ thống vận hành trơn tru 100% trên kiến trúc Serverless phi trạng thái và kết nối cơ sở dữ liệu PostgreSQL đám mây (Neon/Supabase) qua biến môi trường DATABASE_URL.",
        bold_prefix="Kiến trúc Deploy & Công nghệ triển khai: ",
    )

    add_body(doc, "Nhằm mở rộng khả năng tự động hóa vận hành và nâng cao an toàn mã nguồn, nhóm tích hợp thêm 02 công cụ mở rộng chuyên sâu:", bold_prefix="Các Tool mở rộng áp dụng:")
    add_bullet(doc, "1. Automation Workflow — n8n (Self-hosted Container): ", "Triển khai trực tiếp trong docker-compose.yml (cổng 5678) với 02 kịch bản workflow chuẩn JSON import 1-click: (a) Luồng 01-job-completed-notify-log.json lắng nghe Webhook từ MarkFlow sau mỗi lô xử lý, chuẩn hóa JSON, dùng node điều kiện IF kiểm tra tỉ lệ tiết kiệm dung lượng ≥ 30% rồi tự động gửi thông báo và ghi báo cáo; (b) Luồng 02-auto-ingest-watermark.json tiếp nhận ảnh đầu vào tự động, gọi HTTP Request tới POST /api/n8n/auto-process xác thực qua header x-api-key để đóng dấu và chuyển WebP hoàn toàn không cần thao tác thủ công.")
    add_bullet(doc, "2. Security Tool — Trivy Scanner, npm audit & Helmet: ", "Tích hợp Trivy (aquasecurity/trivy-action@v0.36.0) và npm audit trực tiếp vào Pipeline GitHub Actions nhằm phát hiện sớm lỗ hổng bảo mật thư viện bên thứ ba và lỗi cấu hình container; đồng thời tầng API trang bị Helmet thiết lập các HTTP Security Headers an toàn, xác thực JWT và khóa API Key riêng cho tích hợp n8n.")
    add_body(
        doc,
        "Việc bổ sung n8n và Trivy giúp rút ngắn hơn 80% thời gian vận hành hậu kỳ lặp lại của đội truyền thông (từ khâu nhận ảnh, đóng dấu đến báo cáo kết quả), đồng thời nâng cao độ tin cậy và an toàn bảo mật của sản phẩm trước mỗi lần phát hành lên Cloud.",
        bold_prefix="Đánh giá ảnh hưởng đến chất lượng & tối ưu quá trình phát triển: ",
    )

    ext_screens = [
        ("2.7.1", f"Ứng dụng MarkFlow Studio hoạt động Live Production trên Cloud Vercel ({vercel_url}) — Màn hình Dashboard KPI", "fig_2_7_1_vercel_dashboard.png"),
        ("2.7.2", "Minh chứng xử lý thực tế trên Vercel Production — Màn hình 05 Thiết kế Watermark Canvas & nén 3 ảnh mẫu giảm 98%", "fig_2_7_1b_vercel_studio.png"),
        ("2.7.3", "Trung tâm Automation n8n gửi Webhook sống tới container markflow-n8n trả về HTTP 200 OK (logged_high_savings, 145 ms)", "fig_2_7_2_n8n_webhook_200.png"),
        ("2.7.4", "Kết quả quét lỗ hổng bảo mật tự động bằng Trivy Scanner (v0.36.0) & npm audit trong GitHub Actions", "fig_2_7_3_trivy_security.png"),
    ]
    for code, desc, img in ext_screens:
        add_screenshot_placeholder(doc, f"Hình {code}", desc, "Chụp Vercel Live, n8n Webhook 200 OK, và Trivy Security Scan.", img)

    doc.add_page_break()

    # ==================== CHƯƠNG III ====================
    add_heading_styled(doc, "III. KẾT LUẬN", 1)

    add_heading_styled(doc, "3.1. Kết quả đạt được", 2)
    add_bullet(doc, "Hoàn thiện sản phẩm phần mềm chạy thật 100%: ", "Xây dựng trọn vẹn MarkFlow Studio gồm 12 màn hình nền sáng (khớp 1–1 Figma), xử lý thực tế đóng dấu Watermark (Chữ UTF-8 / Logo PNG / Tiled lặp chéo), đổi kích thước đa kênh Social, nén WebP/AVIF giảm 60–75% dung lượng, đóng dấu hàng loạt tài liệu PDF (pdf-lib) và xuất gói ZIP tức thời.")
    add_bullet(doc, "Tích hợp đồng bộ trọn bộ 8 công cụ CMP186: ", "Vận dụng thực chất Figma, Antigravity, Sourcetree/GitHub (6 nhánh Gitflow + Rebase + Cherry-pick + Tag), Trello (4 cột / 4 Sprint), Docker/Docker Hub (4 container + đa tags), GitHub Actions (CI/CD + Trivy), Vercel (Live Production) và n8n (2 luồng Automation).")
    add_bullet(doc, "Chất lượng kiểm thử minh chứng rõ ràng: ", "Đạt 100% kiểm thử tự động (8/8 unit & integration tests Backend + 3/3 tests Frontend bằng Vitest & Supertest), kiểm chứng build production không lỗi TypeScript và xác thực cú pháp toàn bộ cấu hình DevOps.")

    add_heading_styled(doc, "3.2. Hạn chế", 2)
    add_bullet(doc, "Giới hạn kích thước request trên Vercel Hobby: ", "Gói miễn phí của Vercel Serverless giới hạn payload HTTP tối đa 4,5 MB/lượt gửi; do đó khi xử lý lô hàng chục ảnh RAW dung lượng rất lớn cần chạy trên môi trường Docker Compose cục bộ hoặc nâng cấp kiến trúc tải thẳng lên Object Storage.")
    add_bullet(doc, "Phạm vi định dạng truyền thông: ", "Phiên bản v1.0.0 mới hỗ trợ hình ảnh tĩnh (PNG, JPG, WebP, AVIF) và tài liệu PDF; chưa hỗ trợ đóng dấu hàng loạt cho tệp video ngắn (MP4/MOV).")
    add_bullet(doc, "Lưu trữ tệp đầu ra lâu dài: ", "Tệp ZIP hiện được trả về trực tiếp để tải xuống ngay nhằm tối ưu chi phí hạ tầng; chưa tích hợp lưu trữ dài hạn kèm đường dẫn chia sẻ có thời hạn.")

    add_heading_styled(doc, "3.3. Hướng phát triển", 2)
    add_bullet(doc, "Xử lý Video & Hàng đợi bất đồng bộ: ", "Bổ sung Worker Queue (Redis + BullMQ) kết hợp FFmpeg container để đóng dấu Watermark cho video TikTok/Reels/YouTube Shorts.")
    add_bullet(doc, "AI Smart Watermark Placement: ", "Ứng dụng thị giác máy tính tự động nhận diện khuôn mặt/chủ thể chính trên ảnh để đặt Watermark vào vùng trống có độ tương phản tối ưu nhất.")
    add_bullet(doc, "Lưu trữ đám mây Object Storage & Enterprise SSO: ", "Tích hợp Cloudflare R2 / AWS S3 lưu trữ kho tài nguyên đã chuẩn hóa và bổ sung đăng nhập Google Workspace SSO cho các đơn vị truyền thông doanh nghiệp và nhà trường.")

    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    out_docx = DOCS_DIR / "BaoCao_CuoiKy_CMP186_Nhom7.docx"
    doc.save(out_docx)
    print(f"[OK] Generated Word report: {out_docx}")


def build_opening_slides(github_url: str, vercel_url: str):
    """Sinh 3 slide mở đầu chuẩn Phần 1 (Trang 1 Đề cương Video Demo ~1 phút)."""
    prs = Presentation()
    prs.slide_width = PInches(13.333)
    prs.slide_height = PInches(7.5)
    blank = prs.slide_layouts[6]

    INDIGO = PRGB(79, 70, 229)
    NAVY = PRGB(15, 23, 42)
    SLATE = PRGB(71, 85, 105)
    EMERALD = PRGB(5, 150, 105)
    BG_LIGHT = PRGB(248, 250, 252)
    WHITE = PRGB(255, 255, 255)
    BORDER = PRGB(226, 232, 240)

    def set_bg(slide, color):
        bg = slide.background
        fill = bg.fill
        fill.solid()
        fill.fore_color.rgb = color

    def add_box(slide, left, top, width, height, fill_rgb, border_rgb=None):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, PInches(left), PInches(top), PInches(width), PInches(height))
        shape.adjustments[0] = 0.06
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_rgb
        if border_rgb:
            shape.line.color.rgb = border_rgb
            shape.line.width = PPt(1.2)
        else:
            shape.line.fill.background()
        return shape

    def add_txt(slide, left, top, width, height, text, size=18, bold=False, color=NAVY, align=PP_ALIGN.LEFT):
        tb = slide.shapes.add_textbox(PInches(left), PInches(top), PInches(width), PInches(height))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.alignment = align
        r = p.add_run()
        r.text = text
        r.font.name = "Segoe UI"
        r.font.size = PPt(size)
        r.font.bold = bold
        r.font.color.rgb = color
        return tb

    # ===== SLIDE 1: TRANG BÌA ĐỀ TÀI =====
    s1 = prs.slides.add_slide(blank)
    set_bg(s1, BG_LIGHT)
    add_box(s1, 0, 0, 13.333, 0.22, INDIGO)
    add_box(s1, 0.7, 0.75, 4.7, 0.48, PRGB(238, 242, 255), PRGB(199, 210, 254))
    add_txt(s1, 0.85, 0.83, 4.4, 0.35, "HUTECH • KHOA CNTT • HỌC PHẦN CMP186", 13, True, INDIGO)

    add_txt(s1, 0.7, 1.55, 11.9, 0.6, "BÁO CÁO ĐỒ ÁN CUỐI KỲ — NHÓM 7", 20, True, EMERALD)
    add_txt(
        s1,
        0.7,
        2.15,
        11.9,
        1.9,
        "MarkFlow Studio\nHệ thống Tự động Đóng dấu Bản quyền (Watermark),\nĐổi kích thước & Chuẩn hóa Tài nguyên Truyền thông Hàng loạt",
        30,
        True,
        NAVY,
    )
    add_txt(
        s1,
        0.7,
        4.35,
        11.9,
        0.6,
        "Auto-Watermark & Media Batch Processor  •  8 Công cụ DevOps, Cloud & Automation",
        17,
        False,
        SLATE,
    )

    # Info cards bottom
    add_box(s1, 0.7, 5.25, 3.7, 1.45, WHITE, BORDER)
    add_txt(s1, 0.95, 5.42, 3.2, 0.35, "GIẢNG VIÊN HƯỚNG DẪN", 11, True, SLATE)
    add_txt(s1, 0.95, 5.82, 3.2, 0.55, "ThS. Bùi Phú Khuyên", 20, True, NAVY)

    add_box(s1, 4.7, 5.25, 3.8, 1.45, WHITE, BORDER)
    add_txt(s1, 4.95, 5.42, 3.3, 0.35, "NHÓM THỰC HIỆN", 11, True, SLATE)
    add_txt(s1, 4.95, 5.82, 3.3, 0.55, "Nhóm 7 — 06 Thành viên", 20, True, INDIGO)

    add_box(s1, 8.8, 5.25, 3.8, 1.45, WHITE, BORDER)
    add_txt(s1, 9.05, 5.42, 3.3, 0.35, "LIVE PRODUCTION (VERCEL)", 11, True, SLATE)
    add_txt(s1, 9.05, 5.82, 3.35, 0.65, vercel_url.replace("https://", ""), 14, True, EMERALD)

    # ===== SLIDE 2: THÀNH VIÊN NHÓM 7 & PHÂN CÔNG =====
    s2 = prs.slides.add_slide(blank)
    set_bg(s2, BG_LIGHT)
    add_box(s2, 0, 0, 13.333, 0.16, INDIGO)
    add_txt(s2, 0.7, 0.45, 10, 0.5, "THÀNH VIÊN NHÓM 7 & PHÂN CÔNG CHỨC NĂNG (12 MÀN HÌNH)", 24, True, NAVY)
    add_txt(s2, 0.7, 0.98, 11.5, 0.35, "Mỗi thành viên phụ trách độc lập 2 màn hình Figma/React + 1 nhánh Git feature/* trên Sourcetree", 14, False, SLATE)

    team_cards = [
        ("1. Lê Minh Đạt (Nhóm trưởng)", "2410060273", "feature/auth-dashboard", "Màn hình 01–02: Landing, Auth JWT, Dashboard\nCore Infra, Trello, Docker, CI/CD, Vercel"),
        ("2. Phan Quốc Minh", "2410060238", "feature/batch-upload-zip", "Màn hình 03–04: Batch Upload, Naming Engine\nĐóng gói Archiver ZIP & Kiểm thử tự động"),
        ("3. Lê Hoàng Huy", "2410060274", "feature/watermark-designer", "Màn hình 05–06: Sharp Watermark (Chữ/Logo/Tiled)\nLive Canvas Preview, Before–After & Git Rebase"),
        ("4. Cao Minh Tiến", "2410060294", "feature/resize-presets", "Màn hình 07–08: Resize Social/Web, WebP/AVIF\nBrand Presets CRUD PostgreSQL & Git Cherry-pick"),
        ("5. Nguyễn Minh Tiến", "2410060220", "feature/pdf-watermark-history", "Màn hình 09–10: Đóng dấu PDF hàng loạt (pdf-lib)\nLịch sử Job History & Git Submodule"),
        ("6. Đoàn Tuấn Minh", "2410060257", "feature/n8n-webhook-settings", "Màn hình 11–12: Automation Hub & 2 luồng n8n\nWebhook Logs, API Token & Export JSON"),
    ]
    for idx, (name, mssv, branch, desc) in enumerate(team_cards):
        col = idx % 3
        row = idx // 3
        x = 0.7 + col * 4.1
        y = 1.65 + row * 2.65
        add_box(s2, x, y, 3.85, 2.35, WHITE, BORDER)
        add_box(s2, x, y, 3.85, 0.1, INDIGO if idx == 0 else PRGB(99, 102, 241))
        add_txt(s2, x + 0.2, y + 0.22, 3.45, 0.4, name, 15, True, NAVY)
        add_txt(s2, x + 0.2, y + 0.62, 3.45, 0.3, f"MSSV: {mssv}  |  {branch}", 11, True, INDIGO)
        add_txt(s2, x + 0.2, y + 1.05, 3.45, 1.15, desc, 12.5, False, SLATE)

    # ===== SLIDE 3: CÔNG NGHỆ & HỆ SINH THÁI 8 CÔNG CỤ =====
    s3 = prs.slides.add_slide(blank)
    set_bg(s3, BG_LIGHT)
    add_box(s3, 0, 0, 13.333, 0.16, INDIGO)
    add_txt(s3, 0.7, 0.45, 11.8, 0.5, "CÔNG NGHỆ PHÁT TRIỂN (FE / BE / DB) & HỆ SINH THÁI 8 CÔNG CỤ", 24, True, NAVY)

    # Tech stack row
    stacks = [
        ("FRONTEND", "React 18 + Vite 6 + TypeScript\nTailwind CSS (12 màn hình Light Mode)\nHTML5 Canvas + Vitest", INDIGO),
        ("BACKEND", "Node.js 20 + Express + TypeScript\nSharp (Watermark/Resize/WebP)\npdf-lib (PDF) + Archiver (ZIP)", EMERALD),
        ("DATABASE", "PostgreSQL 16 + Prisma ORM\n6 bảng quan hệ (User, Preset, Job...)\nStorage Adapter Cloud-ready", PRGB(217, 119, 6)),
    ]
    for i, (title, body, col_rgb) in enumerate(stacks):
        x = 0.7 + i * 4.1
        add_box(s3, x, 1.25, 3.85, 1.85, WHITE, BORDER)
        add_txt(s3, x + 0.22, 1.4, 3.4, 0.35, title, 13, True, col_rgb)
        add_txt(s3, x + 0.22, 1.8, 3.4, 1.15, body, 13, False, NAVY)

    # 8 tools grid
    add_txt(s3, 0.7, 3.35, 11.8, 0.4, "8 CÔNG CỤ & MÔI TRƯỜNG PHÁT TRIỂN ÁP DỤNG TRỌN VẸN", 16, True, INDIGO)
    tools = [
        ("1. Figma", "Design System, Wireframe\n12 Màn hình + Prototype"),
        ("2. Antigravity", "AI Agent IDE (/plan, MCP,\nPreview Code & Test Debug)"),
        ("3. Sourcetree", "Gitflow 6 nhánh feature/*\nRebase, Cherry-pick, Tag"),
        ("4. Trello", "4 cột Kanban, 4 Sprint\n24 thẻ gán 6 thành viên"),
        ("5. Docker", "Multi-stage FE/BE, 4 containers\n& Docker Hub Multi-Tags"),
        ("6. GitHub Actions", "CI/CD 4 Job: Build, Vitest,\nTrivy Security & Deploy"),
        ("7. Vercel Cloud", "All-in-Vercel: Edge CDN SPA\n+ Express Serverless /api/*"),
        ("8. n8n + Trivy", "2 luồng Webhook/Auto-Ingest\n+ Quét bảo mật tự động"),
    ]
    for idx, (tname, tdesc) in enumerate(tools):
        col = idx % 4
        row = idx // 4
        x = 0.7 + col * 3.05
        y = 3.9 + row * 1.62
        add_box(s3, x, y, 2.85, 1.4, WHITE, BORDER)
        add_txt(s3, x + 0.18, y + 0.16, 2.5, 0.35, tname, 14, True, INDIGO)
        add_txt(s3, x + 0.18, y + 0.56, 2.5, 0.75, tdesc, 11.5, False, SLATE)

    out_pptx = DOCS_DIR / "Slide_MoDau_Nhom7.pptx"
    prs.save(out_pptx)
    print(f"[OK] Generated Opening Slides: {out_pptx}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--github-url", default="https://github.com/pqminh-4/markflow-studio")
    parser.add_argument("--vercel-url", default="https://markflow-studio-ivory.vercel.app")
    parser.add_argument("--dockerhub-url", default="https://hub.docker.com/r/pqminh4/markflow-frontend")
    parser.add_argument("--figma-url", default="https://www.figma.com/design/8D8eEBYgEdAqJtsSd0ktjG")
    parser.add_argument("--trello-url", default="https://trello.com/b/oJOtdGHe/cmp186-nhom-7-markflow-studio")
    args = parser.parse_args()

    build_word_report(args.github_url, args.vercel_url, args.dockerhub_url, args.figma_url, args.trello_url)
    build_opening_slides(args.github_url, args.vercel_url)


if __name__ == "__main__":
    main()
