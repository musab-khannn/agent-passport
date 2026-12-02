import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Agents() {
  const { agents } = useApp();

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Agent Fleet</h1>
          <p className="page-subtitle">All registered agents with their PassPort identities and capabilities</p>
        </div>
      </div>

      <div className="agents-grid">
        {agents.map((agent) => (
          <div key={agent.id} className={`agent-passport-card glass-card ${agent.status === "frozen" || agent.status === "revoked" ? "card-frozen" : ""}`}>
            <div className="passport-header" style={{ borderColor: agent.color }}>
              <div className="passport-icon" style={{ color: agent.color }}>{agent.icon}</div>
              <div className="passport-title">
                <h3>{agent.name}</h3>
                <span className="passport-id">{agent.id}</span>
              </div>
              <div className={`status-pill ${agent.status}`}>
                {agent.status === "active" ? "🟢 ACTIVE" : agent.status === "frozen" ? "🔴 FROZEN" : "⛔ REVOKED"}
              </div>
            </div>

            <div className="passport-body">
              <div className="passport-info-grid">
                <div className="pinfo"><span>Owner</span><strong>ABC Corporation</strong></div>
                <div className="pinfo"><span>Model</span><strong>{agent.model.split(" ").slice(0, 3).join(" ")}</strong></div>
                <div className="pinfo"><span>Risk Level</span>
                  <strong className={`risk-label risk-${agent.riskLevel.toLowerCase()}`}>{agent.riskLevel}</strong>
                </div>
                <div className="pinfo"><span>Last Audit</span><strong>{agent.lastAudit}</strong></div>
              </div>

              <div className="trust-bar-section">
                <div className="trust-header">
                  <span>Trust Score</span>
                  <strong style={{ color: agent.trustScore > 70 ? "#22d3ee" : agent.trustScore > 40 ? "#fbbf24" : "#f87171" }}>
                    {agent.trustScore}/100
                  </strong>
                </div>
                <div className="trust-bar-bg">
                  <div
                    className="trust-bar-fill"
                    style={{
                      width: `${agent.trustScore}%`,
                      background: agent.trustScore > 70
                        ? "linear-gradient(90deg,#06b6d4,#22d3ee)"
                        : agent.trustScore > 40
                        ? "linear-gradient(90deg,#f59e0b,#fbbf24)"
                        : "linear-gradient(90deg,#ef4444,#f87171)",
                    }}
                  ></div>
                </div>
              </div>

              <div className="permissions-section">
                <div className="perm-col perm-allowed">
                  <div className="perm-col-title">✓ ALLOWED</div>
                  {agent.permissions.allowed.slice(0, 3).map((p) => (
                    <div key={p} className="perm-tag perm-tag-allow">{p}</div>
                  ))}
                  {agent.permissions.allowed.length > 3 && (
                    <div className="perm-tag perm-tag-more">+{agent.permissions.allowed.length - 3} more</div>
                  )}
                </div>
                <div className="perm-col perm-denied">
                  <div className="perm-col-title">✕ DENIED</div>
                  {agent.permissions.denied.slice(0, 3).map((p) => (
                    <div key={p} className="perm-tag perm-tag-deny">{p}</div>
                  ))}
                  {agent.permissions.denied.length > 3 && (
                    <div className="perm-tag perm-tag-more">+{agent.permissions.denied.length - 3} more</div>
                  )}
                </div>
              </div>

              <div className="passport-stats-row">
                <div className="pstat"><span>✓</span>{agent.totalActions.toLocaleString()} valid</div>
                <div className="pstat pstat-warn"><span>⚠</span>{agent.anomalousAttempts} anomalous</div>
                <div className="pstat pstat-danger"><span>🚫</span>{agent.blockedActions} blocked</div>
              </div>
            </div>

            <div className="passport-footer">
              <div className="pk-display">
                <span className="pk-label">Public Key</span>
                <span className="pk-value">{agent.publicKey.slice(0, 30)}...</span>
              </div>
              <Link to={`/agents/${agent.id}`} className="btn-primary btn-sm">
                Open Agent →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
