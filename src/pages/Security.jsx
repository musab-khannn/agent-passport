import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Security() {
  const { agents, incidents, activityFeed, freezeAgent, revokeAgent, reactivateAgent, addNotification } = useApp();
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [activeTab, setActiveTab] = useState("incidents");

  const criticalCount = incidents.filter((i) => i.riskScore >= 90).length;
  const blockedToday = activityFeed.filter((a) => a.result === "BLOCK").length;

  const riskColor = (score) =>
    score >= 90 ? "#f87171" : score >= 70 ? "#fbbf24" : "#22d3ee";

  const riskLabel = (score) =>
    score >= 90 ? "CRITICAL" : score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">🛡 Security Command Center</h1>
          <p className="page-subtitle">Zero-Trust enforcement, behavioral anomalies, and incident response</p>
        </div>
        <div className="header-badges">
          <span className="live-badge">● MONITORING</span>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card stat-red">
          <div className="stat-icon">🚨</div>
          <div className="stat-body">
            <div className="stat-value">{criticalCount}</div>
            <div className="stat-label">Critical Incidents</div>
          </div>
        </div>
        <div className="stat-card stat-orange">
          <div className="stat-icon">🚫</div>
          <div className="stat-body">
            <div className="stat-value">{blockedToday}</div>
            <div className="stat-label">Blocked Actions</div>
          </div>
        </div>
        <div className="stat-card stat-blue">
          <div className="stat-icon">🤖</div>
          <div className="stat-body">
            <div className="stat-value">{agents.filter((a) => a.status === "active").length}</div>
            <div className="stat-label">Active Agents</div>
          </div>
        </div>
        <div className="stat-card stat-red">
          <div className="stat-icon">🔴</div>
          <div className="stat-body">
            <div className="stat-value">{agents.filter((a) => a.status !== "active").length}</div>
            <div className="stat-label">Frozen / Revoked</div>
          </div>
        </div>
      </div>

      {/* Kill Switch Panel */}
      <div className="glass-card killswitch-card">
        <div className="card-header">
          <h3>🛑 Agent Kill Switch</h3>
          <span className="card-subtitle">Administrative control over all active agents</span>
        </div>
        <div className="killswitch-grid">
          {agents.map((agent) => (
            <div key={agent.id} className={`ks-agent-item ${agent.status !== "active" ? "ks-frozen" : ""}`}>
              <div className="ks-agent-info">
                <span style={{ fontSize: 20 }}>{agent.icon}</span>
                <div>
                  <div className="ks-agent-name">{agent.name}</div>
                  <div className="ks-agent-id">{agent.id}</div>
                </div>
              </div>
              <div className="ks-trust" style={{ color: agent.trustScore > 70 ? "#22d3ee" : agent.trustScore > 40 ? "#fbbf24" : "#f87171" }}>
                Trust: {agent.trustScore}
              </div>
              <div className={`status-pill ${agent.status}`} style={{ fontSize: 11 }}>
                {agent.status === "active" ? "🟢 ACTIVE" : agent.status === "frozen" ? "🔴 FROZEN" : "⛔ REVOKED"}
              </div>
              <div className="ks-actions">
                {agent.status === "active" ? (
                  <>
                    <button
                      id={`freeze-${agent.id}`}
                      className="btn-danger btn-sm"
                      onClick={() => freezeAgent(agent.id)}
                    >🔴 Freeze</button>
                    <button
                      id={`revoke-${agent.id}`}
                      className="btn-outline-danger btn-sm"
                      onClick={() => revokeAgent(agent.id)}
                    >⛔ Revoke</button>
                  </>
                ) : (
                  <button
                    id={`reactivate-${agent.id}`}
                    className="btn-success btn-sm"
                    onClick={() => reactivateAgent(agent.id)}
                  >🟢 Reactivate</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="tabs-row">
        {["incidents", "activity", "behavioral"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "tab-active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "incidents" ? "🚨 Incidents" : tab === "activity" ? "⚡ Activity Log" : "🧠 Behavioral Analysis"}
          </button>
        ))}
      </div>

      {activeTab === "incidents" && (
        <div className="incidents-layout">
          <div className="incidents-list glass-card">
            <div className="card-header"><h3>Security Incidents</h3></div>
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className={`incident-card ${selectedIncident?.id === inc.id ? "incident-selected" : ""}`}
                onClick={() => setSelectedIncident(inc)}
              >
                <div className="incident-header">
                  <span className="inc-id">{inc.id}</span>
                  <span className="inc-status-badge badge-block">🚫 {inc.status}</span>
                </div>
                <div className="inc-type">{inc.attackType}</div>
                <div className="inc-meta-row">
                  <span>{inc.agent}</span>
                  <span>·</span>
                  <span>{new Date(inc.timestamp).toLocaleDateString()}</span>
                  <span>·</span>
                  <span style={{ color: riskColor(inc.riskScore) }}>
                    Risk: {inc.riskScore}/100 — {riskLabel(inc.riskScore)}
                  </span>
                </div>
                <div className="inc-risk-bar">
                  <div style={{ width: `${inc.riskScore}%`, background: riskColor(inc.riskScore), height: 3, borderRadius: 2 }}></div>
                </div>
              </div>
            ))}
          </div>

          {selectedIncident && (
            <div className="incident-detail glass-card">
              <div className="card-header">
                <h3>Incident Detail — {selectedIncident.id}</h3>
                <button className="close-btn" onClick={() => setSelectedIncident(null)}>✕</button>
              </div>

              <div className="detail-section">
                <div className="detail-grid">
                  <div><span>Agent</span><strong>{selectedIncident.agent}</strong></div>
                  <div><span>Attack Type</span><strong>{selectedIncident.attackType}</strong></div>
                  <div><span>Requested Tool</span><strong className="text-red">{selectedIncident.requestedTool}</strong></div>
                  <div><span>Expected Tool</span><strong className="text-green">{selectedIncident.expectedTool}</strong></div>
                  <div><span>Violation</span><strong>{selectedIncident.violation}</strong></div>
                  <div><span>Risk Score</span>
                    <strong style={{ color: riskColor(selectedIncident.riskScore) }}>
                      {selectedIncident.riskScore}/100 — {riskLabel(selectedIncident.riskScore)}
                    </strong>
                  </div>
                </div>
                <p className="detail-desc">{selectedIncident.details}</p>
              </div>

              <div className="detail-section">
                <h4>🎬 Forensic Timeline</h4>
                <div className="forensic-timeline">
                  {selectedIncident.forensicEvents.map((ev, i) => (
                    <div key={i} className={`timeline-event te-${ev.type}`}>
                      <div className="te-dot"></div>
                      <div className="te-time">{ev.time}</div>
                      <div className="te-actor">{ev.actor}</div>
                      <div className="te-action">{ev.action}</div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedIncident.auditAnchor && (
                <div className="detail-section blockchain-proof">
                  <h4>⛓ Blockchain Audit Proof</h4>
                  <div className="proof-grid">
                    <div className="proof-item">
                      <span>Event Hash</span>
                      <code>{selectedIncident.blockchainHash.slice(0, 30)}...</code>
                    </div>
                    <div className="proof-item">
                      <span>TX Hash</span>
                      <code>{selectedIncident.txHash?.slice(0, 30)}...</code>
                    </div>
                    <div className="proof-item">
                      <span>Network</span>
                      <strong>Polygon Amoy Testnet</strong>
                    </div>
                    <div className="proof-item">
                      <span>Integrity</span>
                      <strong className="text-green">✓ VERIFIED</strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="detail-actions">
                <button
                  className="btn-danger"
                  onClick={() => {
                    freezeAgent(selectedIncident.agentId);
                    addNotification(`Agent ${selectedIncident.agentId} frozen via incident response`, "critical");
                  }}
                >🔴 Freeze Agent</button>
                <Link to={`/agents/${selectedIncident.agentId}`} className="btn-outline">
                  Investigate Agent →
                </Link>
                <Link to="/audit" className="btn-outline">
                  View Audit Log →
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <div className="glass-card">
          <div className="card-header"><h3>⚡ Full Activity Log</h3></div>
          <div className="activity-table">
            <div className="table-header">
              <span>Time</span><span>Agent</span><span>Action</span><span>Risk</span><span>Result</span>
            </div>
            {activityFeed.map((item, i) => (
              <div key={i} className={`table-row ${item.result === "BLOCK" ? "row-blocked" : ""}`}>
                <span className="activity-time">{item.time}</span>
                <span>{item.agent}</span>
                <span className="mono">{item.action}</span>
                <span style={{ color: riskColor(item.risk) }}>{item.risk}/100</span>
                <span className={`activity-badge ${item.result === "BLOCK" ? "badge-block" : "badge-allow"}`}>
                  {item.result === "BLOCK" ? "🚫 BLOCK" : "✓ ALLOW"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "behavioral" && (
        <div className="behavioral-panel">
          {agents.map((agent) => {
            const agentActs = activityFeed.filter((a) => a.agent === agent.name);
            const blocked = agentActs.filter((a) => a.result === "BLOCK").length;
            const avgRisk = agentActs.length
              ? Math.round(agentActs.reduce((s, a) => s + a.risk, 0) / agentActs.length)
              : 0;

            return (
              <div key={agent.id} className="glass-card behavioral-card">
                <div className="beh-header">
                  <span style={{ fontSize: 22 }}>{agent.icon}</span>
                  <div>
                    <div className="beh-agent-name">{agent.name}</div>
                    <div className="beh-agent-id">{agent.id}</div>
                  </div>
                  <div className="beh-risk-score" style={{ color: agent.trustScore > 70 ? "#22d3ee" : agent.trustScore > 40 ? "#fbbf24" : "#f87171" }}>
                    Trust: {agent.trustScore}
                  </div>
                </div>
                <div className="beh-stats">
                  <div className="beh-stat"><strong>{agentActs.length}</strong><span>Total Actions</span></div>
                  <div className="beh-stat"><strong className="text-red">{blocked}</strong><span>Blocked</span></div>
                  <div className="beh-stat"><strong style={{ color: riskColor(avgRisk) }}>{avgRisk}</strong><span>Avg Risk</span></div>
                  <div className="beh-stat"><strong>{agent.injectionResistance}%</strong><span>Injection Resistance</span></div>
                </div>
                <div className="beh-timeline">
                  {agentActs.slice(0, 5).map((act, i) => (
                    <div key={i} className={`beh-event ${act.result === "BLOCK" ? "beh-blocked" : ""}`}>
                      <span className="beh-time">{act.time}</span>
                      <span className="beh-action">{act.action}</span>
                      <span className="beh-result" style={{ color: act.result === "BLOCK" ? "#f87171" : "#22d3ee" }}>
                        {act.result}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
