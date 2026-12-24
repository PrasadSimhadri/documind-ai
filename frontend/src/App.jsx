import { useState, useEffect } from "react";
import { uploadDocument, askQuestion } from "./services/api";
// import { supabase } from "./lib/supabase";
// import Auth from "./components/Auth";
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

      // Inspect the exact backend response.
      console.log("Upload response:", result);

      const uploadedDocument = result.document;

      if (!uploadedDocument?.document_id) {
        throw new Error(
          "Upload succeeded, but the document ID is missing."
        );
      }

      setDocument(uploadedDocument);

      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleAsk(event) {
    event.preventDefault();

    if (!document?.document_id) {
      setError("Please upload a PDF before asking a question.");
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
      const result = await askQuestion(
        document.document_id,
        question.trim(),
        5
      );

      console.log("Question response:", result);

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
        {/* <div className="header-actions">
          <span className="user-email">
            {session.user.email}
          </span>

          <button
            className="signout-button"
            onClick={async () => {
              const { error } = await supabase.auth.signOut();

              if (error) {
                console.error("Logout failed:", error.message);
              }
            }}
          >
            Sign out
          </button>
        </div> */}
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

// function App() {
//   const [session, setSession] = useState(null);
//   const [checkingSession, setCheckingSession] = useState(true);

//   useEffect(() => {
//     let mounted = true;

//     async function loadSession() {
//       const { data, error } = await supabase.auth.getSession();

//       if (mounted) {
//         if (error) {
//           console.error(error.message);
//         }

//         setSession(data.session);
//         setCheckingSession(false);
//       }
//     }

//     loadSession();

//     const {
//       data: { subscription },
//     } = supabase.auth.onAuthStateChange(
//       (_event, newSession) => {
//         setSession(newSession);
//         setCheckingSession(false);
//       }
//     );

//     return () => {
//       mounted = false;
//       subscription.unsubscribe();
//     };
//   }, []);

//   if (checkingSession) {
//     return (
//       <div className="loading-screen">
//         <p>Opening your workspace...</p>
//       </div>
//     );
//   }

//   if (!session) {
//     return <Auth />;
//   }

//   return <Dashboard session={session} />;
// }

export default App;