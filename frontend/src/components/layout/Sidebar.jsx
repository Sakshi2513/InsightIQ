import { NavLink } from "react-router-dom";
import { LayoutDashboard, Upload, MessageSquare } from "lucide-react";

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/upload",
    label: "Upload",
    icon: Upload,
  },
  {
    to: "/chat",
    label: "Chat",
    icon: MessageSquare,
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar glass">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">IQ</span>
        <span className="sidebar-brand-text">InsightIQ</span>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link${isActive ? " sidebar-link--active" : ""}`
            }
          >
            <Icon size={18} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
