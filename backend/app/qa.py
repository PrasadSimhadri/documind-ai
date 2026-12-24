from uuid import UUID

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from fastapi import Depends
# from app.auth import get_current_user
from app.database import get_supabase_client
from app.embeddings import embed_texts, vector_to_pgvector
from app.llm import generate_document_answer

router = APIRouter(prefix="/documents", tags=["Document Q&A"])


class QuestionRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1000)

    match_count: int = Field(default=5, ge=1, le=10)


@router.post("/{document_id}/ask")
def ask_document(
    document_id: UUID, request: QuestionRequest):

    try:
        supabase = get_supabase_client()

        # STEP 1: Verify that the document exists.
        document_result = (
            supabase.table("documents")
            .select("document_id, filename")
            .eq("document_id", str(document_id))
            # .eq("user_id", str(current_user.id))
            .limit(1)
            .execute()
        )

        if not document_result.data:
            raise HTTPException(status_code=404, detail="Document not found")

        # STEP 2: Convert the question into an embedding.
        query_embedding = embed_texts([request.question], task_type="RETRIEVAL_QUERY")[
            0
        ]

        query_vector = vector_to_pgvector(query_embedding)

        # STEP 3: Retrieve relevant PDF chunks.
        search_result = supabase.rpc(
            "match_document_chunks",
            {
                "query_embedding": query_vector,
                "match_count": request.match_count,
                "filter_document_id": str(document_id),
            },
        ).execute()

        retrieved_chunks = search_result.data or []

        # STEP 4: Handle documents without usable matches.
        if not retrieved_chunks:
            return {
                "document_id": str(document_id),
                "filename": document_result.data[0]["filename"],
                "question": request.question,
                "answer": (
                    "I couldn't find relevant information "
                    "in this document to answer your question."
                ),
                "sources": [],
            }

        # STEP 5: Ask Gemini to generate an answer.
        answer = generate_document_answer(request.question, retrieved_chunks)

        # STEP 6: Prepare source references.
        sources = []
        seen_chunks = set()

        for chunk in retrieved_chunks:

            chunk_id = chunk["chunk_id"]

            if chunk_id in seen_chunks:
                continue

            seen_chunks.add(chunk_id)

            sources.append(
                {
                    "chunk_id": chunk_id,
                    "page_number": chunk["page_number"],
                    "similarity": chunk["similarity"],
                    "content_preview": chunk["content"][:250],
                }
            )

        # STEP 7: Return the final result.
        return {
            "document_id": str(document_id),
            "filename": document_result.data[0]["filename"],
            "question": request.question,
            "answer": answer,
            "sources": sources,
        }

    except HTTPException:
        raise

    # except Exception as error:
    #     print(f"Document Q&A failed: {error}")

    #     raise HTTPException(status_code=500, detail="Unable to generate an answer")

    except Exception as error:
        import traceback

        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Unable to generate an answer")
