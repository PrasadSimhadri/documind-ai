import pymupdf
import re


def extract_pdf_pages(pdf_bytes: bytes) -> list[dict]:
    if not pdf_bytes:
        raise ValueError("PDF file is empty")

    try:
        with pymupdf.open(stream=pdf_bytes, filetype="pdf") as pdf:
            pages = []

            for page_number, page in enumerate(pdf):
                text = page.get_text()

                pages.append({"page_number": page_number + 1, "text": text})

            return pages

    except (pymupdf.FileDataError, pymupdf.EmptyFileError) as exc:
        raise ValueError("Invalid or corrupted PDF file") from exc


def chunk_pdf_pages(pages, chunk_size=1000, overlap=150):

    if chunk_size <= 0:
        raise ValueError("Chunk size must be positive")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("Overlap must be non-negative and smaller than chunk size")

    chunks = []

    chunk_index = 0

    for page in pages:

        text = page["text"]

        if not text:
            continue

        start = 0

        while start < len(text):

            end = min(start + chunk_size, len(text))

            # Prefer splitting at a word boundary
            if end < len(text):

                split_at = text.rfind(" ", start + chunk_size // 2, end)

                if split_at > start:
                    end = split_at

            chunk_content = text[start:end].strip()

            if chunk_content:

                chunks.append(
                    {
                        "chunk_index": chunk_index,
                        "page_number": page["page_number"],
                        "content": chunk_content,
                    }
                )

                chunk_index += 1

            if end >= len(text):
                break

            next_start = max(end - overlap, start + 1)

            start = next_start

    return chunks
