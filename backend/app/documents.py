import re
from uuid import uuid4
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.embeddings import embed_texts, vector_to_pgvector
from app.database import get_supabase_client
from app.pdf_processing import extract_pdf_pages, chunk_pdf_pages
from fastapi import Depends
# from app.auth import get_current_user

router = APIRouter(prefix="/documents", tags=["Documents"])

MAX_FILE_SIZE = 10 * 1024 * 1024

BUCKET_NAME = "documents"


@router.post("/upload", status_code=201)
async def upload_document(file: UploadFile = File(...)):

    # 1. Validate filename
    original_filename = file.filename or ""

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    # 2. Read file with size limit
    pdf_bytes = await file.read(MAX_FILE_SIZE + 1)

    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if len(pdf_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413, detail="PDF exceeds the 10 MB upload limit"
        )

    # 3. Validate PDF signature
    if not pdf_bytes.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="Invalid PDF file")

    # 4. Extract PDF text
    try:
        pages = extract_pdf_pages(pdf_bytes)

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception:
        raise HTTPException(status_code=400, detail="Unable to process this PDF")

    # 5. Generate chunks
    chunks = chunk_pdf_pages(pages)

    # Generate one embedding for each text chunk.
    embedding_vectors = embed_texts(
        [chunk["content"] for chunk in chunks], task_type="RETRIEVAL_DOCUMENT"
    )

    # Attach the corresponding embedding to each chunk.
    for chunk, embedding in zip(chunks, embedding_vectors):
        chunk["embedding"] = vector_to_pgvector(embedding)

    if not chunks:
        raise HTTPException(status_code=400, detail="No readable text found in PDF")

    # 6. Generate document ID
    document_id = str(uuid4())

    safe_filename = re.sub(
        r"[^A-Za-z0-9._-]", "_", Path(original_filename.replace("\\", "/")).name
    )

    storage_path = f"{document_id}/{safe_filename}"

    supabase = get_supabase_client()

    storage_uploaded = False
    document_saved = False

    try:

        # 7. Upload original PDF to Supabase Storage
        supabase.storage.from_(BUCKET_NAME).upload(
            storage_path,
            pdf_bytes,
            file_options={"content-type": "application/pdf", "upsert": "false"},
        )

        storage_uploaded = True

        # 8. Insert document metadata
        document_record = {
            "document_id": document_id,
            # "user_id": str(current_user.id),
            "filename": safe_filename,
            "storage_path": storage_path,
            "content_type": "application/pdf",
            "file_size_bytes": len(pdf_bytes),
            "page_count": len(pages),
            "chunk_count": len(chunks),
            "status": "processed",
        }

        supabase.table("documents").insert(document_record).execute()

        document_saved = True

        # 9. Prepare chunk records
        chunk_records = []

        for chunk in chunks:

            chunk_records.append(
                {
                    "document_id": document_id,
                    "chunk_index": chunk["chunk_index"],
                    "page_number": chunk["page_number"],
                    "content": chunk["content"],
                    "embedding": chunk["embedding"],
                }
            )

        # 10. Insert chunks in batches
        for start in range(0, len(chunk_records), 100):

            batch = chunk_records[start : start + 100]

            supabase.table("document_chunks").insert(batch).execute()

    except Exception:

        # Attempt cleanup if something fails
        try:

            if document_saved:

                supabase.table("documents").delete().eq("id", document_id).execute()

            if storage_uploaded:

                supabase.storage.from_(BUCKET_NAME).remove([storage_path])

        except Exception:
            pass
        
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500, detail="Document could not be saved. Please try again.{str(exc)}"
        )

    # 11. Return successful response
    return {
        "message": "Document uploaded successfully",
        "document": {
            "document_id": document_id,
            "filename": safe_filename,
            "page_count": len(pages),
            "chunk_count": len(chunks),
            "file_size_bytes": len(pdf_bytes),
            "status": "processed",
        },
    }
