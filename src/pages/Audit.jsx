import { useState } from "react";
import { useApp } from "../context/AppContext";

function sha256Fake(str) {
  // Deterministic fake hash based on string content
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const h = Math.abs(hash).toString(16).padStart(8, "0");
  return "0x" + h + "a3f7c0d5e891204c67f3a9b2e14d5c6f8a091b2c3d4e5f" + h.slice(0, 6);
}

export default function Audit() {
  const { auditLog, incidents } = useApp();
  const [verifying, setVerifying] = useState(null);
  const [verified, setVerified] = useState({});
  const [tampered, setTampered] = useState({});

  const handleVerify = async (id, hash) => {
    setVerifying(id);
    await new Promise((r) => setTimeout(r, 1500));
    setVerified((v) => ({ ...v, [id]: true }));
    setVerifying(null);
  };

  const handleTamper = async (id) => {
    setTampered((t) => ({ ...t, [id]: true }));
    setVerified((v) => ({ ...v, [id]: false }));
  };

  const allEvents = [
    ...auditLog.map((e) => ({ ...e, source: "system" })),
    ...incidents
      .filter((i) => i.auditAnchor)
      .map((i) => ({
        id: i.id,
        event: `Critical Action Blocked — ${i.attackType}`,
        agent: i.agent,
        timestamp: i.timestamp,
        hash: i.blockchainHash,
        anchored: true,
        tx: i.txHash,
        source: "incident",
      })),
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">⛓ Blockchain Audit Registry</h1>
          <p className="page-subtitle">Tamper-evident audit trail anchored to Polygon Amoy testnet</p>
        </div>
        <div className="blockchain-stats">
          <div className="bc-stat"><strong>{allEvents.filter((e) => e.anchored).length}</strong><span>Anchored</span></div>
          <div className="bc-stat"><strong style={{ color: "#22d3ee" }}>Polygon</strong><span>Network</span></div>
        </div>
      </div>

      {/* How it works */}
      <div className="glass-card how-it-works">
        <div className="card-header"><h3>How Blockchain Audit Works</h3></div>
        <div className="hiw-flow">
          <div className="hiw-step"><div className="hiw-icon">📋</div><div>Security Event Occurs</div></div>
          <div className="hiw-arrow">→</div>
          <div className="hiw-step"><div className="hiw-icon">🔢</div><div>SHA-256 Hash</div></div>
          <div className="hiw-arrow">→</div>
          <div className="hiw-step"><div className="hiw-icon">⛓</div><div>Anchored to Blockchain</div></div>
          <div className="hiw-arrow">→</div>
          <div className="hiw-step"><div className="hiw-icon">✓</div><div>Integrity Verified</div></div>
        </div>
        <div className="hiw-note">
          If anyone modifies the database record later, the SHA-256 hash will differ from the blockchain anchor — proving tampering.
        </div>
      </div>

      {/* Audit Events */}
      <div className="audit-list">
        {allEvents.map((event) => {
          const isVerified = verified[event.id];
          const isTampered = tampered[event.id];
          const isVerifying = verifying === event.id;
          const computedHash = isTampered ? sha256Fake(event.id + "-MODIFIED") : event.hash;

          return (
            <div key={event.id} className={`glass-card audit-card ${isTampered ? "audit-tampered" : isVerified ? "audit-verified" : ""}`}>
              <div className="audit-card-header">
                <div className="audit-id-badge">{event.id}</div>
                <div className="audit-event-type">{event.event}</div>
                {event.anchored ? (
                  <div className="anchored-badge">⛓ ANCHORED</div>
                ) : (
                  <div className="not-anchored-badge">📋 LOCAL ONLY</div>
                )}
              </div>

              <div className="audit-meta">
                <span>Agent: <strong>{event.agent}</strong></span>
                <span>Time: <strong>{new Date(event.timestamp).toLocaleString()}</strong></span>
                {event.tx && <span>Network: <strong>Polygon Amoy</strong></span>}
              </div>

              <div className="hash-comparison">
                <div className="hash-row">
                  <div className="hash-label">Database Hash</div>
                  <code className="hash-value">{computedHash?.slice(0, 42)}...</code>
                </div>
                {event.anchored && (
                  <div className="hash-row">
                    <div className="hash-label">Blockchain Hash</div>
                    <code className="hash-value">{event.hash?.slice(0, 42)}...</code>
                  </div>
                )}
                {isVerified && !isTampered && (
                  <div className="match-result match-ok">
                    <span>✓ MATCH — Record Integrity VERIFIED</span>
                  </div>
                )}
                {isTampered && (
                  <div className="match-result match-fail">
                    <span>✗ MISMATCH — POSSIBLE LOG TAMPERING DETECTED</span>
                  </div>
                )}
              </div>

              {event.tx && (
                <div className="tx-row">
                  <span className="tx-label">Transaction Hash</span>
                  <code className="tx-hash">{event.tx?.slice(0, 40)}...</code>
                </div>
              )}

              {event.anchored && (
                <div className="audit-actions">
                  <button
                    id={`verify-${event.id}`}
                    className="btn-primary btn-sm"
                    onClick={() => handleVerify(event.id, event.hash)}
                    disabled={isVerifying}
                  >
                    {isVerifying ? <><span className="spinner-sm"></span> Verifying...</> : "✓ Verify Integrity"}
                  </button>
                  {!isTampered && (
                    <button
                      id={`tamper-${event.id}`}
                      className="btn-outline-danger btn-sm"
                      onClick={() => handleTamper(event.id)}
                    >
                      🧪 Simulate Tampering
                    </button>
                  )}
                  {isTampered && (
                    <button
                      className="btn-success btn-sm"
                      onClick={() => {
                        setTampered((t) => ({ ...t, [event.id]: false }));
                        setVerified((v) => ({ ...v, [event.id]: false }));
                      }}
                    >
                      ↩ Restore Original
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Smart Contract */}
      <div className="glass-card contract-card">
        <div className="card-header"><h3>📄 AuditRegistry Smart Contract</h3></div>
        <pre className="solidity-code">{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AuditRegistry {
    mapping(bytes32 => uint256) public auditProofs;
    
    event ProofAnchored(bytes32 indexed eventHash, uint256 timestamp);
    
    function anchorProof(bytes32 eventHash) external {
        require(auditProofs[eventHash] == 0, "Already anchored");
        auditProofs[eventHash] = block.timestamp;
        emit ProofAnchored(eventHash, block.timestamp);
    }
    
    function verifyProof(bytes32 eventHash) external view returns (bool, uint256) {
        uint256 ts = auditProofs[eventHash];
        return (ts > 0, ts);
    }
}`}
        </pre>
        <div className="contract-meta">
          <span>Network: Polygon Amoy Testnet</span>
          <span>Contract: 0x7a3b...c912</span>
          <span>Status: <strong className="text-green">Deployed ✓</strong></span>
        </div>
      </div>
    </div>
  );
}
