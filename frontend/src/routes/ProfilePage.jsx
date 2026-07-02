// src/routes/ProfilePage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { User, Database, Columns, HelpCircle, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/profile")
      .then(setProfile)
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
    <section className="page profile-page">
      <header className="page-header">
        <h2 className="page-heading">Dataset Profile</h2>
        <p className="page-description">Detailed profiling and information about the active dataset schema.</p>
      </header>

      {error && <p className="error-msg">{error}</p>}

      {profile && !profile.error ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Metadata Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                <Database size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Table Name</span>
              </div>
              <p style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--text-primary)", wordBreak: "break-all" }}>{profile.table_name}</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                <Columns size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Total Columns</span>
              </div>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>{profile.column_count}</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                <HelpCircle size={16} /> <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>Total Rows</span>
              </div>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>{new Intl.NumberFormat().format(profile.row_count)}</p>
            </div>
          </div>

          {/* Columns List */}
          <div>
            <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.15rem", fontWeight: 600, marginBottom: "0.75rem" }}>Dataset Schema Fields</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {profile.columns.map((col) => (
                <div
                  key={col}
                  style={{
                    background: "var(--card-glass)",
                    border: "1px solid var(--card-border)",
                    borderRadius: "2rem",
                    padding: "0.5rem 1rem",
                    fontSize: "0.85rem",
                    color: "var(--text-primary)",
                    fontWeight: 500
                  }}
                >
                  {col}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ color: "var(--text-secondary)" }}>No active dataset profiles found. Please upload a dataset first.</p>
        </div>
      )}
    </section>
  );
}
