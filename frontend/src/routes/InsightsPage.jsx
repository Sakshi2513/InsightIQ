// src/routes/InsightsPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { Lightbulb, AlertCircle, Loader2 } from "lucide-react";

export default function InsightsPage() {
  const [insights, setInsights] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/insights")
      .then((data) => setInsights(data.insights || []))
      .catch((e) => setError(e.message))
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
    <section className="page insights-page">
      <header className="page-header">
        <h2 className="page-heading">AI Business Insights</h2>
        <p className="page-description">Automated key insights, trends, and opportunities detected in the active dataset.</p>
      </header>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--danger)", marginBottom: "1rem" }}>
          <AlertCircle size={16} /> <p>{error}</p>
        </div>
      )}

      {insights.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ color: "var(--text-secondary)" }}>No automatic insights could be derived. Make sure you have uploaded a valid dataset.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {insights.map((ins, i) => (
            <div
              key={i}
              style={{
                background: "var(--card-glass)",
                border: "1px solid var(--card-border)",
                borderRadius: "0.75rem",
                padding: "1.25rem",
                display: "flex",
                gap: "1rem",
                alignItems: "flex-start",
                animation: `fadeInUp 0.4s ${i * 0.05}s both`
              }}
            >
              <div style={{
                background: "rgba(234, 179, 8, 0.12)",
                borderRadius: "50%",
                padding: "0.5rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <Lightbulb size={18} color="#eab308" />
              </div>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.6, color: "var(--text-primary)" }}>{ins}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
