// src/routes/DashboardPage.jsx
import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";
import { DollarSign, ShoppingCart, TrendingUp, Globe, Package, Loader2, AlertCircle } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#10b981", "#06b6d4", "#f43f5e", "#eab308", "#a855f7", "#14b8a6"];

function KpiCard({ icon: Icon, label, value, color, delay }) {
  return (
    <div
      style={{
        background: "var(--card-glass)",
        border: "1px solid var(--card-border)",
        borderRadius: "0.75rem",
        padding: "1.5rem",
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        transition: "all 0.3s ease",
        animation: `fadeInUp 0.5s ${delay}s both`,
        cursor: "default"
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--card-hover-border)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--card-border)"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      <div style={{
        background: `${color}15`,
        borderRadius: "0.5rem",
        padding: "0.75rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</p>
        <p style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "Outfit, sans-serif", color: "var(--text-primary)" }}>{value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [kpi, setKpi] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest("/api/kpi"),
      apiRequest("/api/charts/sales-by-country")
    ])
      .then(([kpiData, chartRes]) => {
        setKpi(kpiData);
        setChartData(chartRes.data || []);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <Loader2 className="animate-spin" size={36} color="var(--accent-primary)" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="page">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--danger)" }}>
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (kpi?.message) {
    return (
      <section className="page">
        <header className="page-header">
          <h2 className="page-heading">Dashboard</h2>
          <p className="page-description">Upload a dataset first to view analytics.</p>
        </header>
      </section>
    );
  }

  const fmtCurrency = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);
  const fmtNum = (n) => new Intl.NumberFormat("en-US").format(n || 0);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <h2 className="page-heading">Executive Dashboard</h2>
        <p className="page-description">Real-time key performance indicators from your dataset.</p>
      </header>

      {/* KPI Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        <KpiCard icon={DollarSign} label="Total Revenue" value={fmtCurrency(kpi?.total_sales)} color="#3b82f6" delay={0} />
        <KpiCard icon={ShoppingCart} label="Total Orders" value={fmtNum(kpi?.total_orders)} color="#8b5cf6" delay={0.05} />
        <KpiCard icon={TrendingUp} label="Avg Order Value" value={fmtCurrency(kpi?.average_order_value)} color="#10b981" delay={0.1} />
        <KpiCard icon={Globe} label="Top Region" value={kpi?.top_country || "N/A"} color="#f97316" delay={0.15} />
        <KpiCard icon={Package} label="Top Product" value={kpi?.top_product || "N/A"} color="#ec4899" delay={0.2} />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: chartData.length > 0 ? "2fr 1fr" : "1fr", gap: "1.5rem" }}>
        {/* Bar Chart */}
        {chartData.length > 0 && (
          <div className="page" style={{ marginBottom: 0 }}>
            <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.15rem", fontWeight: 600, marginBottom: "1rem" }}>
              Revenue by Region
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="COUNTRY" tick={{ fill: "#9ca3af", fontSize: 11 }} angle={-25} textAnchor="end" height={60} />
                <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }}
                  formatter={(value) => fmtCurrency(value)}
                />
                <Bar dataKey="total_sales" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Pie Chart */}
        {chartData.length > 0 && (
          <div className="page" style={{ marginBottom: 0 }}>
            <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.15rem", fontWeight: 600, marginBottom: "1rem" }}>
              Revenue Share
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={chartData.slice(0, 6)} dataKey="total_sales" nameKey="COUNTRY" cx="50%" cy="50%" outerRadius={85} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {chartData.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }} formatter={(v) => fmtCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Animation keyframes */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </section>
  );
}
