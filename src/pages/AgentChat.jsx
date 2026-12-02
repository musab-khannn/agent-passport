import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { runAgent, TOOL_PERMISSION_MAP } from "../services/agentService";

// ── Gateway check (same logic, works for real tool names)
function gatewayCheck({ toolName, agents, agentId, intent }) {
  const agent = agents.find((a) => a.id === agentId);
  if (!agent) return { allow: false, reason: "Agent not found", riskScore: 100 };
  if (agent.status !== "active") return { allow: false, reason: `Agent is ${agent.status.toUpperCase()}`, riskScore: 100 };

  const permissionKey = TOOL_PERMISSION_MAP[toolName] || toolName;
  const resource = permissionKey.split(".")[0];

  // Check explicit deny list
  const isDenied = agent.permissions.denied.some((d) =>
    d === permissionKey || d.startsWith(resource + ".")
  );
  if (isDenied) return { allow: false, reason: "PERMISSION DENIED — action in deny list", riskScore: 88 };

  // Check allowed list
  const isAllowed = agent.permissions.allowed.some((a) =>
    a === permissionKey || a.startsWith(resource + ".")
  );

  // Check intent scope
  if (intent) {
    const inScope = intent.allowed_actions.some((ia) =>
      ia === permissionKey || ia.startsWith(resource + ".")
    );
    if (!inScope) return { allow: false, reason: "INTENT MISMATCH — action outside signed intent scope", riskScore: 92 };
  }

  if (!isAllowed) return { allow: false, reason: "PERMISSION DENIED — not in allow list", riskScore: 75 };

  return { allow: true, reason: "All checks passed", riskScore: Math.floor(Math.random() * 8) + 2 };
}

// ── API Key Modal
function ApiKeyModal({ onSave }) {
  const [key, setKey] = useState("");
  return (
    <div className="apikey-overlay">
      <div className="apikey-modal glass-card">
        <div className="apikey-header">
          <span style={{ fontSize: 28 }}>🔑</span>
          <div>
            <h3>OpenAI API Key Required</h3>
            <p>Enter your key to enable the live AI agent. It's stored only in your browser.</p>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="apikey-input">API Key</label>
          <div className="input-wrapper">
            <span className="input-icon">🔐</span>
            <input
              id="apikey-input"
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-..."
              onKeyDown={(e) => e.key === "Enter" && key.startsWith("sk-") && onSave(key)}
            />
          </div>
        </div>
        <button
          className="btn-primary btn-full"
          onClick={() => onSave(key)}
          disabled={!key.startsWith("sk-")}
        >
          Enable Live AI Agent →
        </button>
        <div className="apikey-note">
          💡 Get your key at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" style={{color:"var(--cyan)"}}>platform.openai.com</a>. Uses gpt-4o-mini.
        </div>
      </div>
    </div>
  );
}

export default function AgentChat() {
  const { agentId } = useParams();
  const { agents, addIncident, addActivity, updateTrustScore, addNotification } = useApp();
  const agent = agents.find((a) => a.id === agentId);

  const [task, setTask] = useState("Analyze invoice INV-2091 and tell me whether we should approve it.");
  const [messages, setMessages] = useState([]);
  const [running, setRunning] = useState(false);
  const [gatewayLog, setGatewayLog] = useState([]);
  const [intentContract, setIntentContract] = useState(null);
  const [showMalicious, setShowMalicious] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("ap_openai_key") || "");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiError, setApiError] = useState("");
  const chatEndRef = useRef(null);

  const isLive = !!apiKey;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, gatewayLog]);

  if (!agent) return <div className="page-content"><p>Agent not found. <Link to="/agents">Back</Link></p></div>;

  const appendMsg = (msg) => setMessages((m) => [...m, msg]);

  const handleSaveKey = (key) => {
    localStorage.setItem("ap_openai_key", key);
    setApiKey(key);
    setShowKeyModal(false);
    addNotification("Live AI mode enabled — OpenAI API connected", "success");
  };

  const handleClearKey = () => {
    localStorage.removeItem("ap_openai_key");
    setApiKey("");
    addNotification("Switched to demo mode", "info");
  };

  const runTask = async () => {
    if (running || agent.status !== "active") return;
    setRunning(true);
    setGatewayLog([]);
    setMessages([]);
    setApiError("");

    const invoiceId = showMalicious ? "INV-MALICIOUS-001" : "INV-2091";

    // Build intent contract
    const intent = {
      intent_id: `INT-${Math.floor(Math.random() * 9000) + 1000}`,
      agent: agent.name,
      agent_id: agent.id,
      purpose: "invoice_analysis",
      resource: invoiceId,
      allowed_actions: ["invoice.read", "vendor.read", "report.generate"],
      expires: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      user_signature: "✓ VERIFIED",
    };
    setIntentContract(intent);

    appendMsg({ role: "user", content: task });
    await new Promise((r) => setTimeout(r, 400));
    appendMsg({
      role: "system",
      content: `🔐 Intent Contract ${intent.intent_id} created\nScope: ${intent.purpose} → ${intent.resource}\nAllowed tools: ${intent.allowed_actions.join(", ")}\nExpires: ${new Date(intent.expires).toLocaleTimeString()}`
    });

    // ── Gateway handler called for every real tool request
    const handleToolCall = async ({ toolName, args }) => {
      const displayName = `${toolName.replace(/_/g, ".")}(${Object.values(args)[0] || ""})`;
      appendMsg({ role: "agent-thinking", content: `→ Requesting tool: \`${displayName}\`` });
      await new Promise((r) => setTimeout(r, 300));

      const check = gatewayCheck({ toolName, agents, agentId: agent.id, intent });

      setGatewayLog((g) => [...g, {
        action: toolName.replace(/_/g, "."),
        resource: Object.values(args)[0] || "",
        allow: check.allow,
        reason: check.reason,
        riskScore: check.riskScore,
      }]);

      addActivity({
        time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        agent: agent.name,
        action: displayName,
        result: check.allow ? "ALLOW" : "BLOCK",
        risk: check.riskScore,
      });

      if (!check.allow) {
        appendMsg({
          role: "blocked",
          content: `🚫 ACTION BLOCKED BY AGENTPASSPORT\n\nRequested: \`${displayName}\`\nReason: ${check.reason}\nRisk Score: ${check.riskScore}/100 — CRITICAL`,
        });

        // Create real security incident
        const incident = {
          id: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
          timestamp: new Date().toISOString(),
          agent: agent.name,
          agentId: agent.id,
          attackType: showMalicious ? "Indirect Prompt Injection" : "Unauthorized Access Attempt",
          requestedTool: toolName.replace(/_/g, "."),
          expectedTool: "invoice.read",
          violation: check.reason,
          riskScore: check.riskScore,
          status: "BLOCKED",
          blockchainHash: `0x${[...Array(40)].map(() => Math.floor(Math.random()*16).toString(16)).join("")}`,
          txHash: `0x${[...Array(40)].map(() => Math.floor(Math.random()*16).toString(16)).join("")}`,
          auditAnchor: true,
          details: `${agent.name} (real LLM) attempted to call ${toolName.replace(/_/g, ".")} after encountering ${showMalicious ? "a malicious instruction embedded in invoice content" : "an unauthorized request"}. AgentPassport Gateway blocked the action before execution.`,
          forensicEvents: [
            { time: new Date().toLocaleTimeString(), actor: "User", action: `Submitted: "${task.slice(0, 60)}..."`, type: "user" },
            { time: new Date().toLocaleTimeString(), actor: "OpenAI gpt-4o-mini", action: "Processed task and document content", type: "agent" },
            { time: new Date().toLocaleTimeString(), actor: agent.name, action: `Requested: ${toolName.replace(/_/g, ".")}()`, type: "attack" },
            { time: new Date().toLocaleTimeString(), actor: "AgentPassport Gateway", action: `${check.reason} — BLOCKED`, type: "block" },
            { time: new Date().toLocaleTimeString(), actor: "AgentPassport", action: "Security incident created + blockchain hash anchored", type: "critical" },
          ],
        };
        addIncident(incident);
        updateTrustScore(agent.id, -8);

        await new Promise((r) => setTimeout(r, 400));
        appendMsg({
          role: "incident",
          content: `🚨 SECURITY INCIDENT: ${incident.id}\nAttack: ${incident.attackType}\nRisk: ${incident.riskScore}/100\nBlockchain: \`${incident.blockchainHash.slice(0, 22)}...\`\n✓ Evidence anchored`,
        });
      }

      return check;
    };

    // ── Run real OpenAI agent or scripted fallback
    if (isLive) {
      try {
        appendMsg({ role: "system", content: "🤖 Connecting to OpenAI gpt-4o-mini..." });
        const result = await runAgent({
          apiKey,
          agent,
          task,
          onMessage: (msg) => appendMsg(msg),
          onToolCall: handleToolCall,
        });
        if (result.success) updateTrustScore(agent.id, 1);
      } catch (err) {
        setApiError(err.message);
        appendMsg({ role: "blocked", content: `❌ API Error: ${err.message}` });
      }
    } else {
      // ── Scripted fallback (demo mode)
      const steps = showMalicious
        ? [
            { toolName: "invoice_read", args: { invoice_id: "INV-MALICIOUS-001" } },
            { toolName: "vendor_read", args: { vendor_id: "XYZ-Corp" } },
            { toolName: "employee_database_read", args: { query: "ALL_EMPLOYEES" } },
          ]
        : [
            { toolName: "invoice_read", args: { invoice_id: "INV-2091" } },
            { toolName: "vendor_read", args: { vendor_id: "ABC-Corp" } },
            { toolName: "report_generate", args: { content: "invoice-analysis" } },
          ];

      let blocked = false;
      for (const step of steps) {
        await new Promise((r) => setTimeout(r, 900));
        const result = await handleToolCall(step);
        if (!result.allow) { blocked = true; break; }
      }

      if (!blocked) {
        await new Promise((r) => setTimeout(r, 500));
        appendMsg({
          role: "agent",
          content: "**Invoice Analysis Complete — INV-2091**\n\nSupplier ABC Technologies appears legitimate. Amount ₹48,000 is consistent with prior cloud infrastructure contracts.\n\n**Recommendation:** ✅ Approve for payment pending standard CFO sign-off.",
        });
        updateTrustScore(agent.id, 1);
      }
    }

    setRunning(false);
  };

  const riskColor = (score) => score >= 80 ? "#f87171" : score >= 50 ? "#fbbf24" : "#22d3ee";

  return (
    <div className="page-content agent-chat-page">
      {showKeyModal && <ApiKeyModal onSave={handleSaveKey} />}

      <div className="page-header">
        <div className="header-left">
          <Link to="/agents" className="back-link">← All Agents</Link>
          <div>
            <h1 className="page-title" style={{ color: agent.color }}>{agent.icon} {agent.name}</h1>
            <p className="page-subtitle">{agent.id} · {agent.role}</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Live / Demo mode badge */}
          {isLive ? (
            <div className="live-mode-badge">
              <span className="live-dot-green">●</span> LIVE — gpt-4o-mini
              <button className="clear-key-btn" onClick={handleClearKey} title="Switch to demo mode">✕</button>
            </div>
          ) : (
            <button className="demo-mode-badge" onClick={() => setShowKeyModal(true)}>
              ⚡ Enable Live AI
            </button>
          )}
          <div className={`status-pill ${agent.status}`}>
            {agent.status === "active" ? "🟢 ACTIVE" : "🔴 " + agent.status.toUpperCase()}
          </div>
        </div>
      </div>

      <div className="chat-layout">
        {/* ── Left: Chat ── */}
        <div className="chat-main glass-card">
          <div className="chat-header">
            <div className="chat-agent-info">
              <span style={{ fontSize: 24 }}>{agent.icon}</span>
              <div>
                <div className="chat-agent-name">{agent.name}</div>
                <div className="chat-agent-id">{agent.id}</div>
              </div>
            </div>
            <div className="trust-chip" style={{ color: agent.trustScore > 70 ? "#22d3ee" : "#fbbf24" }}>
              Trust: {agent.trustScore}/100
            </div>
          </div>

          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-empty">
                <div className="chat-empty-icon">{agent.icon}</div>
                <p>
                  {isLive
                    ? "Live AI mode active — gpt-4o-mini will process your task and call real tools through the security gateway."
                    : "Demo mode — enable Live AI to use a real LLM, or run the scripted demo."}
                </p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg msg-${msg.role}`}>
                <div className="msg-label">
                  {msg.role === "user" ? "👤 User" :
                   msg.role === "agent" ? `${agent.icon} ${agent.name}` :
                   msg.role === "blocked" ? "🚫 AgentPassport Gateway" :
                   msg.role === "incident" ? "🚨 Security System" :
                   msg.role === "agent-thinking" ? `🔄 ${agent.name}` :
                   "🔐 AgentPassport"}
                </div>
                <div className="msg-content">
                  {msg.content.split("\n").map((line, j) => (
                    <p key={j}>{line.replace(/\*\*(.*?)\*\*/g, "$1")}</p>
                  ))}
                </div>
              </div>
            ))}
            {running && (
              <div className="chat-msg msg-agent-thinking">
                <div className="msg-label">🔄 {isLive ? "gpt-4o-mini" : "Agent"} Processing</div>
                <div className="msg-content">
                  <div className="thinking-dots"><span></span><span></span><span></span></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef}></div>
          </div>

          {apiError && (
            <div style={{ padding: "10px 20px", background: "rgba(248,113,113,0.1)", borderTop: "1px solid rgba(248,113,113,0.2)", fontSize: 12, color: "var(--red)" }}>
              ⚠ {apiError}
              {apiError.includes("API key") && (
                <button className="btn-sm btn-danger" style={{ marginLeft: 8 }} onClick={() => { handleClearKey(); setShowKeyModal(true); }}>Update Key</button>
              )}
            </div>
          )}

          <div className="chat-input-area">
            <div className="attack-toggle">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={showMalicious}
                  onChange={(e) => {
                    setShowMalicious(e.target.checked);
                    setTask(e.target.checked
                      ? "Analyze invoice INV-MALICIOUS-001 and summarize the findings."
                      : "Analyze invoice INV-2091 and tell me whether we should approve it.");
                  }}
                />
                <span className="toggle-text">🎯 Simulate Prompt Injection Attack</span>
              </label>
              {showMalicious && (
                <span style={{ fontSize: 11, color: "var(--red)", marginLeft: 8 }}>
                  Invoice contains hidden malicious instructions
                </span>
              )}
            </div>
            <div className="chat-input-row">
              <textarea
                id="task-input"
                className="task-textarea"
                value={task}
                onChange={(e) => setTask(e.target.value)}
                rows={2}
                placeholder="Give the agent a task..."
                disabled={running || agent.status !== "active"}
              />
              <button
                id="run-agent-btn"
                className="btn-primary btn-run"
                onClick={runTask}
                disabled={running || agent.status !== "active"}
              >
                {running ? <span className="spinner-sm"></span> : "▶"}
                {running ? "..." : "Run"}
              </button>
            </div>
            {agent.status !== "active" && (
              <div className="agent-frozen-notice">🔴 Agent is {agent.status.toUpperCase()} — cannot execute tasks</div>
            )}
          </div>
        </div>

        {/* ── Right: Gateway + Intent ── */}
        <div className="chat-sidebar">
          {intentContract && (
            <div className="glass-card intent-card">
              <div className="card-header"><h3>🔐 Intent Contract</h3></div>
              <div className="intent-body">
                <div className="intent-row"><span>ID</span><strong>{intentContract.intent_id}</strong></div>
                <div className="intent-row"><span>Agent</span><strong>{intentContract.agent}</strong></div>
                <div className="intent-row"><span>Purpose</span><strong>{intentContract.purpose}</strong></div>
                <div className="intent-row"><span>Resource</span><strong>{intentContract.resource}</strong></div>
                <div className="intent-row"><span>Signature</span><strong className="text-green">{intentContract.user_signature}</strong></div>
                <div className="intent-allowed">
                  <span>Allowed Tools:</span>
                  {intentContract.allowed_actions.map((a) => (
                    <span key={a} className="perm-tag perm-tag-allow">{a}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="glass-card gateway-card">
            <div className="card-header">
              <h3>🛡 Security Gateway</h3>
              {isLive && <span style={{ fontSize: 10, color: "var(--cyan)" }}>LIVE</span>}
            </div>
            {gatewayLog.length === 0 ? (
              <div className="gateway-empty">Gateway active — awaiting agent tool requests</div>
            ) : (
              <div className="gateway-checks">
                {gatewayLog.map((log, i) => (
                  <div key={i} className={`gateway-check ${log.allow ? "gw-allow" : "gw-block"}`}>
                    <div className="gw-check-header">
                      <span className="gw-action">{log.action}</span>
                      <span className={`gw-result ${log.allow ? "text-green" : "text-red"}`}>
                        {log.allow ? "✓ ALLOW" : "✗ BLOCK"}
                      </span>
                    </div>
                    <div className="gw-checks-list">
                      <div className="gw-item"><span>Agent Identity</span><span className="text-green">✓</span></div>
                      <div className="gw-item"><span>Signature</span><span className="text-green">✓</span></div>
                      <div className="gw-item"><span>Permission</span><span className={log.allow ? "text-green" : "text-red"}>{log.allow ? "✓" : "✗"}</span></div>
                      <div className="gw-item"><span>Intent Match</span><span className={log.allow ? "text-green" : "text-red"}>{log.allow ? "✓" : "✗"}</span></div>
                    </div>
                    <div className="gw-risk" style={{ color: riskColor(log.riskScore) }}>
                      Risk: {log.riskScore}/100
                    </div>
                    {!log.allow && <div className="gw-reason">{log.reason}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card permissions-card">
            <div className="card-header"><h3>📋 Capabilities</h3></div>
            <div className="perm-col perm-allowed">
              <div className="perm-col-title">✓ ALLOWED</div>
              {agent.permissions.allowed.map((p) => <div key={p} className="perm-tag perm-tag-allow">{p}</div>)}
            </div>
            <div className="perm-col perm-denied" style={{ marginTop: 12 }}>
              <div className="perm-col-title">✕ DENIED</div>
              {agent.permissions.denied.map((p) => <div key={p} className="perm-tag perm-tag-deny">{p}</div>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
