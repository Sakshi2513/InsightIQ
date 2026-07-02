// src/components/common/Header.jsx
import React, { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";

export default function Header() {
  const [dark, setDark] = useState(true);
  const toggleTheme = () => setDark(!dark);

  useEffect(() => {
    document.body.classList.toggle("light-mode", !dark);
  }, [dark]);

  return (
    <header className="app-header">
      <div className="logo-section">
        <h1>InsightIQ</h1>
      </div>
      <div className="header-actions">
        <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">
          {dark ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>
    </header>
  );
}
