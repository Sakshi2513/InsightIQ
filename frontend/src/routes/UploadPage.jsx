// src/routes/UploadPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { apiRequest } from "../api/apiClient";
import toast from "react-hot-toast";

export default function UploadPage() {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [datasetMeta, setDatasetMeta] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Only CSV files are allowed!");
      setError("Please upload a valid CSV file.");
      return;
    }

    setLoading(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const data = await apiRequest("/api/upload", {
        method: "POST",
        body: formData,
      });
      setDatasetMeta(data);
      toast.success("Dataset uploaded and processed successfully!");
    } catch (err) {
      setError(err.message || "Failed to upload dataset.");
      toast.error(err.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <section className="page upload-page">
      <header className="page-header">
        <h2 className="page-heading">Upload Dataset</h2>
        <p className="page-description">
          Upload your raw CSV dataset. InsightIQ will automatically clean, validate, and profile the attributes.
        </p>
      </header>

      {!datasetMeta ? (
        <div 
          className={`upload-zone ${dragActive ? "drag-active" : ""}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          style={{
            border: "2px dashed var(--card-border)",
            borderRadius: "1rem",
            padding: "3rem 1.5rem",
            textAlign: "center",
            background: "rgba(0, 0, 0, 0.1)",
            cursor: "pointer",
            transition: "all 0.3s ease",
            borderColor: dragActive ? "var(--accent-primary)" : "var(--card-border)",
            boxShadow: dragActive ? "0 0 15px var(--accent-glow)" : "none"
          }}
          onClick={() => document.getElementById("file-input").click()}
        >
          <input 
            id="file-input"
            type="file"
            accept=".csv"
            style={{ display: "none" }}
            onChange={handleChange}
          />
          
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
              <Loader2 className="animate-spin" size={48} color="var(--accent-primary)" />
              <p style={{ fontWeight: 500 }}>Analyzing & Profiling Dataset Structure...</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
              <div style={{
                background: "var(--card-glass)",
                padding: "1rem",
                borderRadius: "50%",
                border: "1px solid var(--card-border)"
              }}>
                <Upload size={32} color="var(--accent-primary)" />
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: "1.1rem" }}>Drag and drop your CSV file here</p>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.25rem" }}>
                  or click to browse your computer
                </p>
              </div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                Max file size: 50MB (CSV only)
              </span>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div className="glass-card" style={{
            background: "rgba(16, 185, 129, 0.05)",
            border: "1px solid rgba(16, 185, 129, 0.2)",
            borderRadius: "0.75rem",
            padding: "1.25rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem"
          }}>
            <CheckCircle2 color="var(--success)" size={24} />
            <div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 600, color: "var(--text-primary)" }}>
                Dataset Loaded Successfully
              </h3>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                Table Name: <strong>{datasetMeta.table_name}</strong> | Rows: <strong>{datasetMeta.row_count}</strong>
              </p>
            </div>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "0.75rem" }}>Column Attributes Profile</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Column Name</th>
                    <th>Type</th>
                    <th>Auto-Detected Role</th>
                  </tr>
                </thead>
                <tbody>
                  {datasetMeta.columns.map((col, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{col}</td>
                      <td>
                        <span style={{
                          background: "var(--card-glass)",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "0.25rem",
                          fontSize: "0.8rem",
                          border: "1px solid var(--card-border)"
                        }}>
                          {col.toUpperCase().includes("SALES") || col.toUpperCase().includes("PRICE") ? "FLOAT" : "VARCHAR"}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          background: col.toUpperCase().includes("SALES") ? "rgba(59, 130, 246, 0.15)" : "rgba(139, 92, 246, 0.15)",
                          color: col.toUpperCase().includes("SALES") ? "#60a5fa" : "#c084fc",
                          padding: "0.2rem 0.5rem",
                          borderRadius: "0.25rem",
                          fontSize: "0.8rem",
                          fontWeight: 600
                        }}>
                          {col.toUpperCase().includes("SALES") ? "Measure" : "Dimension"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
            <button onClick={() => navigate("/dashboard")} style={{ flex: 1 }}>
              View Dashboard <ArrowRight size={16} />
            </button>
            <button onClick={() => navigate("/chat")} style={{ flex: 1, background: "var(--card-glass)", border: "1px solid var(--card-border)", color: "var(--text-primary)" }}>
              Ask Questions in Chat <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          background: "rgba(239, 68, 68, 0.05)",
          border: "1px solid rgba(239, 68, 68, 0.2)",
          borderRadius: "0.75rem",
          padding: "1rem",
          marginTop: "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem"
        }}>
          <AlertCircle color="var(--danger)" size={20} />
          <p style={{ color: "var(--text-primary)", fontSize: "0.9rem" }}>{error}</p>
        </div>
      )}
    </section>
  );
}
