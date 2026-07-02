// src/routes/SummaryPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { FileText, Loader2, AlertCircle, BarChart, Calendar, Layers } from "lucide-react";

export default function SummaryPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/summary")
      .then((data) => setSummary(data))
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
    <section className="page summary-page">
      <header className="page-header">
        <h2 className="page-heading">Dataset Summary</h2>
        <p className="page-description">Overview analysis of rows, columns, and data attribute distributions.</p>
      </header>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--danger)", marginBottom: "1rem" }}>
          <AlertCircle size={16} /> <p>{error}</p>
        </div>
      )}

      {summary && !summary.error ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{
            background: "var(--card-glass)",
            border: "1px solid var(--card-border)",
            borderRadius: "0.75rem",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FileText size={18} color="var(--accent-primary)" />
              <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Active Table Summary</h3>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
              <div>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>Table Reference</p>
                <p style={{ fontSize: "1rem", fontWeight: 600, color: "var(--accent-primary)" }}>{summary.table_name}</p>
              </div>
              <div>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>Row Count</p>
                <p style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)" }}>{new Intl.NumberFormat().format(summary.row_count)}</p>
              </div>
              <div>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>Total Columns</p>
                <p style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)" }}>{summary.column_count}</p>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            <div style={{ background: "rgba(59,130,246,0.03)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#3b82f6", marginBottom: "0.5rem" }}>
                <BarChart size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Numeric Columns</span>
              </div>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>{summary.numeric_columns}</p>
              <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>Suitable for aggregations, sums, and line graphs.</p>
            </div>
            
            <div style={{ background: "rgba(139,92,246,0.03)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#8b5cf6", marginBottom: "0.5rem" }}>
                <Layers size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Categorical Columns</span>
              </div>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>{summary.categorical_columns}</p>
              <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>Suitable for grouping, segmentation, and breakdowns.</p>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ color: "var(--text-secondary)" }}>No active dataset summary found. Please upload a dataset first.</p>
        </div>
      )}
    </section>
  );
}
