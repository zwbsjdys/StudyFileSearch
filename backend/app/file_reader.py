from pathlib import Path
from pypdf import PdfReader
from docx import Document


SUPPORTED_EXTENSIONS = [".txt", ".md", ".pdf", ".docx"]


def read_txt_or_md(file_path: Path) -> str:
    """
    读取 txt 或 markdown 文件。
    """
    try:
        return file_path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return file_path.read_text(encoding="gbk")
    except Exception as e:
        return f"[读取文本文件失败] {e}"


def read_pdf(file_path: Path) -> str:
    """
    读取 PDF 文件内容。
    """
    text_parts = []

    try:
        reader = PdfReader(str(file_path))

        for page_index, page in enumerate(reader.pages, start=1):
            page_text = page.extract_text()

            if page_text:
                text_parts.append(f"\n--- 第 {page_index} 页 ---\n")
                text_parts.append(page_text)

        return "\n".join(text_parts)

    except Exception as e:
        return f"[读取 PDF 失败] {e}"


def read_docx(file_path: Path) -> str:
    """
    读取 Word docx 文件内容。
    """
    try:
        document = Document(str(file_path))
        paragraphs = []

        for paragraph in document.paragraphs:
            text = paragraph.text.strip()
            if text:
                paragraphs.append(text)

        return "\n".join(paragraphs)

    except Exception as e:
        return f"[读取 Word 文件失败] {e}"


def read_file_content(file_path: Path) -> str:
    """
    根据文件后缀名选择不同的读取方式。
    """
    suffix = file_path.suffix.lower()

    if suffix in [".txt", ".md"]:
        return read_txt_or_md(file_path)

    if suffix == ".pdf":
        return read_pdf(file_path)

    if suffix == ".docx":
        return read_docx(file_path)

    return ""


def load_files_from_folder(folder_path: str) -> list[dict]:
    """
    从指定文件夹加载所有支持的学习资料。
    """
    folder = Path(folder_path)
    files = []

    if not folder.exists():
        return files

    for file_path in folder.rglob("*"):
        if file_path.is_file() and file_path.suffix.lower() in SUPPORTED_EXTENSIONS:
            content = read_file_content(file_path)

            files.append({
                "file_name": file_path.name,
                "file_path": str(file_path),
                "file_type": file_path.suffix.lower(),
                "content": content,
            })

    return files