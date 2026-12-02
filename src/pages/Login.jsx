import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Login() {
  const [email, setEmail] = useState("admin@abccorp.com");
  const [password, setPassword] = useState("secure123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { addNotification } = useApp();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    await new Promise((r) => setTimeout(r, 1200));
    if (email === "admin@abccorp.com" && password === "secure123") {
      addNotification("Welcome back, Finance Manager!", "success");
      navigate("/dashboard");
    } else {
      setError("Invalid credentials. Try admin@abccorp.com / secure123");
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="grid-overlay"></div>
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="login-container">
        <div className="login-brand">
          <div className="brand-shield">
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
              <path d="M22 2L4 10V22C4 32 13 40.6 22 43C31 40.6 40 32 40 22V10L22 2Z" fill="url(#shield-grad)" stroke="rgba(34,211,238,0.4)" strokeWidth="1.5"/>
              <defs>
                <linearGradient id="shield-grad" x1="4" y1="2" x2="40" y2="43" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#06b6d4" stopOpacity="0.3"/>
                  <stop offset="1" stopColor="#6366f1" stopOpacity="0.5"/>
                </linearGradient>
              </defs>
              <text x="15" y="28" fontSize="14" fill="#22d3ee" fontWeight="bold">AI</text>
            </svg>
          </div>
          <div>
            <h1 className="brand-name">AgentPassport</h1>
            <p className="brand-tagline">Zero-Trust Identity Layer for AI Agents</p>
          </div>
        </div>

        <form className="login-form glass-card" onSubmit={handleLogin}>
          <div className="form-header">
            <h2>Secure Access</h2>
            <p>Identity verified access to the control center</p>
          </div>

          <div className="form-group">
            <label htmlFor="email-input">Email Address</label>
            <div className="input-wrapper">
              <span className="input-icon">✉</span>
              <input
                id="email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@abccorp.com"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password-input">Password</label>
            <div className="input-wrapper">
              <span className="input-icon">🔐</span>
              <input
                id="password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <button id="login-btn" type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? (
              <span className="btn-loading"><span className="spinner-sm"></span> Authenticating...</span>
            ) : (
              "Sign In Securely"
            )}
          </button>

          <div className="form-demo-hint">
            <span className="hint-badge">DEMO</span> Use credentials above for instant access
          </div>
        </form>

        <div className="login-badges">
          <div className="security-badge"><span>🔐</span> Ed25519 Signed</div>
          <div className="security-badge"><span>⛓</span> Blockchain Audit</div>
          <div className="security-badge"><span>🛡</span> Zero-Trust</div>
        </div>
      </div>
    </div>
  );
}
