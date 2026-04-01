import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getTokenFromStorage } from "../utils/auth";
import AttackTimeline from "../components/AttackTimeline";
import AttackDistribution from "../components/AttackDistribution";
import RecommendationsPanel from "../components/RecommendationsPanel";

export default function Admin() {
  const [threats, setThreats] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [alertThreat, setAlertThreat] = useState(null);
  const lastSeenThreatKeyRef = useRef("");
  const alertsInitializedRef = useRef(false);
  const [activeTab, setActiveTab] = useState("threats"); // threats, analytics, quarantine, recommendations
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    const token = getTokenFromStorage();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [threatRes, blockedRes, recsRes, statsRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/admin/threats", { headers }),
        fetch("http://127.0.0.1:8000/admin/blocked", { headers }),
        fetch("http://127.0.0.1:8000/admin/recommendations", { headers }),
        fetch("http://127.0.0.1:8000/admin/statistics", { headers })
      ]);

      const threatData = await threatRes.json();
      const blockedData = await blockedRes.json();
      const recsData = await recsRes.json();
      const statsData = await statsRes.json();

      const sortedThreats = Array.isArray(threatData)
        ? [...threatData].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        : [];

      setThreats(sortedThreats);
      setBlocked(Array.isArray(blockedData) ? blockedData : []);
      setRecommendations(recsData.recommendations || []);
      setStatistics(statsData);
      setLastUpdated(new Date());

      if (sortedThreats.length > 0) {
        const latestThreat = sortedThreats[0];
        const latestKey = `${latestThreat.id || "noid"}-${latestThreat.timestamp}-${latestThreat.ip_address}-${latestThreat.attack_type}`;

        if (!alertsInitializedRef.current) {
          lastSeenThreatKeyRef.current = latestKey;
          alertsInitializedRef.current = true;
        } else if (latestKey !== lastSeenThreatKeyRef.current) {
          lastSeenThreatKeyRef.current = latestKey;
          setAlertThreat({
            attackType: latestThreat.attack_type,
            ip_address: latestThreat.ip_address,
            severity: latestThreat.severity,
            risk_score: latestThreat.risk_score,
            blockedByEngine: blockedData.some((b) => b.ip_address === latestThreat.ip_address)
          });
        }
      } else if (!alertsInitializedRef.current) {
        alertsInitializedRef.current = true;
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }, [navigate]);
  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      if (!document.hidden) fetchData();
    }, 1000);
    const onFocus = () => fetchData();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchData]);

  const getSeverityBadge = (severity) => {
    if (severity === "High") return { bg: "danger", icon: "🔴" };
    if (severity === "Medium") return { bg: "warning", icon: "🟠" };
    return { bg: "info", icon: "🔵" };
  };

  const formatRealtimeTimestamp = (timestamp) => {
    const date = new Date(timestamp);

    // Format as HH:MM:SS with date
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const dateStr = date.toLocaleDateString();

    return `${dateStr} ${hours}:${minutes}:${seconds}`;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const blockIpByAdmin = async (ipAddress, reason) => {
    const token = getTokenFromStorage();
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/admin/block-ip?ip_address=${ipAddress}&reason=${encodeURIComponent(reason || "Blocked by admin from dashboard")}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Unable to block IP");
      }
      await fetchData();
    } catch (err) {
      console.error(`Block failed: ${err.message}`);
    }
  };

  const blockThreatIp = async () => {
    if (!alertThreat) return;
    await blockIpByAdmin(
      alertThreat.ip_address,
      `${alertThreat.attackType} detected from admin alert`
    );
    setAlertThreat(null);
  };

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav className="navbar navbar-dark" style={styles.navbar}>
        <div className="container-fluid">
          <Link to="/" className="navbar-brand" style={styles.brand}>
            🔒 CyberIDS Admin Dashboard
          </Link>
          <button
            className="btn btn-outline-light"
            onClick={handleLogout}
            style={styles.logoutBtn}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container-fluid" style={styles.content}>
        {/* Page Title */}
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>⚡ Admin Control Center</h1>
          <p style={styles.pageSubtitle}>
            Real-time security monitoring and analysis
            <span className="live-indicator" style={{ color: "#4caf50", fontWeight: "bold", marginLeft: "10px" }}>● LIVE</span>
          </p>`r`n          <p style={styles.lastUpdatedText}>`r`n            Last updated: {lastUpdated ? formatRealtimeTimestamp(lastUpdated) : "Waiting for data..."}`r`n          </p>`r`n        </div>

        {/* Tab Navigation */}
        <div style={styles.tabsContainer}>
          <button
            onClick={() => setActiveTab("threats")}
            style={{
              ...styles.tabButton,
              ...(activeTab === "threats" ? styles.tabButtonActive : styles.tabButtonInactive)
            }}
          >
            🚀 Live Threats
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            style={{
              ...styles.tabButton,
              ...(activeTab === "analytics" ? styles.tabButtonActive : styles.tabButtonInactive)
            }}
          >
            📊 Analytics
          </button>
          <button
            onClick={() => setActiveTab("quarantine")}
            style={{
              ...styles.tabButton,
              ...(activeTab === "quarantine" ? styles.tabButtonActive : styles.tabButtonInactive)
            }}
          >
            🛑 Blocked IPs
          </button>
          <button
            onClick={() => setActiveTab("recommendations")}
            style={{
              ...styles.tabButton,
              ...(activeTab === "recommendations" ? styles.tabButtonActive : styles.tabButtonInactive)
            }}
          >
            💡 Recommendations
          </button>
        </div>

        {loading ? (
          <div style={styles.loading}>
            <p>Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Live Threats */}
            {activeTab === "threats" && (
              <div>
                {/* Stats Cards */}
                <div className="row mb-4">
                  <div className="col-lg-4 col-md-6 mb-4">
                    <div className="card h-100" style={styles.statCard}>
                      <div className="card-body">
                        <div style={styles.statRow}>
                          <div>
                            <h6 className="card-title text-muted" style={styles.statLabel}>Total Threats Detected</h6>
                            <h2 style={styles.statValue}>{threats.length}</h2>
                          </div>
                          <div style={styles.statIcon}>🚨</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4 col-md-6 mb-4">
                    <div className="card h-100" style={styles.statCard}>
                      <div className="card-body">
                        <div style={styles.statRow}>
                          <div>
                            <h6 className="card-title text-muted" style={styles.statLabel}>Blocked IPs</h6>
                            <h2 style={styles.statValue}>{blocked.length}</h2>
                          </div>
                          <div style={styles.statIcon}>🛑</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4 col-md-6 mb-4">
                    <div className="card h-100" style={styles.statCard}>
                      <div className="card-body">
                        <div style={styles.statRow}>
                          <div>
                            <h6 className="card-title text-muted" style={styles.statLabel}>Status</h6>
                            <h2 style={styles.statusActive}>● Active</h2>
                          </div>
                          <div style={styles.statIcon}>✅</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Threats Table */}
                <div className="card mb-4" style={styles.tableCard}>
                  <div className="card-header" style={styles.cardHeader}>
                    <h5 className="mb-0">📋 Recent Security Threats</h5>
                  </div>
                  <div className="card-body" style={styles.cardBody}>
                    {threats.length === 0 ? (
                      <div className="text-center py-5">
                        <p style={styles.noData}>No threats detected. Your network is secure!</p>
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <table className="table table-hover" style={styles.table}>
                          <thead style={styles.tableHead}>
                            <tr>
                              <th>Source IP</th>
                              <th>Attack Type</th>
                              <th>Severity</th>
                              <th>Risk Score</th>
                              <th>Time</th>
                              <th style={styles.actionHead}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {threats.map((t, i) => {
                              const severity = getSeverityBadge(t.severity);
                              return (
                                <tr key={i} style={styles.tableRow}>
                                  <td style={styles.ipCell}>{t.ip_address}</td>
                                  <td>{t.attack_type}</td>
                                  <td>
                                    <span className={`badge bg-${severity.bg}`} style={styles.badge}>
                                      {severity.icon} {t.severity}
                                    </span>
                                  </td>
                                  <td>
                                    <strong style={{ color: "#00d4ff" }}>{t.risk_score}</strong>
                                  </td>
                                  <td style={styles.timeCell}>
                                    <span style={{ fontWeight: "bold", color: "#4caf50" }}>
                                      ⏱️ {formatRealtimeTimestamp(t.timestamp)}
                                    </span>
                                  </td>
                                  <td style={styles.actionCell}>
                                    <button
                                      style={styles.rowBlockButton}
                                      onClick={() => blockIpByAdmin(t.ip_address, `${t.attack_type} detected in live threats`)}
                                    >
                                      Block IP
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Analytics */}
            {activeTab === "analytics" && (
              <div>
                {/* Stats Cards */}
                <div style={styles.statsGrid}>
                  <div style={styles.statCardAnalytics}>
                    <div style={styles.statIcon}>🚨</div>
                    <div>
                      <div style={styles.statValue}>{threats.length}</div>
                      <div style={styles.statLabel}>Total Threats</div>
                    </div>
                  </div>

                  <div style={styles.statCardAnalytics}>
                    <div style={styles.statIcon}>🛑</div>
                    <div>
                      <div style={styles.statValue}>{blocked.length}</div>
                      <div style={styles.statLabel}>Blocked IPs</div>
                    </div>
                  </div>

                  {statistics && (
                    <>
                      <div style={styles.statCardAnalytics}>
                        <div style={styles.statIcon}>⚠️</div>
                        <div>
                          <div style={styles.statValue}>{statistics.high_risk_threats}</div>
                          <div style={styles.statLabel}>High Risk</div>
                        </div>
                      </div>

                      <div style={styles.statCardAnalytics}>
                        <div style={styles.statIcon}>📊</div>
                        <div>
                          <div style={styles.statValue}>{Math.round(statistics.average_risk_score)}</div>
                          <div style={styles.statLabel}>Avg Risk Score</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Charts */}
                <AttackTimeline threats={threats} />
                {statistics && <AttackDistribution statistics={statistics} />}
              </div>
            )}

            {/* TAB 3: Quarantine IPs */}
            {activeTab === "quarantine" && (
              <div>
                {/* Quarantine Stats Card */}
                <div className="row mb-4">
                  <div className="col-lg-12 col-md-12 mb-4">
                    <div className="card h-100" style={styles.statCard}>
                      <div className="card-body">
                        <div style={styles.statRow}>
                          <div>
                            <h6 className="card-title text-muted" style={styles.statLabel}>Total Quarantined IPs</h6>
                            <h2 style={styles.statValue}>{blocked.length}</h2>
                          </div>
                          <div style={styles.statIcon}>🛑</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quarantine IPs List */}
                <div className="card" style={styles.tableCard}>
                  <div className="card-header" style={styles.cardHeader}>
                    <h5 className="mb-0">🛡️ Quarantined IP Addresses</h5>
                  </div>
                  <div className="card-body" style={styles.cardBody}>
                    {blocked.length === 0 ? (
                      <div className="text-center py-5">
                        <p style={styles.noData}>No IPs quarantined. System operating normally.</p>
                      </div>
                    ) : (
                      <div className="list-group">
                        {blocked.map((b, i) => (
                          <div key={i} className="list-group-item" style={styles.blockedItem}>
                            <div style={styles.blockedRow}>
                              <div>
                                <h6 style={styles.blockedIp}>{b.ip_address}</h6>
                                <small style={styles.blockedReason}>{b.reason}</small>
                              </div>
                              <span className="badge bg-danger" style={styles.blockedBadge}>Quarantined</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Recommendations */}
            {activeTab === "recommendations" && (
              <RecommendationsPanel recommendations={recommendations} />
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
          }
          50% {
            box-shadow: 0 0 20px rgba(0, 212, 255, 0.8);
          }
        }
        @keyframes live-pulse {
          0%, 100% {
            opacity: 1;
            text-shadow: 0 0 10px rgba(76, 175, 80, 0.5);
          }
          50% {
            opacity: 0.6;
            text-shadow: 0 0 20px rgba(76, 175, 80, 0.8);
          }
        }
        .live-indicator {
          animation: live-pulse 1.5s ease-in-out infinite;
        }
        .table-hover tbody tr:hover {
          background-color: rgba(0, 212, 255, 0.1);
        }
      `}</style>

      {alertThreat && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h4 style={styles.modalTitle}>Attack Detected</h4>
            <p style={styles.modalText}><strong>Type:</strong> {alertThreat.attackType}</p>
            <p style={styles.modalText}><strong>Source IP:</strong> {alertThreat.ip_address}</p>
            <p style={styles.modalText}><strong>Severity:</strong> {alertThreat.severity}</p>
            <p style={styles.modalText}><strong>Risk Score:</strong> {alertThreat.risk_score}</p>
            <p style={styles.modalText}>
              <strong>Engine Auto-Block:</strong> {alertThreat.blockedByEngine ? "Yes" : "No"}
            </p>
            <div style={styles.modalActions}>
              <button style={styles.blockButton} onClick={blockThreatIp}>Block This IP</button>
              <button style={styles.dismissButton} onClick={() => setAlertThreat(null)}>Dismiss</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: "linear-gradient(135deg, #0a0e27 0%, #1a2847 100%)",
    minHeight: "100vh"
  },
  navbar: {
    background: "linear-gradient(90deg, #0f172e 0%, #1a2847 100%)",
    borderBottom: "2px solid #00d4ff",
    boxShadow: "0 2px 15px rgba(0, 212, 255, 0.1)",
    padding: "1rem 0"
  },
  brand: {
    fontSize: "1.5rem",
    color: "#00d4ff",
    letterSpacing: "1px",
    fontWeight: "bold"
  },
  logoutBtn: {
    borderColor: "#00d4ff",
    color: "#00d4ff",
    padding: "0.5rem 1.5rem"
  },
  content: {
    padding: "2rem 1rem"
  },
  pageHeader: {
    marginBottom: "2rem",
    paddingBottom: "1.5rem",
    borderBottom: "2px solid rgba(0, 212, 255, 0.2)"
  },
  pageTitle: {
    color: "#00d4ff",
    fontWeight: "bold",
    fontSize: "2.5rem",
    textShadow: "0 0 20px rgba(0, 212, 255, 0.3)",
    marginBottom: "0.5rem"
  },
  pageSubtitle: {
    color: "#64b5f6",
    fontSize: "1.1rem"
  },
  lastUpdatedText: {
    color: "#9fb3d1",
    fontSize: "0.9rem",
    marginTop: "0.35rem",
    marginBottom: 0
  },
  tabsContainer: {
    display: "flex",
    gap: "10px",
    marginBottom: "25px",
    flexWrap: "wrap"
  },
  tabButton: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    fontSize: "1rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease"
  },
  tabButtonActive: {
    background: "linear-gradient(90deg, #00d4ff 0%, #0099cc 100%)",
    color: "#0a0e27"
  },
  tabButtonInactive: {
    background: "rgba(0, 212, 255, 0.1)",
    color: "#00d4ff",
    border: "1px solid rgba(0, 212, 255, 0.3)"
  },
  loading: {
    textAlign: "center",
    color: "#90caf9",
    padding: "60px 20px"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
    marginBottom: "30px"
  },
  statCardAnalytics: {
    background: "linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(0, 153, 204, 0.05) 100%)",
    border: "2px solid rgba(0, 212, 255, 0.3)",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px"
  },
  statCard: {
    background: "linear-gradient(135deg, #0f172e 0%, #1a2847 100%)",
    border: "1px solid rgba(0, 212, 255, 0.3)",
    borderRadius: "10px",
    color: "#e0e0e0",
    transition: "all 0.3s ease"
  },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },
  statLabel: {
    color: "#90caf9",
    fontWeight: "500",
    fontSize: "0.9rem"
  },
  statValue: {
    color: "#00d4ff",
    fontWeight: "bold",
    fontSize: "2.5rem",
    marginTop: "0.5rem"
  },
  statusActive: {
    color: "#4caf50",
    fontWeight: "bold",
    fontSize: "2.5rem",
    marginTop: "0.5rem"
  },
  statIcon: {
    fontSize: "2.5rem"
  },
  tableCard: {
    background: "linear-gradient(135deg, #0f172e 0%, #1a2847 100%)",
    border: "1px solid rgba(0, 212, 255, 0.3)",
    borderRadius: "10px",
    color: "#e0e0e0"
  },
  cardHeader: {
    background: "rgba(0, 212, 255, 0.1)",
    borderBottom: "1px solid rgba(0, 212, 255, 0.2)",
    color: "#00d4ff",
    fontWeight: "bold"
  },
  cardBody: {
    background: "rgba(0, 212, 255, 0.02)"
  },
  table: {
    color: "#e0e0e0"
  },
  tableHead: {
    background: "rgba(0, 212, 255, 0.05)",
    color: "#00d4ff",
    fontWeight: "bold"
  },
  actionHead: {
    textAlign: "center",
    minWidth: "130px"
  },
  tableRow: {
    borderBottom: "1px solid rgba(0, 212, 255, 0.1)"
  },
  ipCell: {
    fontFamily: "monospace",
    color: "#00d4ff",
    fontWeight: "bold"
  },
  timeCell: {
    color: "#90caf9",
    fontSize: "0.9rem"
  },
  actionCell: {
    textAlign: "center"
  },
  badge: {
    padding: "0.5rem 0.75rem"
  },
  noData: {
    color: "#90caf9",
    fontSize: "1rem"
  },
  blockedItem: {
    background: "rgba(0, 212, 255, 0.05)",
    borderLeft: "3px solid #ff6b6b",
    borderRadius: "5px",
    marginBottom: "10px"
  },
  blockedRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  blockedIp: {
    color: "#ff6b6b",
    fontFamily: "monospace",
    fontWeight: "bold",
    marginBottom: "0.3rem"
  },
  blockedReason: {
    color: "#b0bec5"
  },
  blockedBadge: {
    padding: "0.5rem 1rem"
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.65)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    padding: "1rem"
  },
  modalCard: {
    width: "100%",
    maxWidth: "460px",
    background: "linear-gradient(135deg, #0f172e 0%, #1a2847 100%)",
    border: "1px solid rgba(0, 212, 255, 0.35)",
    borderRadius: "12px",
    padding: "20px",
    color: "#e0e0e0"
  },
  modalTitle: {
    color: "#ff6b6b",
    marginBottom: "12px"
  },
  modalText: {
    marginBottom: "8px"
  },
  modalActions: {
    display: "flex",
    gap: "10px",
    marginTop: "16px",
    flexWrap: "wrap"
  },
  blockButton: {
    background: "#ff6b6b",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 14px",
    fontWeight: "700",
    cursor: "pointer"
  },
  dismissButton: {
    background: "transparent",
    color: "#90caf9",
    border: "1px solid #90caf9",
    borderRadius: "8px",
    padding: "10px 14px",
    cursor: "pointer"
  },
  rowBlockButton: {
    background: "linear-gradient(180deg, #ff6b6b 0%, #e04747 100%)",
    color: "#fff",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    borderRadius: "999px",
    padding: "6px 12px",
    fontSize: "0.8rem",
    fontWeight: "600",
    cursor: "pointer",
    letterSpacing: "0.2px"
  }
};



