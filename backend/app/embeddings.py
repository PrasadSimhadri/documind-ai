import os

from dotenv import load_dotenv
from pathlib import Path
from google import genai
from google.genai import types

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH)

MODEL_NAME = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001")

EMBEDDING_DIMENSIONS = 768

_client = None


def get_gemini_client():
    global _client

    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is missing from backend/.env")

        _client = genai.Client(api_key=api_key)

    return _client


def embed_texts(texts: list[str], task_type: str) -> list[list[float]]:
    """
    Convert a list of text strings into Gemini embeddings.

    task_type:
      RETRIEVAL_DOCUMENT - text being stored in the database
      RETRIEVAL_QUERY    - a user's search question
    """

    if not texts:
        return []

    all_embeddings = []

    # Process in batches to avoid sending too many inputs at once.
    batch_size = 100
    client = get_gemini_client()

    for start in range(0, len(texts), batch_size):
        batch = texts[start : start + batch_size]

        response = client.models.embed_content(
            model=MODEL_NAME,
            contents=batch,
            config=types.EmbedContentConfig(
                task_type=task_type, output_dimensionality=EMBEDDING_DIMENSIONS
            ),
        )

        if not response.embeddings:
            raise RuntimeError("Gemini returned no embeddings")

        if len(response.embeddings) != len(batch):
            raise RuntimeError("Gemini returned an unexpected number of embeddings")

        for item in response.embeddings:
            values = item.values

            if len(values) != EMBEDDING_DIMENSIONS:
                raise RuntimeError(
                    f"Expected {EMBEDDING_DIMENSIONS} dimensions, "
                    f"received {len(values)}"
                )

            all_embeddings.append(values)

    return all_embeddings


def vector_to_pgvector(values: list[float]) -> str:
    """
    Convert a Python list into pgvector's text representation.
    Example: [0.12, -0.34, 0.56]
    """

    return "[" + ",".join(str(float(value)) for value in values) + "]"
