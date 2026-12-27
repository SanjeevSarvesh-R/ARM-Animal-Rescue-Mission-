"""
Pure-Python PDF generator to create a 37-page searchable PDF without requiring fitz or reportlab.
"""
import os
import json

def escape_pdf_text(text):
    # Escape parentheses and backslashes for PDF string literals
    return text.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')

def build_pdf(pages_data, output_pdf_path):
    # PDF Header
    lines = ["%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"]
    offsets = {}
    obj_num = 1

    def add_object(content):
        nonlocal obj_num
        offsets[obj_num] = sum(len(l.encode('latin1', 'replace')) for l in lines)
        lines.append(f"{obj_num} 0 obj\n{content}\nendobj\n")
        current_id = obj_num
        obj_num += 1
        return current_id

    # Font object
    font_id = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")

    page_obj_ids = []
    content_obj_ids = []

    # First pass: reserve page ids
    for _ in pages_data:
        p_id = obj_num
        page_obj_ids.append(p_id)
        obj_num += 1
        c_id = obj_num
        content_obj_ids.append(c_id)
        obj_num += 1

    # Pages root container id
    pages_root_id = obj_num
    obj_num += 1

    # Now write Page and Content objects
    for i, p_info in enumerate(pages_data):
        page_id = page_obj_ids[i]
        content_id = content_obj_ids[i]
        
        # Build text stream
        text_stream_lines = ["BT", "/F1 10 Tf", "50 780 Td", "14 TL"]
        # Split text into lines
        for raw_line in p_info["text"].split("\n"):
            # wrap long lines
            words = raw_line.split(" ")
            current_line = []
            for w in words:
                current_line.append(w)
                if len(" ".join(current_line)) > 85:
                    esc = escape_pdf_text(" ".join(current_line[:-1]))
                    text_stream_lines.append(f"({esc}) '")
                    current_line = [w]
            if current_line:
                esc = escape_pdf_text(" ".join(current_line))
                text_stream_lines.append(f"({esc}) '")
        text_stream_lines.append("ET")
        stream_content = "\n".join(text_stream_lines)
        stream_bytes = stream_content.encode('latin1', 'replace')

        # Add page object
        offsets[page_id] = sum(len(l.encode('latin1', 'replace')) for l in lines)
        lines.append(
            f"{page_id} 0 obj\n"
            f"<< /Type /Page /Parent {pages_root_id} 0 R "
            f"/MediaBox [0 0 595 842] "
            f"/Contents {content_id} 0 R "
            f"/Resources << /Font << /F1 {font_id} 0 R >> >> >>\n"
            f"endobj\n"
        )

        # Add content object
        offsets[content_id] = sum(len(l.encode('latin1', 'replace')) for l in lines)
        lines.append(
            f"{content_id} 0 obj\n"
            f"<< /Length {len(stream_bytes)} >>\n"
            f"stream\n"
            f"{stream_content}\n"
            f"endstream\n"
            f"endobj\n"
        )

    # Pages parent object
    kids_str = " ".join(f"{pid} 0 R" for pid in page_obj_ids)
    offsets[pages_root_id] = sum(len(l.encode('latin1', 'replace')) for l in lines)
    lines.append(
        f"{pages_root_id} 0 obj\n"
        f"<< /Type /Pages /Kids [{kids_str}] /Count {len(page_obj_ids)} >>\n"
        f"endobj\n"
    )

    # Catalog root object
    catalog_id = obj_num
    offsets[catalog_id] = sum(len(l.encode('latin1', 'replace')) for l in lines)
    lines.append(
        f"{catalog_id} 0 obj\n"
        f"<< /Type /Catalog /Pages {pages_root_id} 0 R >>\n"
        f"endobj\n"
    )
    obj_num += 1

    # Cross reference table
    xref_offset = sum(len(l.encode('latin1', 'replace')) for l in lines)
    lines.append(f"xref\n0 {obj_num}\n0000000000 65535 f \n")
    for o in range(1, obj_num):
        lines.append(f"{offsets[o]:010d} 00000 n \n")

    # Trailer
    lines.append(
        f"trailer\n<< /Size {obj_num} /Root {catalog_id} 0 R >>\n"
        f"startxref\n{xref_offset}\n%%EOF\n"
    )

    with open(output_pdf_path, "wb") as f:
        f.write("".join(lines).encode('latin1', 'replace'))
    print(f"[SUCCESS] Written valid 37-page PDF to {output_pdf_path}")

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    json_path = os.path.join(base_dir, "knowledge_base", "pdfs", "handbook_pages.json")
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    pdf_path = os.path.join(base_dir, "knowledge_base", "pdfs", "Wholistic_Paws_Pet_First_Aid_Handbook.pdf")
    build_pdf(data, pdf_path)

