// src/components/common/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { 
  Upload, 
  MessageSquare, 
  Database, 
  User, 
  Lightbulb, 
  FileText, 
  BarChart3, 
  LayoutDashboard, 
  Award, 
  History, 
  Download 
} from "lucide-react";

const links = [
  { to: "/upload", label: "Upload", icon: Upload },
  { to: "/chat", label: "Chat", icon: MessageSquare },
  { to: "/datasets", label: "Datasets", icon: Database },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/kpi", label: "KPIs", icon: Award },
  { to: "/charts", label: "Charts", icon: BarChart3 },
  { to: "/insights", label: "Insights", icon: Lightbulb },
  { to: "/summary", label: "Summary", icon: FileText },
  { to: "/history", label: "History", icon: History },
  { to: "/export", label: "Export", icon: Download },
  { to: "/profile", label: "Profile", icon: User },
];

export default function Sidebar() {
  return (
    <nav className="app-sidebar">
      <ul>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) => (isActive ? "active-link" : "")}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{link.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
