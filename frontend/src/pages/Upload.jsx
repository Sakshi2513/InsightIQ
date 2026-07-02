import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Upload as UploadIcon, FileText, X, Sparkles } from "lucide-react";
import api from "../services/api";

const CSV_EXTENSION = ".csv";

function isCsvFile(selected) {
  if (!selected) return false;
  return selected.name.toLowerCase().endsWith(CSV_EXTENSION);
}

export default function Upload() {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [response, setResponse] = useState(null);
  const [errorResponse, setErrorResponse] = useState(null);

  const clearFile = () => {
    setFile(null);
    setResponse(null);
    setErrorResponse(null);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const selectFile = (selected) => {
    if (!selected) return;

    if (!isCsvFile(selected)) {
      toast.error("Invalid file. Please select a CSV file.");
      return;
    }

    setFile(selected);
    setResponse(null);
    setErrorResponse(null);
    setProgress(0);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    selectFile(e.dataTransfer.files?.[0]);
  }, []);

  const handleBrowse = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e) => {
    selectFile(e.target.files?.[0]);
  };

  const handleUpload = async () => {
    if (!file || uploading) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setProgress(0);
    setResponse(null);
    setErrorResponse(null);

    try {
      const res = await api.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          if (event.total) {
            setProgress(Math.round((event.loaded * 100) / event.total));
          }
        },
      });

      setResponse(res.data);
      toast.success("Upload successful!");
    } catch (err) {
      if (err.response) {
        setErrorResponse(err.response.data);
        const detail = err.response.data?.detail;
        toast.error(
          typeof detail === "string" ? detail : "Upload failed. Please try again."
        );
      } else {
        setErrorResponse({ error: err.message || "Network error" });
        toast.error("Network failure. Please check your connection and try again.");
      }
    } finally {
      setUploading(false);
    }
  };

  const uploadSuccess = response !== null;

  return (
    <section className="page upload-page">
      <header className="page-header">
        <h2 className="page-heading">Upload CSV</h2>
        <p className="page-description">
          Import your dataset to begin AI-powered analysis. Only CSV files are supported.
        </p>
      </header>

      <motion.div
        className="upload-card glass"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div
          className={`upload-dropzone${dragOver ? " upload-dropzone--active" : ""}${file ? " upload-dropzone--has-file" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={!file ? handleBrowse : undefined}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!file) handleBrowse();
            }
          }}
          aria-label="CSV file drop zone"
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            onChange={handleInputChange}
            className="upload-input-hidden"
            aria-hidden="true"
          />

          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div
                key="empty"
                className="upload-dropzone-content"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
              >
                <div className="upload-icon-wrap">
                  <UploadIcon size={28} strokeWidth={1.75} />
                </div>
                <p className="upload-dropzone-title">
                  Drag &amp; drop your CSV here
                </p>
                <p className="upload-dropzone-subtitle">
                  or click to browse files
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="selected"
                className="upload-file-info"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="upload-file-icon">
                  <FileText size={22} strokeWidth={1.75} />
                </div>
                <div className="upload-file-details">
                  <span className="upload-file-name">{file.name}</span>
                  <span className="upload-file-size">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
                {!uploading && (
                  <button
                    type="button"
                    className="upload-clear-btn"
                    onClick={clearFile}
                    aria-label="Remove selected file"
                  >
                    <X size={16} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {uploading && (
          <div className="upload-progress">
            <div className="upload-progress-header">
              <span>Uploading…</span>
              <span>{progress}%</span>
            </div>
            <div className="upload-progress-track">
              <motion.div
                className="upload-progress-bar"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>
        )}

        <div className="upload-actions">
          <button
            type="button"
            className="upload-btn upload-btn--primary"
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? "Uploading…" : "Upload CSV"}
          </button>

          {uploadSuccess && (
            <motion.button
              type="button"
              className="upload-btn upload-btn--secondary"
              onClick={() => navigate("/chat")}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Sparkles size={16} />
              Start AI Analysis
            </motion.button>
          )}
        </div>
      </motion.div>

      {(response || errorResponse) && (
        <motion.div
          className="upload-response glass"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <h3 className="upload-response-title">
            {response ? "Server Response" : "Error Response"}
          </h3>
          <pre className="upload-response-body">
            {JSON.stringify(response ?? errorResponse, null, 2)}
          </pre>
        </motion.div>
      )}
    </section>
  );
}
