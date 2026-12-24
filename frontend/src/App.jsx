
import { useState } from "react";
import { uploadDocument, askQuestion } from "./services/api";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [document, setDocument] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [asking, setAsking] = useState(false);

  const [error, setError] = useState("");

  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      setError("Please select a PDF first.");
      return;
    }

    setUploading(true);
    setError("");
    setDocument(null);
    setAnswer(null);

    try {
      const result = await uploadDocument(file);

      console.log("Upload response:", result);

      setDocument(result.document);
      setQuestion("");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleAsk(event) {
    event.preventDefault();

    if (!document) {
      setError("Upload a document first.");
      return;
    }

    if (!question.trim()) {
      setError("Enter a question.");
      return;
    }

    setAsking(true);
    setError("");
    setAnswer(null);

    try {
      const documentId = document.id;

      const result = await askQuestion(
        documentId,
        question.trim(),
        5
      );

      setAnswer(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-icon">D</span>
          <h1>DocuMind</h1>
        </div>

        <p>AI-powered document intelligence</p>
      </header>

      <main className="container">
        <section className="hero">
          <h2>Understand your documents.</h2>
          <p>
            Upload a PDF and ask questions.
            Get answers grounded in your document.
          </p>
        </section>

        <section className="panel">
          <h3>Upload your document</h3>

          <form onSubmit={handleUpload}>
            <label className="upload-area">
              <span className="upload-icon">↑</span>

              <strong>
                {file ? file.name : "Choose a PDF document"}
              </strong>

              <span>PDF files only · Maximum 10 MB</span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) => {
                  setFile(event.target.files[0] || null);
                  setError("");
                }}
              />
            </label>

            <button
              type="submit"
              disabled={!file || uploading}
            >
              {uploading ? "Processing PDF..." : "Upload PDF"}
            </button>
          </form>
        </section>

        {document && (
          <section className="panel document-panel">
            <h3>Uploaded document</h3>

            <div className="document-info">
              <span className="pdf-icon">PDF</span>

              <div>
                <strong>{document.filename}</strong>
                <p>
                  {document.page_count ?? "—"} pages ·{" "}
                  {document.chunk_count ?? "—"} chunks
                </p>
              </div>
            </div>
          </section>
        )}

        {document && (
          <section className="panel">
            <h3>Ask your document</h3>

            <form onSubmit={handleAsk}>
              <textarea
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                placeholder="Example: What are the eight planets in this document?"
                rows="3"
              />

              <button
                type="submit"
                disabled={!question.trim() || asking}
              >
                {asking ? "Generating answer..." : "Ask question"}
              </button>
            </form>
          </section>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {answer && (
          <section className="panel answer-panel">
            <h3>Answer</h3>

            <p className="answer-text">
              {answer.answer}
            </p>

            <div className="sources">
              <h4>Sources from your document</h4>

              {answer.sources?.length > 0 ? (
                answer.sources.map((source) => (
                  <div
                    className="source-item"
                    key={source.chunk_id}
                  >
                    <strong>
                      Page {source.page_number}
                    </strong>

                    <p>{source.content_preview}</p>

                    <small>
                      Similarity:{" "}
                      {Number(source.similarity).toFixed(3)}
                    </small>
                  </div>
                ))
              ) : (
                <p>No source chunks were returned.</p>
              )}
            </div>
          </section>
        )}
      </main>

      <footer>
        DocuMind · AI-powered document Q&A
      </footer>
    </div>
  );
}

export default App;
