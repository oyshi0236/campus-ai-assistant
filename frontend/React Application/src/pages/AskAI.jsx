
import { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function AskAI() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAsk = async () => {
    if (!question.trim()) {
      setError("Please enter your question.");
      return;
    }

    if (question.length > 2000) {
      setError("Question must not exceed 2000 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnswer("");

      const response = await fetch(
        `${API_BASE_URL}/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            question: question.trim()
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to generate AI response."
        );
      }

      setAnswer(result.data.answer);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <h2>Ask AI</h2>

      <textarea
        className="form-control my-3"
        rows="5"
        maxLength={2000}
        placeholder="Ask your academic question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <p>{question.length}/2000 characters</p>

      <button
        className="btn btn-primary"
        onClick={handleAsk}
        disabled={loading}
      >
        {loading ? "Generating Answer..." : "Ask AI"}
      </button>

      {error && (
        <div className="alert alert-danger mt-3">
          {error}
        </div>
      )}

      {answer && (
        <div className="mt-4">
          <h4>AI Answer</h4>
          <div className="border rounded p-3">
            <p style={{ whiteSpace: "pre-wrap" }}>
              {answer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AskAI;
