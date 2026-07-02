// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/common/Header";
import Sidebar from "./components/common/Sidebar";
import UploadPage from "./routes/UploadPage";
import ChatPage from "./routes/ChatPage";
import DatasetsPage from "./routes/DatasetsPage";
import ProfilePage from "./routes/ProfilePage";
import InsightsPage from "./routes/InsightsPage";
import SummaryPage from "./routes/SummaryPage";
import ChartsPage from "./routes/ChartsPage";
import DashboardPage from "./routes/DashboardPage";
import KpiPage from "./routes/KpiPage";
import HistoryPage from "./routes/HistoryPage";
import ExportPage from "./routes/ExportPage";

export default function App() {
  return (
    <>
      <div className="app-container">
        <Header />
        <div className="main-content">
          <Sidebar />
          <div className="page-area">
            <Routes>
              <Route path="/" element={<Navigate to="/upload" replace />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/datasets" element={<DatasetsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/summary" element={<SummaryPage />} />
              <Route path="/charts" element={<ChartsPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/kpi" element={<KpiPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/export" element={<ExportPage />} />
            </Routes>
          </div>
        </div>
      </div>
    </>
  );
}