from uuid import UUID
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.database import get_supabase_client
from app.embeddings import embed_texts, vector_to_pgvector

router = APIRouter(prefix="/documents", tags=["Document Search"])


class SearchRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1000)
    match_count: int = Field(default=5, ge=1, le=20)


@router.post("/{document_id}/search")
def search_document(document_id: UUID, request: SearchRequest):

    try:
        # 1. Convert the user's question into an embedding.
        query_embedding = embed_texts([request.question], task_type="RETRIEVAL_QUERY")[
            0
        ]

        # 2. Convert it to pgvector's expected representation.
        query_vector = vector_to_pgvector(query_embedding)

        # 3. Connect to Supabase.
        supabase = get_supabase_client()

        # 4. Ask PostgreSQL to find the closest chunks.
        result = supabase.rpc(
            "match_document_chunks",
            {
                "query_embedding": query_vector,
                "match_count": request.match_count,
                "filter_document_id": str(document_id),
            },
        ).execute()

        matches = result.data or []

        return {
            "document_id": str(document_id),
            "question": request.question,
            "match_count": len(matches),
            "results": matches,
        }

    except Exception as error:
        print(f"Document search failed: {error}")

        raise HTTPException(status_code=500, detail="Unable to search document")
