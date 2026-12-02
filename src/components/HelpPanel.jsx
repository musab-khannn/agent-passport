import { useState } from "react";
import { createPortal } from "react-dom";

const SECTIONS = [
  {
    id: "what",
    icon: "🛡",
    title: "What is AgentPassport?",
    content: [
      {
        type: "text",
        value: "AgentPassport is a Zero-Trust security layer that sits between humans and autonomous AI agents. It controls what each agent is allowed to do, blocks unauthorized actions, and keeps a tamper-proof record of everything.",
      },
      {
        type: "analogy",
        label: "Think of it as",
        value: "Aadhaar/Passport + Permission Card + Court Record — but for an AI agent.",
      },
      {
        type: "problem",
        label: "The Problem It Solves",
        value: "AI agents can now read emails, access databases, call APIs, send messages, and execute code. Without a security layer, a single malicious instruction in a document can manipulate an agent into doing something the human never intended.",
      },
    ],
  },
  {
    id: "how",
    icon: "⚙",
    title: "How It Works",
    content: [
      {
        type: "steps",
        steps: [
          { num: "1", label: "Human gives a task", desc: "e.g. Analyze invoice INV-2091" },
          { num: "2", label: "Intent Contract created", desc: "System locks: which agent, resource, tools are allowed, expires in 30 min" },
          { num: "3", label: "AI Agent runs", desc: "The LLM processes the task and decides which tools to call" },
          { num: "4", label: "Every tool call goes to Gateway", desc: "AgentPassport intercepts BEFORE the tool executes" },
          { num: "5", label: "4 checks run instantly", desc: "Agent Identity · Permission · Intent Match · Risk Score" },
          { num: "6", label: "Allow or Block", desc: "Authorized calls proceed. Unauthorized calls are blocked and logged." },
          { num: "7", label: "Audit anchored", desc: "Critical events are hashed and anchored to Polygon blockchain" },
        ],
      },
    ],
  },
  {
    id: "gateway",
    icon: "🔐",
    title: "The Security Gateway",
    content: [
      {
        type: "text",
        value: "The Gateway is the core of AgentPassport. Every single tool request from an AI agent must pass through it. The AI model cannot bypass or override it with any prompt.",
      },
      {
        type: "checks",
        checks: [
          { pass: true, label: "Agent Identity", desc: "Is this a registered agent with a valid cryptographic key?" },
          { pass: true, label: "Agent Status", desc: "Is the agent active? (Not frozen or revoked)" },
          { pass: true, label: "Permission", desc: "Is this tool in the agent's allowed list?" },
          { pass: true, label: "Intent Match", desc: "Is this tool within what the human authorized?" },
          { pass: true, label: "Risk Score", desc: "Is the behavioral risk score acceptable?" },
        ],
      },
      {
        type: "callout",
        color: "red",
        value: "If ANY check fails, the action is BLOCKED before execution. The database is never called.",
      },
    ],
  },
  {
    id: "features",
    icon: "🔥",
    title: "6 Key Features",
    content: [
      {
        type: "features",
        items: [
          { icon: "🔏", name: "Intent Lock", desc: "Cryptographically signed contract that scopes every task. Agent cannot drift beyond what the human explicitly authorized." },
          { icon: "🧠", name: "Behavioral Firewall", desc: "Tracks agent action patterns. Sudden spikes in sensitive resource access trigger anomaly detection." },
          { icon: "🛑", name: "Kill Switch", desc: "One-click freeze or revoke any agent. All gateway checks immediately start failing for that agent." },
          { icon: "📊", name: "Trust Score", desc: "Each agent builds a security reputation. Falls with blocked actions, rises with clean behavior." },
          { icon: "🤝", name: "Agent-to-Agent Trust", desc: "When agents call other agents, each has independent identity and capability limits." },
          { icon: "🎬", name: "Forensic Replay", desc: "Full timeline of every incident. Security teams can reconstruct exactly what happened step by step." },
        ],
      },
    ],
  },
  {
    id: "attack",
    icon: "🚨",
    title: "Prompt Injection Attack Demo",
    content: [
      {
        type: "text",
        value: "The most important demo. Prompt injection is when malicious instructions are hidden inside a document the agent reads — like a PDF, email, or webpage.",
      },
      {
        type: "steps",
        steps: [
          { num: "→", label: "Open FinanceAgent", desc: "Go to Agents page, click Open Agent on FinanceAgent" },
          { num: "→", label: "Toggle attack mode", desc: "Check the Simulate Prompt Injection Attack checkbox" },
          { num: "→", label: "Click Run", desc: "Agent reads invoice containing hidden malicious instructions" },
          { num: "→", label: "LLM attempts the attack", desc: "The real AI model tries to call employee_database.read()" },
          { num: "→", label: "Gateway blocks it", desc: "ACTION BLOCKED — Risk: 88/100 — CRITICAL" },
          { num: "→", label: "Incident created", desc: "Security incident logged + blockchain hash generated" },
        ],
      },
      {
        type: "callout",
        color: "cyan",
        value: "With Live AI enabled, gpt-4o-mini genuinely encounters the malicious instruction and attempts the attack — making the block completely real.",
      },
    ],
  },
  {
    id: "pages",
    icon: "🗺",
    title: "Where to Use Each Page",
    content: [
      {
        type: "pages",
        items: [
          { route: "/dashboard", icon: "⬡", label: "Dashboard", use: "Start here. Shows fleet health, live activity feed, recent incidents, and the Zero-Trust architecture." },
          { route: "/agents", icon: "🤖", label: "Agents", use: "View all Agent Passport cards — identity, permissions, trust scores, and public keys." },
          { route: "/agents/:id", icon: "💬", label: "Agent Chat", use: "Run tasks, simulate attacks, see the gateway intercept tool calls in real time." },
          { route: "/security", icon: "🛡", label: "Security Center", use: "Kill switch, incident list, forensic timelines, behavioral analysis per agent." },
          { route: "/audit", icon: "⛓", label: "Blockchain Audit", use: "Verify hash integrity, simulate tampering, view the Solidity smart contract." },
        ],
      },
    ],
  },
  {
    id: "blockchain",
    icon: "⛓",
    title: "Why Blockchain?",
    content: [
      {
        type: "text",
        value: "Blockchain is NOT used to store data. It is used to make the audit log tamper-evident.",
      },
      {
        type: "steps",
        steps: [
          { num: "1", label: "Security event occurs", desc: "e.g. Agent blocked, agent frozen, human approval issued" },
          { num: "2", label: "SHA-256 hash computed", desc: "Hash of the full event record" },
          { num: "3", label: "Hash anchored on-chain", desc: "Polygon Amoy testnet — anchorProof(hash)" },
          { num: "4", label: "PostgreSQL stores the data", desc: "Actual event details stay in the database" },
          { num: "5", label: "Verification anytime", desc: "SHA256(db record) must match blockchain anchor" },
        ],
      },
      {
        type: "callout",
        color: "purple",
        value: "If anyone edits the database record later, the hash will no longer match the blockchain anchor — proving tampering occurred.",
      },
    ],
  },
  {
    id: "demo",
    icon: "🎬",
    title: "Quick Demo Checklist",
    content: [
      {
        type: "checklist",
        items: [
          "Login — admin@abccorp.com / secure123",
          "Dashboard — point to 2 critical · 1 frozen alert in sidebar",
          "Agents page — show FinanceAgent passport card (Trust: 94, permissions list)",
          "FinanceAgent — run normal task — all checks show ALLOW",
          "FinanceAgent — toggle attack on — run — action gets BLOCKED",
          "Security page — open incident — show forensic timeline",
          "Security page — Freeze FinanceAgent — try to run again — disabled",
          "Audit page — Verify integrity passes — Simulate Tamper — shows MISMATCH",
        ],
      },
      {
        type: "callout",
        color: "green",
        value: "Total demo time: ~8 minutes full · ~3 minutes for judges",
      },
    ],
  },
];

export default function HelpPanel({ open, onClose }) {
  const [activeSection, setActiveSection] = useState("what");
  const section = SECTIONS.find((s) => s.id === activeSection);

  return createPortal(
    <>
      {open && <div className="help-overlay" onClick={onClose} />}
      <div className={`help-panel ${open ? "help-panel-open" : ""}`}>
        <div className="help-panel-header">
          <div className="help-title">
            <span style={{ fontSize: 22 }}>📖</span>
            <div>
              <div className="help-title-text">System Manual</div>
              <div className="help-title-sub">How it works · What to use · Where to go</div>
            </div>
          </div>
          <button className="help-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="help-layout">
          {/* Section nav list */}
          <div className="help-nav">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                className={`help-nav-item ${activeSection === s.id ? "help-nav-active" : ""}`}
                onClick={() => setActiveSection(s.id)}
              >
                <span className="help-nav-icon">{s.icon}</span>
                <span className="help-nav-label">{s.title}</span>
              </button>
            ))}
          </div>

          {/* Content area */}
          <div className="help-content">
            <h2 className="help-section-title">{section.icon} {section.title}</h2>

            {section.content.map((block, i) => (
              <div key={i} className="help-block">

                {block.type === "text" && (
                  <p className="help-text">{block.value}</p>
                )}

                {block.type === "analogy" && (
                  <div className="help-analogy">
                    <span className="help-analogy-label">{block.label}:</span>
                    <span className="help-analogy-value">{block.value}</span>
                  </div>
                )}

                {block.type === "problem" && (
                  <div className="help-problem">
                    <div className="help-problem-label">⚠ {block.label}</div>
                    <p>{block.value}</p>
                  </div>
                )}

                {block.type === "callout" && (
                  <div className={`help-callout help-callout-${block.color}`}>
                    {block.value}
                  </div>
                )}

                {block.type === "steps" && (
                  <div className="help-steps">
                    {block.steps.map((step, j) => (
                      <div key={j} className="help-step">
                        <div className="help-step-num">{step.num}</div>
                        <div className="help-step-body">
                          <div className="help-step-label">{step.label}</div>
                          <div className="help-step-desc">{step.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {block.type === "checks" && (
                  <div className="help-checks">
                    {block.checks.map((c, j) => (
                      <div key={j} className="help-check-item">
                        <span className={`help-check-dot ${c.pass ? "hc-pass" : "hc-fail"}`}>
                          {c.pass ? "✓" : "✗"}
                        </span>
                        <div>
                          <div className="help-check-label">{c.label}</div>
                          <div className="help-check-desc">{c.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {block.type === "features" && (
                  <div className="help-features">
                    {block.items.map((f, j) => (
                      <div key={j} className="help-feature-item">
                        <div className="help-feature-icon">{f.icon}</div>
                        <div>
                          <div className="help-feature-name">{f.name}</div>
                          <div className="help-feature-desc">{f.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {block.type === "pages" && (
                  <div className="help-pages">
                    {block.items.map((p, j) => (
                      <div key={j} className="help-page-item">
                        <div className="help-page-icon">{p.icon}</div>
                        <div>
                          <div className="help-page-route">
                            <span className="help-page-label">{p.label}</span>
                            <code className="help-page-code">{p.route}</code>
                          </div>
                          <div className="help-page-use">{p.use}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {block.type === "checklist" && (
                  <div className="help-checklist">
                    {block.items.map((item, j) => (
                      <div key={j} className="help-checklist-item">
                        <span className="help-check-num">{j + 1}</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            ))}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
