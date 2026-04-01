import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTokenFromStorage } from '../utils/auth';
import AttackTimeline from '../components/AttackTimeline';
import AttackDistribution from '../components/AttackDistribution';

export default function AdminAnalytics() {
  const navigate = useNavigate();
  const [threats, setThreats] = useState([]);
  const [blockedIps, setBlockedIps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('recent'); // recent, attacks, date

  useEffect(() => {
    const token = getTokenFromStorage();
    if (!token) {
      navigate('/login');
      return;
    }

    fetchAnalyticsData(token);
    const interval = setInterval(() => fetchAnalyticsData(token), 3000);
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchAnalyticsData = async (token) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch all required endpoints
      const [threatsRes, blockedRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/admin/threats', { headers }),
        fetch('http://127.0.0.1:8000/admin/blocked', { headers })
      ]);

      if (!threatsRes.ok || !blockedRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const threatsData = await threatsRes.json();
      const blockedData = await blockedRes.json();
      setThreats(threatsData);
      setBlockedIps(blockedData);
      setError('');
    } catch (err) {
      setError('Failed to load analytics data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Sort blocked IPs
  const getSortedIps = () => {
    const ipsCopy = [...blockedIps];

    if (sortBy === 'recent') {
      return ipsCopy.reverse();
    } else if (sortBy === 'attacks') {
      // Count attacks per IP
      const ipAttackCounts = {};
      threats.forEach(threat => {
        ipAttackCounts[threat.ip_address] = (ipAttackCounts[threat.ip_address] || 0) + 1;
      });
      return ipsCopy.sort((a, b) => (ipAttackCounts[b.ip_address] || 0) - (ipAttackCounts[a.ip_address] || 0));
    }
    return ipsCopy;
  };

  const countAttacksPerIp = (ip) => {
    return threats.filter(t => t.ip_address === ip).length;
  };

  const sortedBlockedIps = getSortedIps();
  const derivedStatistics = useMemo(() => {
    const attack_types = {};
    const severity_distribution = {};
    let high_risk_threats = 0;
    let total_risk = 0;

    threats.forEach((threat) => {
      const type = threat.attack_type || 'Unknown';
      const severity = threat.severity || 'Unknown';
      const riskScore = Number(threat.risk_score || 0);

      attack_types[type] = (attack_types[type] || 0) + 1;
      severity_distribution[severity] = (severity_distribution[severity] || 0) + 1;
      if (riskScore >= 70) {
        high_risk_threats += 1;
      }
      total_risk += riskScore;
    });

    return {
      total_threats: threats.length,
      total_blocked_ips: blockedIps.length,
      attack_types,
      severity_distribution,
      high_risk_threats,
      average_risk_score: threats.length ? total_risk / threats.length : 0
    };
  }, [threats, blockedIps]);

  return (
    <div style={styles.container}>
      <nav className="navbar navbar-dark" style={styles.navbar}>
        <div className="container-fluid">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={styles.brand}>🔒 CyberIDS Analytics</span>
          </div>
          <button
            className="btn btn-sm"
            onClick={() => {
              localStorage.removeItem('token');
              navigate('/');
            }}
            style={styles.logoutBtn}
          >
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.content}>
        {error && (
          <div className="alert alert-danger" style={styles.alert}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={styles.loading}>
            <p>Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statIcon}>🚨</div>
                <div>
                  <div style={styles.statValue}>{threats.length}</div>
                  <div style={styles.statLabel}>Total Threats</div>
                </div>
              </div>

              <div style={styles.statCard}>
                <div style={styles.statIcon}>🛑</div>
                <div>
                  <div style={styles.statValue}>{blockedIps.length}</div>
                  <div style={styles.statLabel}>Blocked IPs</div>
                </div>
              </div>

              <div style={styles.statCard}>
                <div style={styles.statIcon}>⚠️</div>
                <div>
                  <div style={styles.statValue}>{derivedStatistics.high_risk_threats}</div>
                  <div style={styles.statLabel}>High Risk</div>
                </div>
              </div>

              <div style={styles.statCard}>
                <div style={styles.statIcon}>📊</div>
                <div>
                  <div style={styles.statValue}>{Math.round(derivedStatistics.average_risk_score)}</div>
                  <div style={styles.statLabel}>Avg Risk Score</div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div style={styles.chartsSection}>
              {/* Attack Timeline */}
              <AttackTimeline threats={threats} />

              {/* Distribution Charts */}
              <AttackDistribution statistics={derivedStatistics} />
            </div>

            {/* Blocked IPs Section */}
            <div style={styles.blockedIpsSection}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>🚫 Blocked IPs</h3>
                <div style={styles.controls}>
                  <label style={styles.label}>Sort by:</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={styles.select}
                  >
                    <option value="recent">Most Recent</option>
                    <option value="attacks">Most Attacks</option>
                  </select>
                </div>
              </div>

              {sortedBlockedIps.length === 0 ? (
                <p style={styles.emptyText}>No blocked IPs yet</p>
              ) : (
                <div style={styles.tableWrapper}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.tableHeader}>
                        <th style={styles.th}>IP Address</th>
                        <th style={styles.th}>Reason</th>
                        <th style={styles.th}>Attacks</th>
                        <th style={styles.th}>Blocked At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedBlockedIps.map((ip, index) => (
                        <tr key={index} style={styles.tableRow}>
                          <td style={styles.td}>
                            <span style={styles.ipBadge}>{ip.ip_address}</span>
                          </td>
                          <td style={styles.td}>
                            <span style={styles.reasonText}>{ip.reason}</span>
                          </td>
                          <td style={styles.td}>
                            <span style={styles.attackCount}>{countAttacksPerIp(ip.ip_address)}</span>
                          </td>
                          <td style={styles.td}>
                            <span style={styles.timestamp}>
                              {new Date(ip.blocked_at).toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'linear-gradient(135deg, #0a0e27 0%, #1a2847 50%, #2a4877 100%)',
    minHeight: '100vh'
  },
  navbar: {
    background: 'linear-gradient(90deg, #0f172e 0%, #1a2847 100%)',
    borderBottom: '2px solid #00d4ff'
  },
  brand: {
    fontSize: '1.5rem',
    color: '#00d4ff',
    letterSpacing: '2px',
    fontWeight: 'bold'
  },
  logoutBtn: {
    background: 'linear-gradient(90deg, #00d4ff 0%, #0099cc 100%)',
    color: '#0a0e27',
    border: 'none',
    fontWeight: 'bold'
  },
  content: {
    padding: '30px 20px',
    maxWidth: '1400px',
    margin: '0 auto'
  },
  alert: {
    marginBottom: '20px'
  },
  loading: {
    textAlign: 'center',
    color: '#90caf9',
    padding: '60px 20px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '30px'
  },
  statCard: {
    background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(0, 153, 204, 0.05) 100%)',
    border: '2px solid rgba(0, 212, 255, 0.3)',
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    transition: 'all 0.3s ease'
  },
  statIcon: {
    fontSize: '2.5rem'
  },
  statValue: {
    color: '#00d4ff',
    fontSize: '2rem',
    fontWeight: 'bold',
    margin: 0
  },
  statLabel: {
    color: '#90caf9',
    fontSize: '0.9rem',
    margin: 0
  },
  chartsSection: {
    marginBottom: '30px'
  },
  blockedIpsSection: {
    background: 'linear-gradient(135deg, rgba(15, 23, 46, 0.8) 0%, rgba(26, 40, 71, 0.8) 100%)',
    border: '2px solid rgba(0, 212, 255, 0.2)',
    borderRadius: '12px',
    padding: '25px'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '15px',
    borderBottom: '1px solid rgba(0, 212, 255, 0.2)'
  },
  sectionTitle: {
    color: '#00d4ff',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    margin: 0
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  label: {
    color: '#90caf9',
    fontSize: '0.9rem',
    fontWeight: '600'
  },
  select: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid #00d4ff',
    color: '#e0e0e0',
    padding: '6px 10px',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  emptyText: {
    color: '#90caf9',
    textAlign: 'center',
    padding: '30px 20px'
  },
  tableWrapper: {
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  tableHeader: {
    background: 'rgba(0, 212, 255, 0.1)',
    borderBottom: '2px solid rgba(0, 212, 255, 0.3)'
  },
  th: {
    color: '#00d4ff',
    padding: '12px',
    textAlign: 'left',
    fontWeight: '600'
  },
  tableRow: {
    borderBottom: '1px solid rgba(0, 212, 255, 0.1)',
    transition: 'background 0.2s ease'
  },
  td: {
    color: '#b0bec5',
    padding: '12px'
  },
  ipBadge: {
    background: 'rgba(0, 212, 255, 0.15)',
    color: '#00d4ff',
    padding: '6px 12px',
    borderRadius: '6px',
    fontFamily: 'monospace',
    fontSize: '0.9rem',
    fontWeight: '600'
  },
  reasonText: {
    color: '#ff6b6b'
  },
  attackCount: {
    background: 'rgba(255, 107, 107, 0.15)',
    color: '#ff6b6b',
    padding: '4px 8px',
    borderRadius: '4px',
    fontWeight: '600'
  },
  timestamp: {
    color: '#90caf9',
    fontSize: '0.85rem'
  }
};
