// src/routes/ChatPage.jsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Bot, BarChart3, Table2, Lightbulb, Code2, Sparkles } from "lucide-react";
import { apiRequest } from "../api/apiClient";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const CHART_COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#10b981", "#06b6d4", "#f43f5e", "#eab308"];

function TypingIndicator() {
  return (
    <div className="chat-msg chat-msg--ai">
      <div className="chat-avatar chat-avatar--ai"><Bot size={16} /></div>
      <div className="chat-bubble chat-bubble--ai">
        <div style={{ display: "flex", gap: "0.35rem", alignItems: "center", padding: "0.25rem 0" }}>
          <span className="typing-dot" style={{ animationDelay: "0s" }} />
          <span className="typing-dot" style={{ animationDelay: "0.15s" }} />
          <span className="typing-dot" style={{ animationDelay: "0.3s" }} />
        </div>
      </div>
    </div>
  );
}

function ChartRenderer({ data, chartType }) {
  if (!Array.isArray(data) || data.length === 0) return null;
  const keys = Object.keys(data[0]);
  const labelKey = keys[0];
  const valueKey = keys.length > 1 ? keys[1] : keys[0];
  const type = (chartType || "bar").toLowerCase();

  const chartStyle = {
    background: "rgba(0,0,0,0.15)",
    border: "1px solid var(--card-border)",
    borderRadius: "0.75rem",
    padding: "1rem 0.5rem 0.5rem 0",
    marginTop: "0.75rem"
  };

  if (type === "pie") {
    return (
      <div style={chartStyle}>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={data} dataKey={valueKey} nameKey={labelKey} cx="50%" cy="50%" outerRadius={90} label>
              {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (type === "line") {
    return (
      <div style={chartStyle}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey={labelKey} tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }} />
            <Line type="monotone" dataKey={valueKey} stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (type === "area") {
    return (
      <div style={chartStyle}>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey={labelKey} tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
            <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }} />
            <Area type="monotone" dataKey={valueKey} stroke="#3b82f6" fill="url(#areaGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Default: bar
  return (
    <div style={chartStyle}>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey={labelKey} tick={{ fill: "#9ca3af", fontSize: 12 }} />
          <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
          <Tooltip contentStyle={{ background: "#1f2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "0.5rem", color: "#fff" }} />
          <Bar dataKey={valueKey} radius={[4, 4, 0, 0]}>
            {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ResultTable({ data }) {
  if (!Array.isArray(data) || data.length === 0) return <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>No rows returned.</p>;
  const cols = Object.keys(data[0]);
  return (
    <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
      <table>
        <thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {data.slice(0, 20).map((row, i) => (
            <tr key={i}>{cols.map(c => <td key={c}>{row[c] ?? "—"}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {data.length > 20 && <p style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>Showing 20 of {data.length} rows.</p>}
    </div>
  );
}

function AssistantContent({ response, onSuggestionClick }) {
  if (response.answer !== undefined && !response.generated_sql) {
    return <p style={{ lineHeight: 1.6 }}>{response.answer}</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* AI Insight */}
      {response.insight && (
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
          <Lightbulb size={16} color="#eab308" style={{ flexShrink: 0, marginTop: "3px" }} />
          <p style={{ lineHeight: 1.6, color: "var(--text-primary)" }}>{response.insight}</p>
        </div>
      )}

      {/* Generated SQL */}
      {response.generated_sql && (
        <details style={{ cursor: "pointer" }}>
          <summary style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", userSelect: "none" }}>
            <Code2 size={14} /> View Generated SQL
          </summary>
          <pre style={{
            background: "rgba(0,0,0,0.3)",
            border: "1px solid var(--card-border)",
            borderRadius: "0.5rem",
            padding: "0.75rem 1rem",
            marginTop: "0.5rem",
            fontSize: "0.82rem",
            overflow: "auto",
            color: "#a5b4fc",
            fontFamily: "monospace"
          }}>{response.generated_sql}</pre>
        </details>
      )}

      {/* Chart */}
      {response.chart_type && response.result && response.result.length > 0 && response.result.length <= 30 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <BarChart3 size={14} color="var(--accent-primary)" />
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Auto-detected: <span style={{ color: "var(--accent-primary)" }}>{response.chart_type}</span> chart
            </span>
          </div>
          <ChartRenderer data={response.result} chartType={response.chart_type} />
        </div>
      )}

      {/* Data Table */}
      {response.result !== undefined && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <Table2 size={14} />
            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)" }}>
              Query Result {response.rows_returned !== undefined && <span style={{ fontWeight: 400 }}>({response.rows_returned} row{response.rows_returned !== 1 ? "s" : ""})</span>}
            </span>
          </div>
          <ResultTable data={response.result} />
        </div>
      )}

      {/* Follow-Up Suggestions */}
      {response.suggestions && response.suggestions.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.25rem" }}>
          {response.suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => onSuggestionClick(s)}
              style={{
                background: "var(--card-glass)",
                border: "1px solid var(--card-border)",
                color: "var(--text-primary)",
                fontSize: "0.82rem",
                padding: "0.4rem 0.85rem",
                borderRadius: "2rem",
                cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: "none",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem"
              }}
            >
              <Sparkles size={12} /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(async (question) => {
    const q = (question || "").trim();
    if (!q || loading) return;

    const userMsg = { id: crypto.randomUUID(), role: "user", content: q };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    if (textareaRef.current) textareaRef.current.style.height = "auto";

    try {
      const data = await apiRequest("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: "assistant", response: data }]);
    } catch (err) {
      const detail = typeof err.message === "string" ? err.message : "Something went wrong.";
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: "error", error: detail }]);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  const isEmpty = messages.length === 0 && !loading;

  return (
    <section className="page" style={{ flex: 1, display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
      {/* Messages Area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem 2rem" }}>
        {isEmpty && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "1rem", opacity: 0.7 }}>
            <div style={{ background: "var(--accent-gradient)", padding: "1rem", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={32} color="#fff" />
            </div>
            <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 700 }}>AI Analytics Chat</h3>
            <p style={{ color: "var(--text-secondary)", maxWidth: "420px", textAlign: "center" }}>
              Ask questions about your uploaded dataset in natural language. InsightIQ will generate SQL, visualize results, and provide AI-powered insights.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.5rem", justifyContent: "center" }}>
              {["What is total sales?", "Top 5 countries by sales", "Sales by year"].map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  style={{
                    background: "var(--card-glass)",
                    border: "1px solid var(--card-border)",
                    color: "var(--text-primary)",
                    fontSize: "0.85rem",
                    padding: "0.5rem 1rem",
                    borderRadius: "2rem",
                    boxShadow: "none",
                    cursor: "pointer"
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`chat-msg chat-msg--${msg.role === "user" ? "user" : "ai"}`}
              style={{
                display: "flex",
                gap: "0.75rem",
                marginBottom: "1.25rem",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems: "flex-start"
              }}
            >
              <div
                className={`chat-avatar chat-avatar--${msg.role === "user" ? "user" : "ai"}`}
                style={{
                  width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  background: msg.role === "user" ? "var(--accent-gradient)" : "rgba(255,255,255,0.06)",
                  border: "1px solid var(--card-border)"
                }}
              >
                {msg.role === "user" ? <User size={14} color="#fff" /> : <Bot size={14} color="var(--accent-primary)" />}
              </div>
              <div style={{
                background: msg.role === "user" ? "var(--accent-gradient)" : "var(--card-glass)",
                border: msg.role === "user" ? "none" : "1px solid var(--card-border)",
                borderRadius: msg.role === "user" ? "1rem 1rem 0.25rem 1rem" : "1rem 1rem 1rem 0.25rem",
                padding: "0.85rem 1.15rem",
                maxWidth: msg.role === "user" ? "65%" : "85%",
                color: "#fff",
                fontSize: "0.95rem",
                lineHeight: 1.6
              }}>
                {msg.role === "user" && msg.content}
                {msg.role === "assistant" && <AssistantContent response={msg.response} onSuggestionClick={sendMessage} />}
                {msg.role === "error" && <p style={{ color: "#fca5a5" }}>⚠ {msg.error}</p>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && <TypingIndicator />}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div style={{
        padding: "1rem 2rem",
        borderTop: "1px solid var(--card-border)",
        background: "var(--card-glass)",
        backdropFilter: "blur(16px)",
        display: "flex",
        gap: "0.75rem",
        alignItems: "flex-end"
      }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about your data…"
          rows={1}
          disabled={loading}
          style={{
            flex: 1,
            resize: "none",
            background: "var(--input-bg)",
            border: "1px solid var(--card-border)",
            borderRadius: "0.75rem",
            padding: "0.85rem 1rem",
            color: "var(--text-primary)",
            fontSize: "0.95rem",
            fontFamily: "inherit",
            lineHeight: 1.5,
            maxHeight: "150px"
          }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || loading}
          style={{
            padding: "0.85rem",
            borderRadius: "0.75rem",
            minWidth: "48px",
            height: "48px"
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </section>
  );
}
