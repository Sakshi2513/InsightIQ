// src/routes/ChartsPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
import { Loader2, BarChart3, AlertCircle } from "lucide-react";

const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#10b981", "#06b6d4", "#f43f5e", "#eab308"];

export default function ChartsPage() {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/charts/sales-by-country")
      .then((res) => {
        setData(res.data || []);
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

  const fmtCurrency = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);

  return (
    <section className="page charts-page">
      <header className="page-header">
        <h2 className="page-heading">Sales Visualization Breakdowns</h2>
        <p className="page-description">Regional revenue breakdowns mapped by country dimensions.</p>
      </header>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--danger)", marginBottom: "1rem" }}>
          <AlertCircle size={16} /> <p>{error}</p>
        </div>
      )}

      {data.length > 0 ? (
        <div style={{ background: "rgba(0,0,0,0.15)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
            <BarChart3 size={18} color="var(--accent-primary)" />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Sales by Country</h3>
          </div>
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="COUNTRY" tick={{ fill: "#9ca3af", fontSize: 11 }} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }}
                formatter={(v) => fmtCurrency(v)}
              />
              <Legend />
              <Bar dataKey="total_sales" name="Total Sales Revenue" radius={[4, 4, 0, 0]}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ color: "var(--text-secondary)" }}>No active chart data found. Please upload a dataset first.</p>
        </div>
      )}
    </section>
  );
}
