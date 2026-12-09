
import { useEffect, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/history?limit=50`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load history."
        );
      }

      setHistory(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this chat?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/history/${id}`,
        {
          method: "DELETE"
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete history."
        );
      }

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError(err.message || "Unable to delete history.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Chat History</h2>
          <p className="text-muted mb-0">
            View your previous AI conversations.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={fetchHistory}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading chat history...</p>
      ) : history.length === 0 ? (
        <div className="alert alert-info">
          No chat history found.
        </div>
      ) : (
        <>
          <p className="text-muted">
            Showing {history.length} conversation(s).
          </p>

          {history.map((item) => (
            <div className="card mb-3" key={item.id}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start gap-3">
                  <div className="flex-grow-1">
                    <h5>Question</h5>

                    <p style={{ whiteSpace: "pre-wrap" }}>
                      {item.input}
                    </p>
                  </div>

                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                  >
                    {deletingId === item.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>

                <hr />

                <h5>AI Answer</h5>

                <p style={{ whiteSpace: "pre-wrap" }}>
                  {item.answer}
                </p>

                <small className="text-muted">
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default History;
