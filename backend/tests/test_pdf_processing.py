import fitz
import pytest

from app.pdf_processing import extract_pdf_pages, chunk_pdf_pages


def create_test_pdf(text):

    pdf = fitz.open()

    page = pdf.new_page()

    page.insert_text((72, 72), text)

    pdf_bytes = pdf.tobytes()

    pdf.close()

    return pdf_bytes


def test_extract_pdf_pages():

    pdf_bytes = create_test_pdf("This is a test PDF for DocuMind.")

    pages = extract_pdf_pages(pdf_bytes)

    assert len(pages) == 1

    assert pages[0]["page_number"] == 1

    assert "test PDF" in pages[0]["text"]


def test_chunk_pdf_pages():

    text = " ".join([f"word{i}" for i in range(200)])

    pages = [{"page_number": 1, "text": text}]

    chunks = chunk_pdf_pages(pages, chunk_size=100, overlap=20)

    assert len(chunks) > 1

    assert chunks[0]["chunk_index"] == 0

    assert chunks[1]["chunk_index"] == 1

    assert all(chunk["page_number"] == 1 for chunk in chunks)


def test_invalid_pdf():

    with pytest.raises(ValueError):

        extract_pdf_pages(b"This is not a PDF")


def test_empty_page_is_skipped():

    pages = [
        {"page_number": 1, "text": ""},
        {"page_number": 2, "text": "This page contains readable text."},
    ]

    chunks = chunk_pdf_pages(pages)

    assert len(chunks) == 1

    assert chunks[0]["page_number"] == 2
