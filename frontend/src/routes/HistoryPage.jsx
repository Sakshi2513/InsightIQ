// src/routes/HistoryPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { History, Loader2, AlertCircle, MessageSquare, Code2, Clock } from "lucide-react";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/history")
      .then(data => setHistory(Array.isArray(data) ? data : []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
        <Loader2 className="animate-spin" size={36} color="var(--accent-primary)" />
      </section>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <h2 className="page-heading">Query History</h2>
        <p className="page-description">A timeline of all past questions and generated SQL queries.</p>
      </header>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--danger)" }}>
          <AlertCircle size={20} /> <p>{error}</p>
        </div>
      )}

      {history.length === 0 && !error ? (
        <div className="page" style={{ textAlign: "center", padding: "3rem" }}>
          <History size={48} color="var(--text-secondary)" style={{ margin: "0 auto 1rem" }} />
          <h3 style={{ color: "var(--text-primary)", fontFamily: "Outfit, sans-serif" }}>No History Yet</h3>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>Ask a question in the Chat to start building history.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {history.map((entry, idx) => (
            <div
              key={entry.id || idx}
              className="page"
              style={{
                marginBottom: 0,
                animation: `fadeInUp 0.35s ${idx * 0.04}s both`,
                padding: "1.25rem 1.5rem"
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                {/* Timeline dot */}
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "rgba(59, 130, 246, 0.12)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                }}>
                  <MessageSquare size={16} color="#3b82f6" />
                </div>

                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.35rem" }}>
                    {entry.question || "Untitled query"}
                  </p>

                  {entry.sql_query && (
                    <details style={{ cursor: "pointer", marginTop: "0.25rem" }}>
                      <summary style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                        <Code2 size={13} /> View SQL
                      </summary>
                      <pre style={{
                        background: "rgba(0,0,0,0.25)",
                        border: "1px solid var(--card-border)",
                        borderRadius: "0.5rem",
                        padding: "0.65rem 0.85rem",
                        marginTop: "0.4rem",
                        fontSize: "0.8rem",
                        overflow: "auto",
                        color: "#a5b4fc",
                        fontFamily: "monospace",
                        whiteSpace: "pre-wrap"
                      }}>{entry.sql_query}</pre>
                    </details>
                  )}

                  {entry.created_at && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginTop: "0.5rem" }}>
                      <Clock size={12} color="var(--text-secondary)" />
                      <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                        {new Date(entry.created_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </section>
  );
}
