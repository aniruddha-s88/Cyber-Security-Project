import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

export default function AttackDistribution({ statistics }) {
  const attackColors = {
    'Brute Force Attack': '#ff6b6b',
    'SQL Injection': '#ffa500',
    'XSS Attack': '#ffd700',
    'DoS Attack': '#9d4edd'
  };

  const severityColors = {
    'High': '#ff6b6b',
    'Medium': '#ffa500',
    'Low': '#4dabf7'
  };

  // Format attack type data for pie chart
  const attackTypeData = statistics.attack_types
    ? Object.entries(statistics.attack_types).map(([type, count]) => ({
        name: type,
        value: count,
        color: attackColors[type] || '#64b5f6'
      }))
    : [];

  // Format severity data for pie chart
  const severityData = statistics.severity_distribution
    ? Object.entries(statistics.severity_distribution).map(([severity, count]) => ({
        name: severity,
        value: count,
        color: severityColors[severity] || '#64b5f6'
      }))
    : [];

  const renderCustomLabel = ({ name, value, percent }) => {
    return `${value}`;
  };

  return (
    <div style={styles.container}>
      <div style={styles.chartsGrid}>
        {/* Attack Type Distribution */}
        <div style={styles.chartBox}>
          <h4 style={styles.title}>🎯 Attack Type Distribution</h4>
          {attackTypeData.length === 0 ? (
            <p style={styles.noData}>No attack data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={attackTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {attackTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #00d4ff',
                    borderRadius: '8px',
                    color: '#0f172e'
                  }}
                  wrapperStyle={{ zIndex: 10, pointerEvents: 'none' }}
                  formatter={(value) => [`${value} attacks`, 'Count']}
                />
                <Legend
                  wrapperStyle={{ color: '#b0bec5' }}
                  verticalAlign="bottom"
                  height={36}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Severity Distribution */}
        <div style={styles.chartBox}>
          <h4 style={styles.title}>⚠️ Risk Score Distribution</h4>
          {severityData.length === 0 ? (
            <p style={styles.noData}>No severity data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #00d4ff',
                    borderRadius: '8px',
                    color: '#0f172e'
                  }}
                  wrapperStyle={{ zIndex: 10, pointerEvents: 'none' }}
                  formatter={(value) => [`${value} threats`, 'Count']}
                />
                <Legend
                  wrapperStyle={{ color: '#b0bec5' }}
                  verticalAlign="bottom"
                  height={36}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    marginBottom: '20px'
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '20px',
    overflow: 'visible'
  },
  chartBox: {
    background: 'linear-gradient(135deg, rgba(15, 23, 46, 0.5) 0%, rgba(26, 40, 71, 0.5) 100%)',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    borderRadius: '10px',
    padding: '20px',
    overflow: 'visible'
  },
  title: {
    color: '#00d4ff',
    marginBottom: '15px',
    fontSize: '1.1rem',
    fontWeight: 'bold'
  },
  noData: {
    color: '#90caf9',
    textAlign: 'center',
    padding: '60px 20px'
  }
};
