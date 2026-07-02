// src/routes/KpiPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { DollarSign, ShoppingCart, TrendingUp, Globe, Package, Loader2 } from "lucide-react";

export default function KpiPage() {
  const [kpi, setKpi] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/kpi")
      .then(setKpi)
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
  const fmtNum = (n) => new Intl.NumberFormat("en-US").format(n || 0);

  return (
    <section className="page kpi-page">
      <header className="page-header">
        <h2 className="page-heading">Key Performance Indicators</h2>
        <p className="page-description">Automated metric evaluations compiled from your dataset attributes.</p>
      </header>

      {error && <p className="error-msg">{error}</p>}

      {kpi && !kpi.message ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem", marginTop: "1rem" }}>
          
          <div style={{ background: "var(--card-glass)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#3b82f6", marginBottom: "0.75rem" }}>
              <DollarSign size={20} /> <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Total Sales Revenue</span>
            </div>
            <p style={{ fontSize: "1.8rem", fontWeight: 700, fontFamily: "Outfit, sans-serif" }}>{fmtCurrency(kpi.total_sales)}</p>
          </div>

          <div style={{ background: "var(--card-glass)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#8b5cf6", marginBottom: "0.75rem" }}>
              <ShoppingCart size={20} /> <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Total Volume Count</span>
            </div>
            <p style={{ fontSize: "1.8rem", fontWeight: 700, fontFamily: "Outfit, sans-serif" }}>{fmtNum(kpi.total_orders)} orders</p>
          </div>

          <div style={{ background: "var(--card-glass)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#10b981", marginBottom: "0.75rem" }}>
              <TrendingUp size={20} /> <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Avg Sales Per Order</span>
            </div>
            <p style={{ fontSize: "1.8rem", fontWeight: 700, fontFamily: "Outfit, sans-serif" }}>{fmtCurrency(kpi.average_order_value)}</p>
          </div>

          <div style={{ background: "var(--card-glass)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#f97316", marginBottom: "0.75rem" }}>
              <Globe size={20} /> <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Top Performing Country</span>
            </div>
            <p style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "Outfit, sans-serif" }}>{kpi.top_country || "N/A"}</p>
          </div>

          <div style={{ background: "var(--card-glass)", border: "1px solid var(--card-border)", borderRadius: "0.75rem", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#ec4899", marginBottom: "0.75rem" }}>
              <Package size={20} /> <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Top Selling Product</span>
            </div>
            <p style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "Outfit, sans-serif" }}>{kpi.top_product || "N/A"}</p>
          </div>

        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ color: "var(--text-secondary)" }}>No active KPI analysis found. Please upload a dataset first.</p>
        </div>
      )}
    </section>
  );
}
