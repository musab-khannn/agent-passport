import { createContext, useContext, useState, useCallback } from "react";
import { AGENTS, SECURITY_INCIDENTS, ACTIVITY_FEED, AUDIT_LOG } from "../data/mockData";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user] = useState({ name: "Finance Manager", email: "admin@abccorp.com", role: "Admin" });
  const [agents, setAgents] = useState(AGENTS);
  const [incidents, setIncidents] = useState(SECURITY_INCIDENTS);
  const [activityFeed, setActivityFeed] = useState(ACTIVITY_FEED);
  const [auditLog] = useState(AUDIT_LOG);
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((msg, type = "info") => {
    const id = Date.now();
    setNotifications((n) => [...n, { id, msg, type }]);
    setTimeout(() => setNotifications((n) => n.filter((x) => x.id !== id)), 5000);
  }, []);

  const freezeAgent = useCallback((agentId) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === agentId ? { ...a, status: "frozen", riskLevel: "CRITICAL" } : a))
    );
    addNotification(`Agent ${agentId} has been FROZEN. All capabilities revoked.`, "critical");
  }, [addNotification]);

  const revokeAgent = useCallback((agentId) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === agentId ? { ...a, status: "revoked", riskLevel: "CRITICAL", trustScore: 0 } : a))
    );
    addNotification(`Agent ${agentId} credentials REVOKED.`, "critical");
  }, [addNotification]);

  const reactivateAgent = useCallback((agentId) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId ? { ...a, status: "active", riskLevel: a.trustScore > 70 ? "LOW" : "MEDIUM" } : a
      )
    );
    addNotification(`Agent ${agentId} reactivated.`, "success");
  }, [addNotification]);

  const addIncident = useCallback((incident) => {
    setIncidents((prev) => [incident, ...prev]);
    addNotification(`🚨 Security Incident: ${incident.attackType} — ${incident.status}`, "critical");
  }, [addNotification]);

  const addActivity = useCallback((entry) => {
    setActivityFeed((prev) => [entry, ...prev.slice(0, 49)]);
  }, []);

  const updateTrustScore = useCallback((agentId, delta) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId
          ? {
              ...a,
              trustScore: Math.max(0, Math.min(100, a.trustScore + delta)),
              blockedActions: delta < 0 ? a.blockedActions + 1 : a.blockedActions,
              anomalousAttempts: delta < 0 ? a.anomalousAttempts + 1 : a.anomalousAttempts,
            }
          : a
      )
    );
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        agents,
        incidents,
        activityFeed,
        auditLog,
        notifications,
        addNotification,
        freezeAgent,
        revokeAgent,
        reactivateAgent,
        addIncident,
        addActivity,
        updateTrustScore,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
