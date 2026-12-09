
import { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Summarize() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSummarize = async () => {
    if (!text.trim()) {
      setError("Please enter some text to summarize.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSummary("");

      const response = await fetch(`${API_BASE_URL}/summarize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to summarize text.");
      }

      setSummary(data.summary || data.data?.summary || "");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold">Text Summarizer</h2>
        <p className="text-muted">
          Convert lengthy study materials into clear, concise summaries.
        </p>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">
          <label className="form-label fw-semibold">
            Enter your study text
          </label>

          <textarea
            className="form-control"
            rows="8"
            placeholder="Paste your notes or study materials here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="d-flex justify-content-between align-items-center mt-3">
            <small className="text-muted">
              Characters: {text.length}
            </small>

            <button
              className="btn btn-primary px-4"
              onClick={handleSummarize}
              disabled={loading}
            >
              {loading ? "Summarizing..." : "Summarize Text"}
            </button>
          </div>

          {error && (
            <div className="alert alert-danger mt-3 mb-0">
              {error}
            </div>
          )}
        </div>
      </div>

      {summary && (
        <div className="card border-0 shadow-sm rounded-4 mt-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3">Your Summary</h5>
            <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
              {summary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Summarize;
