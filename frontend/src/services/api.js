
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// Upload a PDF document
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

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "PDF upload failed");
    }

    return data;
}

// Ask a question about an uploaded document
export async function askQuestion(
    documentId,
    question,
    matchCount = 5
) {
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

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to answer question");
    }

    return data;
}
