import { useState } from 'react';

export default function RecommendationsPanel({ recommendations }) {
  const [expandedId, setExpandedId] = useState(null);
  const [sortBy, setSortBy] = useState('priority'); // priority, severity, type
  const [filterType, setFilterType] = useState('all');

  // Map recommendation types to icons
  const typeIcons = {
    rate_limiting: '⏱️',
    firewall_rule: '🧱',
    authentication: '🔐',
    input_validation: '✅',
    security_practice: '🛡️'
  };

  const severityBadgeColor = (severity) => {
    const colors = {
      'Critical': '#ff1744',
      'High': '#ff6b6b',
      'Medium': '#ffa500',
      'Low': '#4dabf7'
    };
    return colors[severity] || '#64b5f6';
  };

  // Filter recommendations
  const filteredRecs = filterType === 'all'
    ? recommendations
    : recommendations.filter(r => r.type === filterType);

  // Sort recommendations
  const sortedRecs = [...filteredRecs].sort((a, b) => {
    if (sortBy === 'priority') return a.priority - b.priority;
    if (sortBy === 'severity') {
      const severityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
      return (severityOrder[a.severity] || 999) - (severityOrder[b.severity] || 999);
    }
    return a.type.localeCompare(b.type);
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>💡 AI Security Recommendations</h3>
        <span style={styles.badge}>{recommendations.length} recommendations</span>
      </div>

      {recommendations.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>✅ No threats detected. Your system is secure!</p>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div style={styles.controls}>
            <div style={styles.controlGroup}>
              <label style={styles.label}>Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={styles.select}
              >
                <option value="priority">Priority</option>
                <option value="severity">Severity</option>
                <option value="type">Type</option>
              </select>
            </div>

            <div style={styles.controlGroup}>
              <label style={styles.label}>Filter by:</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={styles.select}
              >
                <option value="all">All Types</option>
                <option value="rate_limiting">Rate Limiting</option>
                <option value="firewall_rule">Firewall Rules</option>
                <option value="authentication">Authentication</option>
                <option value="input_validation">Input Validation</option>
              </select>
            </div>
          </div>

          {/* Recommendations List */}
          <div style={styles.listContainer}>
            {sortedRecs.length === 0 ? (
              <p style={styles.noResults}>No recommendations match your filters</p>
            ) : (
              sortedRecs.map((rec, index) => (
                <div
                  key={rec.id}
                  style={{
                    ...styles.recCard,
                    borderLeftColor: severityBadgeColor(rec.severity)
                  }}
                  onClick={() => setExpandedId(expandedId === rec.id ? null : rec.id)}
                >
                  {/* Card Header */}
                  <div style={styles.cardHeader}>
                    <div style={styles.headerLeft}>
                      <span style={styles.typeIcon}>
                        {typeIcons[rec.type] || '🛡️'}
                      </span>
                      <div>
                        <h5 style={styles.recTitle}>{rec.title}</h5>
                        <p style={styles.recDescription}>{rec.description}</p>
                      </div>
                    </div>
                    <div style={styles.badges}>
                      <span
                        style={{
                          ...styles.badge,
                          backgroundColor: `${severityBadgeColor(rec.severity)}33`,
                          color: severityBadgeColor(rec.severity)
                        }}
                      >
                        {rec.severity}
                      </span>
                      <span
                        style={{
                          ...styles.badge,
                          backgroundColor: '#00d4ff33',
                          color: '#00d4ff'
                        }}
                      >
                        P{rec.priority}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === rec.id && (
                    <div style={styles.expandedContent}>
                      <div style={styles.detailSection}>
                        <h6 style={styles.detailTitle}>📋 Implementation:</h6>
                        <p style={styles.detailText}>{rec.implementation}</p>
                      </div>

                      <div style={styles.detailSection}>
                        <h6 style={styles.detailTitle}>💪 Impact:</h6>
                        <p style={styles.detailText}>{rec.impact}</p>
                      </div>

                      <div style={styles.detailSection}>
                        <h6 style={styles.detailTitle}>🎯 Attacks Detected:</h6>
                        <div style={styles.attackList}>
                          {rec.attacks_detected.map((attack, idx) => (
                            <span key={idx} style={styles.attackTag}>
                              {attack}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={styles.expandHint}>
                        Click to collapse ↑
                      </div>
                    </div>
                  )}

                  {/* Collapse Hint */}
                  {expandedId !== rec.id && (
                    <div style={styles.collapseHint}>
                      Click to expand details →
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: 'linear-gradient(135deg, rgba(15, 23, 46, 0.8) 0%, rgba(26, 40, 71, 0.8) 100%)',
    border: '2px solid rgba(0, 212, 255, 0.2)',
    borderRadius: '12px',
    padding: '25px',
    marginTop: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '15px',
    borderBottom: '1px solid rgba(0, 212, 255, 0.2)'
  },
  title: {
    color: '#00d4ff',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    margin: 0
  },
  badge: {
    background: 'rgba(0, 212, 255, 0.1)',
    color: '#00d4ff',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '600',
    border: '1px solid rgba(0, 212, 255, 0.3)'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px'
  },
  emptyText: {
    color: '#81c784',
    fontSize: '1rem'
  },
  controls: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '20px',
    padding: '15px',
    background: 'rgba(0, 212, 255, 0.05)',
    borderRadius: '8px'
  },
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  label: {
    color: '#90caf9',
    fontSize: '0.9rem',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  },
  select: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid #00d4ff',
    color: '#e0e0e0',
    padding: '6px 10px',
    borderRadius: '6px',
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  listContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  noResults: {
    color: '#90caf9',
    textAlign: 'center',
    padding: '30px 20px'
  },
  recCard: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    borderLeft: '4px solid #00d4ff',
    borderRadius: '8px',
    padding: '15px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    ':hover': {
      background: 'rgba(255, 255, 255, 0.05)',
      borderColor: 'rgba(0, 212, 255, 0.4)'
    }
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '15px'
  },
  headerLeft: {
    display: 'flex',
    gap: '12px',
    flex: 1
  },
  typeIcon: {
    fontSize: '1.5rem',
    minWidth: '30px'
  },
  recTitle: {
    color: '#00d4ff',
    fontSize: '1rem',
    fontWeight: '700',
    margin: '0 0 4px 0'
  },
  recDescription: {
    color: '#90caf9',
    fontSize: '0.9rem',
    margin: 0
  },
  badges: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  expandedContent: {
    marginTop: '15px',
    paddingTop: '15px',
    borderTop: '1px solid rgba(0, 212, 255, 0.1)'
  },
  detailSection: {
    marginBottom: '12px'
  },
  detailTitle: {
    color: '#00d4ff',
    fontSize: '0.95rem',
    fontWeight: '700',
    margin: '0 0 6px 0'
  },
  detailText: {
    color: '#b0bec5',
    fontSize: '0.9rem',
    margin: '0',
    lineHeight: '1.4'
  },
  attackList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  attackTag: {
    background: 'rgba(0, 212, 255, 0.1)',
    color: '#00d4ff',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.85rem',
    border: '1px solid rgba(0, 212, 255, 0.2)'
  },
  expandHint: {
    color: '#64b5f6',
    fontSize: '0.85rem',
    textAlign: 'right',
    marginTop: '8px',
    fontStyle: 'italic'
  },
  collapseHint: {
    color: '#64b5f6',
    fontSize: '0.85rem',
    textAlign: 'right',
    marginTop: '8px',
    fontStyle: 'italic'
  }
};
