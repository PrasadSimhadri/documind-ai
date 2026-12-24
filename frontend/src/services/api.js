
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function parseResponse(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail || `Request failed (${response.status})`
        );
    }

    return data;
}

export async function uploadDocument(file) {
    const formData = new FormData();

    formData.append("file", file);

    const response = await fetch(
        `${API_BASE_URL}/documents/upload`,
        {
            method: "POST",
            body: formData,
        }
    );

    return parseResponse(response);
}

export async function askQuestion(
    documentId,
    question,
    matchCount = 5
) {
    if (!documentId) {
        throw new Error("Document ID is missing. Please upload the PDF again.");
    }

    const response = await fetch(
        `${API_BASE_URL}/documents/${documentId}/ask`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                question,
                match_count: matchCount,
            }),
        }
    );

    return parseResponse(response);
}
