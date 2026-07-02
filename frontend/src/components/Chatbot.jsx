// src/components/Chatbot.jsx
import React, { useState, useEffect, useRef } from "react";
import { apiRequest } from "../api/apiClient";
import { motion, AnimatePresence } from "framer-motion";
import styled from "styled-components";
import UploadPanel from "./upload/UploadPanel";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 90vh;
  max-width: 850px;
  margin: 1.5rem auto;
  background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(16px);
  border-radius: 16px;
  padding: 1.25rem;
  color: #f3f4f6;
  font-family: "Outfit", "Inter", sans-serif;
`;

const MessageList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  scrollbar-width: thin;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }
`;

const Bubble = styled(motion.div)`
  background: ${(props) => (props.isUser ? "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)" : "linear-gradient(135deg, #374151 0%, #1f2937 100%)")};
  color: #fff;
  align-self: ${(props) => (props.isUser ? "flex-end" : "flex-start")};
  border-radius: ${(props) => (props.isUser ? "1.25rem 1.25rem 0.25rem 1.25rem" : "1.25rem 1.25rem 1.25rem 0.25rem")};
  padding: 0.85rem 1.2rem;
  margin: 0;
  max-width: 75%;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
  line-height: 1.5;
  white-space: pre-line;
  border: 1px solid ${(props) => (props.isUser ? "rgba(59, 130, 246, 0.2)" : "rgba(255, 255, 255, 0.05)")};
`;

const InputWrapper = styled.form`
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
`;

const Input = styled.input`
  flex: 1;
  padding: 0.85rem 1.25rem;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 0.75rem;
  background: rgba(17, 24, 39, 0.7);
  color: #fff;
  font-size: 1rem;
  transition: all 0.2s ease-in-out;
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
    background: rgba(17, 24, 39, 0.95);
  }
`;

const Button = styled.button`
  padding: 0.85rem 1.5rem;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  border-radius: 0.75rem;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.2);
  transition: all 0.2s ease-in-out;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 12px -1px rgba(59, 130, 246, 0.3);
  }
  &:active {
    transform: translateY(1px);
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

// Helper to format numbers as currency
const formatCurrency = (num) => {
  if (typeof num !== "number") return num;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(num);
};

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "👋 Welcome to InsightIQ! Ask me for `total sales`, `list datasets`, `show chart`, `history`, or `upload dataset`." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const addMessage = (sender, text) => {
    setMessages((prev) => [...prev, { sender, text }]);
  };

  const handleCommand = async (cmd) => {
    const lower = cmd.toLowerCase().trim();
    try {
      if (lower.includes("total sales")) {
        const data = await apiRequest("/api/kpi");
        const value = formatCurrency(data.total_sales);
        addMessage("bot", `💰 Total sales: ${value}`);
      } else if (lower.includes("list datasets")) {
        const data = await apiRequest("/api/datasets");
        const list = (Array.isArray(data) ? data : data.datasets || []).map((d) => `- ${d.dataset_name} (${d.row_count} rows)`).join("\n");
        addMessage("bot", `📂 Datasets:\n${list}`);
      } else if (lower.includes("show chart")) {
        const data = await apiRequest("/api/charts/sales-by-country");
        addMessage("bot", `📊 Sales by Country data: ${JSON.stringify(data.data)}`);
      } else if (lower.includes("history")) {
        const data = await apiRequest("/api/history");
        const list = data.map((h) => `- ${h.action}`).join("\n");
        addMessage("bot", `🕑 History:\n${list}`);
      } else if (lower.includes("upload dataset") || lower.includes("upload")) {
        setShowUpload(true);
        addMessage("bot", "📂 I've opened the upload dataset interface below for you.");
      } else {
        // Fallback to true AI Chat Analytics Engine
        const res = await apiRequest("/api/chat", {
          method: "POST",
          body: JSON.stringify({ question: cmd }),
          headers: { "Content-Type": "application/json" }
        });
        if (res.answer) {
          addMessage("bot", res.answer);
        } else {
          let responseText = "";
          if (res.insight) {
            responseText += `💡 ${res.insight}\n\n`;
          }
          if (res.generated_sql) {
            responseText += `💻 Generated SQL:\n\`\`\`sql\n${res.generated_sql}\n\`\`\`\n\n`;
          }
          if (res.chart_type) {
            responseText += `📊 Auto-detected chart type: **${res.chart_type}**\n\n`;
          }
          if (res.result && res.result.length > 0) {
            responseText += `📋 Data Preview (${res.rows_returned} rows):\n` + JSON.stringify(res.result, null, 2);
          } else {
            responseText += `⚠️ No matching rows returned.`;
          }
          addMessage("bot", responseText);
        }
      }
    } catch (e) {
      addMessage("bot", `Error: ${e.message}`);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    addMessage("user", userMsg);
    setInput("");
    setLoading(true);
    await handleCommand(userMsg);
    setLoading(false);
  };

  return (
    <Container>
      <MessageList>
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <Bubble
              key={idx}
              isUser={msg.sender === "user"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {msg.text}
            </Bubble>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </MessageList>
        <InputWrapper onSubmit={onSubmit}>
          <Input
            type="text"
            placeholder="Ask InsightIQ..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <Button type="submit" disabled={loading}>Send</Button>
          <Button type="button" onClick={() => setShowUpload((prev) => !prev)} disabled={loading} style={{marginLeft: '0.5rem'}}>{showUpload ? 'Close Upload' : 'Upload Dataset'}</Button>
        </InputWrapper>
        {showUpload && <UploadPanel />}
    </Container>
  );
}
