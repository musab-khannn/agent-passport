import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import HelpPanel from "./HelpPanel";

const navItems = [
  { to: "/dashboard", icon: "⬡", label: "Dashboard" },
  { to: "/agents", icon: "🤖", label: "Agents" },
  { to: "/security", icon: "🛡", label: "Security" },
  { to: "/audit", icon: "⛓", label: "Audit" },
];

export default function Sidebar() {
  const { user, agents, incidents, notifications } = useApp();
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);

  const criticalCount = incidents.filter((i) => i.riskScore >= 90).length;
  const frozenCount = agents.filter((a) => a.status !== "active").length;

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-shield-sm">
          <svg width="32" height="32" viewBox="0 0 44 44" fill="none">
            <path d="M22 2L4 10V22C4 32 13 40.6 22 43C31 40.6 40 32 40 22V10L22 2Z"
              fill="url(#sg)" stroke="rgba(34,211,238,0.4)" strokeWidth="1.5"/>
            <defs>
              <linearGradient id="sg" x1="4" y1="2" x2="40" y2="43">
                <stop stopColor="#06b6d4" stopOpacity="0.4"/>
                <stop offset="1" stopColor="#6366f1" stopOpacity="0.6"/>
              </linearGradient>
            </defs>
            <text x="12" y="28" fontSize="12" fill="#22d3ee" fontWeight="bold">AP</text>
          </svg>
        </div>
        <div>
          <div className="brand-name-sm">AgentPassport</div>
          <div className="brand-version">Zero-Trust AI Layer</div>
        </div>
      </div>

      {/* Alert Banner */}
      {(criticalCount > 0 || frozenCount > 0) && (
        <div className="sidebar-alert" onClick={() => navigate("/security")}>
          <span className="alert-pulse">●</span>
          <span>{criticalCount} critical · {frozenCount} frozen</span>
        </div>
      )}

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.to === "/security" && criticalCount > 0 && (
              <span className="nav-badge">{criticalCount}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Agent Quick Status */}
      <div className="sidebar-agents">
        <div className="sidebar-section-title">ACTIVE AGENTS</div>
        {agents.map((a) => (
          <NavLink key={a.id} to={`/agents/${a.id}`} className="sidebar-agent-item">
            <span>{a.icon}</span>
            <span className="sidebar-agent-name">{a.name.replace("Agent", "")}</span>
            <div className={`status-dot-sm ${a.status}`}></div>
            <span
              className="sidebar-trust"
              style={{ color: a.trustScore > 70 ? "#22d3ee" : a.trustScore > 40 ? "#fbbf24" : "#f87171" }}
            >
              {a.trustScore}
            </span>
          </NavLink>
        ))}
      </div>

      {/* User */}
      {/* Help Button */}
      <button
        className="help-trigger-btn"
        onClick={() => setHelpOpen(true)}
        title="Open manual"
      >
        <span>?</span>
        <span className="help-trigger-label">How it works</span>
      </button>

      <div className="sidebar-user">
        <div className="user-avatar">
          {user.name.split(" ").map((n) => n[0]).join("")}
        </div>
        <div className="user-info">
          <div className="user-name">{user.name}</div>
          <div className="user-role">{user.role}</div>
        </div>
      </div>

      {/* Notifications */}
      <div className="notifications-tray">
        <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} />

      {notifications.map((n) => (
          <div key={n.id} className={`notif notif-${n.type}`}>
            {n.msg}
          </div>
        ))}
      </div>
    </aside>
  );
}
