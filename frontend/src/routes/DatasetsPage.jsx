// src/routes/DatasetsPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { Database, Loader2, AlertCircle, Layers, Clock, Hash } from "lucide-react";

export default function DatasetsPage() {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/datasets")
      .then((data) => {
        const list = Array.isArray(data) ? data : data.datasets || [];
        setDatasets(list);
      })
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
    <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <h2 className="page-heading">Datasets</h2>
        <p className="page-description">All uploaded datasets and their metadata at a glance.</p>
      </header>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--danger)" }}>
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      {datasets.length === 0 && !error ? (
        <div className="page" style={{ textAlign: "center", padding: "3rem" }}>
          <Database size={48} color="var(--text-secondary)" style={{ margin: "0 auto 1rem" }} />
          <h3 style={{ color: "var(--text-primary)", fontFamily: "Outfit, sans-serif" }}>No Datasets Yet</h3>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>Upload a CSV file to get started with your analysis.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "1rem" }}>
          {datasets.map((ds, idx) => (
            <div
              key={ds.table_name || idx}
              className="page"
              style={{
                marginBottom: 0,
                animation: `fadeInUp 0.4s ${idx * 0.06}s both`,
                cursor: "default"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                <div style={{
                  background: "rgba(59, 130, 246, 0.12)",
                  borderRadius: "0.5rem",
                  padding: "0.6rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <Layers size={20} color="#3b82f6" />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    {ds.dataset_name || ds.table_name}
                  </h3>
                  <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                    Table: <code style={{ fontSize: "0.78rem", color: "var(--accent-primary)" }}>{ds.table_name}</code>
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Hash size={14} color="var(--text-secondary)" />
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    <strong style={{ color: "var(--text-primary)" }}>{new Intl.NumberFormat().format(ds.row_count || 0)}</strong> rows
                  </span>
                </div>
                {ds.created_at && (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <Clock size={14} color="var(--text-secondary)" />
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      {new Date(ds.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                )}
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
