import { useApp } from "../context/AppContext";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { agents, incidents, activityFeed } = useApp();

  const activeAgents = agents.filter((a) => a.status === "active").length;
  const frozenAgents = agents.filter((a) => a.status === "frozen" || a.status === "revoked").length;
  const totalActions = activityFeed.length;
  const blockedActions = activityFeed.filter((a) => a.result === "BLOCK").length;
  const criticalIncidents = incidents.filter((i) => i.riskScore >= 90).length;
  const avgTrust = Math.round(agents.reduce((s, a) => s + a.trustScore, 0) / agents.length);

  const recent = activityFeed.slice(0, 8);

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Security Overview</h1>
          <p className="page-subtitle">Real-time monitoring of all autonomous AI agents</p>
        </div>
        <div className="header-badges">
          <span className="live-badge">● LIVE</span>
          <span className="time-badge">Last updated: just now</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">🤖</div>
          <div className="stat-body">
            <div className="stat-value">{activeAgents}</div>
            <div className="stat-label">Active Agents</div>
          </div>
          <div className="stat-sub">{frozenAgents} frozen</div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon">🛡</div>
          <div className="stat-body">
            <div className="stat-value">{avgTrust}%</div>
            <div className="stat-label">Avg Trust Score</div>
          </div>
          <div className="stat-sub">Fleet health</div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">⚡</div>
          <div className="stat-body">
            <div className="stat-value">{totalActions}</div>
            <div className="stat-label">Actions Logged</div>
          </div>
          <div className="stat-sub">Last 24h</div>
        </div>
        <div className="stat-card stat-red">
          <div className="stat-icon">🚫</div>
          <div className="stat-body">
            <div className="stat-value">{blockedActions}</div>
            <div className="stat-label">Blocked Actions</div>
          </div>
          <div className="stat-sub">{criticalIncidents} critical</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Agent Status */}
        <div className="glass-card">
          <div className="card-header">
            <h3>Agent Fleet</h3>
            <Link to="/agents" className="card-link">View All →</Link>
          </div>
          <div className="agent-list">
            {agents.map((agent) => (
              <Link to={`/agents/${agent.id}`} key={agent.id} className="agent-list-item">
                <div className="agent-icon-sm" style={{ color: agent.color }}>{agent.icon}</div>
                <div className="agent-list-info">
                  <span className="agent-list-name">{agent.name}</span>
                  <span className="agent-list-role">{agent.role}</span>
                </div>
                <div className="agent-list-right">
                  <div className={`status-dot ${agent.status}`}></div>
                  <span className="agent-trust" style={{ color: agent.trustScore > 70 ? "#22d3ee" : agent.trustScore > 40 ? "#fbbf24" : "#f87171" }}>
                    {agent.trustScore}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card">
          <div className="card-header">
            <h3>Live Activity</h3>
            <span className="live-dot">● LIVE</span>
          </div>
          <div className="activity-list">
            {recent.map((item, i) => (
              <div key={i} className={`activity-item ${item.result === "BLOCK" ? "activity-blocked" : "activity-allowed"}`}>
                <div className="activity-time">{item.time}</div>
                <div className="activity-body">
                  <span className="activity-agent">{item.agent}</span>
                  <span className="activity-action">{item.action}</span>
                </div>
                <div className={`activity-badge ${item.result === "BLOCK" ? "badge-block" : "badge-allow"}`}>
                  {item.result === "BLOCK" ? "🚫 BLOCK" : "✓ ALLOW"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="glass-card">
          <div className="card-header">
            <h3>Security Incidents</h3>
            <Link to="/security" className="card-link">View All →</Link>
          </div>
          <div className="incidents-preview">
            {incidents.slice(0, 3).map((inc) => (
              <div key={inc.id} className="incident-preview-item">
                <div className="inc-severity-dot" style={{ background: inc.riskScore >= 90 ? "#f87171" : inc.riskScore >= 70 ? "#fbbf24" : "#22d3ee" }}></div>
                <div className="inc-body">
                  <div className="inc-title">{inc.attackType}</div>
                  <div className="inc-meta">{inc.agent} · {new Date(inc.timestamp).toLocaleTimeString()}</div>
                </div>
                <div className="inc-risk" style={{ color: inc.riskScore >= 90 ? "#f87171" : "#fbbf24" }}>
                  {inc.riskScore}/100
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Architecture Card */}
        <div className="glass-card arch-card">
          <div className="card-header"><h3>Zero-Trust Architecture</h3></div>
          <div className="arch-flow">
            {["USER REQUEST", "SIGNED INTENT", "AI AGENT", "AGENTPASSPORT GATEWAY", "POLICY ENGINE", "AUDIT + BLOCKCHAIN"].map((step, i, arr) => (
              <div key={i} className="arch-step-wrapper">
                <div className={`arch-step ${i === 3 ? "arch-step-highlight" : ""}`}>{step}</div>
                {i < arr.length - 1 && <div className="arch-arrow">↓</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
