
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [apiMessage, setApiMessage] = useState("");

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await fetch("http://localhost:8000/health");

        if (!response.ok) {
          throw new Error("Backend request failed");
        }

        const data = await response.json();

        setBackendStatus(data.status);
        setApiMessage(data.application);
      } catch (error) {
        setBackendStatus("Unavailable");
        setApiMessage("Could not connect to backend");
      }
    }

    checkBackend();
  }, []);

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>DocuMind.</h2>
        <p className="sidebar-label">WORKSPACE</p>

        <nav>
          <div className="nav-item active">Dashboard</div>
          <div className="nav-item">My Documents</div>
          <div className="nav-item">AI Assistant</div>
          <div className="nav-item">Settings</div>
        </nav>

        <div className="sidebar-footer">
          AI-powered document intelligence
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / Dashboard</span>
          <span className="user-avatar">U</span>
        </header>

        <section className="welcome">
          <p className="eyebrow">YOUR KNOWLEDGE WORKSPACE</p>
          <h1>Welcome to DocuMind.</h1>
          <p>
            Your documents, your knowledge, all in one place.
          </p>
        </section>

        <section className="status-card">
          <div>
            <h3>Backend Connection</h3>
            <p>FastAPI server health check</p>
          </div>

          <div className="status">
            <span className={
              backendStatus === "healthy"
                ? "status-dot online"
                : "status-dot offline"
            }></span>

            {backendStatus}
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="info-card">
            <h3>My Documents</h3>
            <p className="number">0</p>
            <p>Uploaded documents</p>
          </div>

          <div className="info-card">
            <h3>AI Conversations</h3>
            <p className="number">0</p>
            <p>Questions answered</p>
          </div>

          <div className="info-card">
            <h3>System Status</h3>
            <p className="number">
              {backendStatus === "healthy" ? "Online" : "Offline"}
            </p>
            <p>{apiMessage}</p>
          </div>
        </section>

        <section className="empty-state">
          <div className="empty-icon">PDF</div>
          <h2>Your knowledge starts here.</h2>
          <p>
            Upload your first document to start building
            your personal knowledge library.
          </p>
          <button disabled>Upload documents — Coming soon</button>
        </section>
      </main>
    </div>
  );
}

export default App;
