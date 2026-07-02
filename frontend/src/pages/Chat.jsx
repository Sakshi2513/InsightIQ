import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Send, User, Bot, BarChart3 } from "lucide-react";
import api from "../services/api";

const STORAGE_KEY = "insightiq_chat_history";

function loadHistory() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function TypingIndicator() {
  return (
    <div className="chat-message chat-message--assistant">
      <div className="chat-avatar chat-avatar--ai">
        <Bot size={16} strokeWidth={2} />
      </div>
      <div className="chat-bubble chat-bubble--ai">
        <div className="chat-typing">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

function ResultTable({ data }) {
  if (!Array.isArray(data) || data.length === 0) {
    return <p className="chat-empty-result">No rows returned.</p>;
  }

  const columns = Object.keys(data[0]);

  return (
    <div className="chat-table-wrap">
      <table className="chat-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              {columns.map((col) => (
                <td key={col}>{row[col] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AssistantContent({ response }) {
  if (response.answer !== undefined && !response.generated_sql) {
    return <p className="chat-insight">{response.answer}</p>;
  }

  return (
    <div className="chat-response-sections">
      {response.generated_sql && (
        <div className="chat-response-block">
          <h4 className="chat-response-label">Generated SQL</h4>
          <pre className="chat-code">{response.generated_sql}</pre>
        </div>
      )}

      {response.result !== undefined && (
        <div className="chat-response-block">
          <h4 className="chat-response-label">
            Query Result
            {response.rows_returned !== undefined && (
              <span className="chat-row-count">
                {response.rows_returned} row{response.rows_returned !== 1 ? "s" : ""}
              </span>
            )}
          </h4>
          <ResultTable data={response.result} />
        </div>
      )}

      {response.insight && (
        <div className="chat-response-block">
          <h4 className="chat-response-label">AI Insight</h4>
          <p className="chat-insight">{response.insight}</p>
        </div>
      )}

      {response.chart_type && (
        <div className="chat-response-block">
          <h4 className="chat-response-label">Detected Chart Type</h4>
          <div className="chat-chart-badge">
            <BarChart3 size={14} />
            <span>{response.chart_type}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatMessage({ message }) {
  if (message.role === "user") {
    return (
      <motion.div
        className="chat-message chat-message--user"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="chat-bubble chat-bubble--user">{message.content}</div>
        <div className="chat-avatar chat-avatar--user">
          <User size={16} strokeWidth={2} />
        </div>
      </motion.div>
    );
  }

  if (message.role === "error") {
    return (
      <motion.div
        className="chat-message chat-message--assistant"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="chat-avatar chat-avatar--ai">
          <Bot size={16} strokeWidth={2} />
        </div>
        <div className="chat-bubble chat-bubble--error">
          <p className="chat-error-text">
            {typeof message.error === "string"
              ? message.error
              : message.error?.detail || "Something went wrong."}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="chat-message chat-message--assistant"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="chat-avatar chat-avatar--ai">
        <Bot size={16} strokeWidth={2} />
      </div>
      <div className="chat-bubble chat-bubble--ai">
        <AssistantContent response={message.response} />
      </div>
    </motion.div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState(loadHistory);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = useCallback(async () => {
    const question = input.trim();
    if (!question || loading) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const res = await api.post("/api/chat", { question });
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        response: res.data,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorDetail = err.response?.data ?? {
        detail: err.message || "Network error",
      };
      const errorMessage = {
        id: crypto.randomUUID(),
        role: "error",
        error: errorDetail,
      };
      setMessages((prev) => [...prev, errorMessage]);

      if (err.response) {
        const detail = err.response.data?.detail;
        toast.error(
          typeof detail === "string" ? detail : "Failed to get a response."
        );
      } else {
        toast.error("Network failure. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
  };

  const isEmpty = messages.length === 0 && !loading;

  return (
    <section className="chat-page">
      <div className="chat-messages">
        {isEmpty && (
          <div className="chat-empty">
            <div className="chat-empty-icon">
              <Bot size={28} strokeWidth={1.5} />
            </div>
            <h3 className="chat-empty-title">AI Analytics Chat</h3>
            <p className="chat-empty-desc">
              Ask questions about your uploaded dataset in natural language.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {loading && <TypingIndicator />}
        <div ref={scrollRef} />
      </div>

      <div className="chat-input-area glass">
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about your data…"
          rows={1}
          disabled={loading}
          aria-label="Chat message input"
        />
        <button
          type="button"
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!input.trim() || loading}
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </section>
  );
}
