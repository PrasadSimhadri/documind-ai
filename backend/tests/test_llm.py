from unittest.mock import MagicMock, patch

from app.llm import generate_document_answer


def test_generate_document_answer():

    chunks = [
        {
            "page_number": 2,
            "content": "Neural networks learn patterns from training data.",
        },
        {
            "page_number": 3,
            "content": "Deep learning uses multiple neural network layers.",
        },
    ]

    mock_response = MagicMock()
    mock_response.text = "Neural networks learn patterns from training data. [Page 2]"

    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = mock_response

    with patch("app.llm.get_gemini_client", return_value=mock_client):
        answer = generate_document_answer("How do neural networks learn?", chunks)

    assert "training data" in answer
    assert "[Page 2]" in answer

    mock_client.models.generate_content.assert_called_once()


def test_empty_chunks_return_fallback():

    answer = generate_document_answer("What is machine learning?", [])

    assert "couldn't find relevant information" in answer
