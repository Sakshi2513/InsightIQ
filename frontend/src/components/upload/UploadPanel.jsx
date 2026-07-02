import React, { useState } from "react";

export default function UploadPanel() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const onFileSelect = (e) => {
        setError("");
        setSuccess("");
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    // ---------- NEW: proper multipart upload ----------
    const handleUpload = async (e) => {
        e?.preventDefault?.();
        if (!selectedFile) {
            setError("Please choose a file first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedFile); // key must be "file"

        try {
            const apiBase = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
            console.log("API base:", apiBase);
            console.log("Uploading to:", `${apiBase}/api/upload`);
            const response = await fetch(`${apiBase}/api/upload`, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || "Upload failed");
            }

            const data = await response.json();
            setSuccess(`✅ ${data.message} – ${data.row_count} rows`);
        } catch (e) {
            console.error(e);
            setError(`❌ ${e.message}`);
        }
    };
    // ---------- END NEW ----------

    return (
        <div style={{
            background: "rgba(31, 41, 55, 0.6)",
            border: "1px dashed rgba(255, 255, 255, 0.15)",
            borderRadius: "12px",
            padding: "1.5rem",
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
            textAlign: "center",
            backdropFilter: "blur(8px)"
        }}>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#9ca3af" }}>
                Select a CSV dataset file to import into InsightIQ
            </p>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
                <input 
                    type="file" 
                    accept=".csv" 
                    onChange={onFileSelect} 
                    style={{
                        background: "rgba(17, 24, 39, 0.8)",
                        color: "#fff",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        padding: "0.5rem 0.75rem",
                        borderRadius: "8px",
                        fontSize: "0.85rem",
                        cursor: "pointer"
                    }}
                />
                <button 
                    type="button" 
                    onClick={handleUpload}
                    style={{
                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        color: "#fff",
                        border: "none",
                        padding: "0.6rem 1.25rem",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "0.85rem",
                        cursor: "pointer",
                        boxShadow: "0 4px 6px -1px rgba(16, 185, 129, 0.2)",
                        transition: "all 0.2s ease"
                    }}
                >
                    Upload File
                </button>
            </div>
            {error && <p style={{ margin: 0, color: "#f87171", fontSize: "0.85rem", fontWeight: "500" }}>{error}</p>}
            {success && <p style={{ margin: 0, color: "#34d399", fontSize: "0.85rem", fontWeight: "500" }}>{success}</p>}
        </div>
    );
}
