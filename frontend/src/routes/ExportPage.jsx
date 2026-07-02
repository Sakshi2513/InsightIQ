// src/routes/ExportPage.jsx
import React, { useState } from "react";
import { Download, FileSpreadsheet, FileText, CheckCircle2 } from "lucide-react";

export default function ExportPage() {
  const [downloading, setDownloading] = useState("");
  const [success, setSuccess] = useState("");
  const base = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

  const handleDownload = async (format) => {
    setDownloading(format);
    setSuccess("");
    try {
      const url = `${base}/api/export/${format}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = format === "csv" ? "insightiq_export.csv" : "insightiq_export.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setSuccess(format);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading("");
    }
  };

  const formats = [
    {
      id: "csv",
      title: "CSV Format",
      desc: "Comma-separated values. Compatible with Excel, Google Sheets, and all data tools.",
      icon: FileText,
      color: "#10b981"
    },
    {
      id: "excel",
      title: "Excel Format",
      desc: "XLSX spreadsheet file. Ideal for pivot tables, formatting, and sharing.",
      icon: FileSpreadsheet,
      color: "#3b82f6"
    }
  ];

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <h2 className="page-heading">Export Center</h2>
        <p className="page-description">Download your active dataset in the format of your choice.</p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem" }}>
        {formats.map((fmt) => {
          const Icon = fmt.icon;
          const isLoading = downloading === fmt.id;
          const isDone = success === fmt.id;
          return (
            <div
              key={fmt.id}
              className="page"
              style={{
                marginBottom: 0,
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                transition: "border-color 0.3s, transform 0.2s",
                cursor: "pointer"
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = fmt.color + "55"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--card-border)"; e.currentTarget.style.transform = "translateY(0)"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{
                  background: `${fmt.color}15`,
                  borderRadius: "0.5rem",
                  padding: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <Icon size={24} color={fmt.color} />
                </div>
                <div>
                  <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.15rem", fontWeight: 600, color: "var(--text-primary)" }}>{fmt.title}</h3>
                </div>
              </div>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.6 }}>{fmt.desc}</p>

              <button
                onClick={() => handleDownload(fmt.id)}
                disabled={isLoading}
                style={{
                  marginTop: "auto",
                  width: "100%",
                  padding: "0.75rem",
                  background: isDone ? "rgba(16, 185, 129, 0.15)" : undefined,
                  border: isDone ? "1px solid rgba(16, 185, 129, 0.3)" : undefined,
                  color: isDone ? "#10b981" : "#fff"
                }}
              >
                {isLoading ? (
                  <>Downloading...</>
                ) : isDone ? (
                  <><CheckCircle2 size={16} /> Downloaded</>
                ) : (
                  <><Download size={16} /> Download {fmt.title}</>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
