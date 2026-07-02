import { Outlet, useLocation } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/upload": "Upload CSV",
  "/chat": "AI Analytics Chat",
};

export default function MainLayout() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] ?? "InsightIQ";

  return (
    <div className="app-layout">
      <div className="aurora" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />

      <Sidebar />

      <div className="app-shell">
        <Navbar title={title} />

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
