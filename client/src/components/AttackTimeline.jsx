import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AttackTimeline({ threats }) {
  // Group threats by day for overall analytics (not real-time slices)
  const groupByDay = () => {
    if (!threats || threats.length === 0) {
      return [];
    }

    const dayCounts = {};

    threats.forEach((threat) => {
      const date = new Date(threat.timestamp);
      const dayKey = date.toISOString().slice(0, 10); // YYYY-MM-DD for stable sorting
      dayCounts[dayKey] = (dayCounts[dayKey] || 0) + 1;
    });

    return Object.entries(dayCounts)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([day, count]) => ({
        time: new Date(day).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
        attacks: count
      }));
  };

  const data = groupByDay();

  return (
    <div style={styles.container}>
      <h4 style={styles.title}>🗓️ Attack Timeline (All Time)</h4>
      {data.length === 0 ? (
        <p style={styles.noData}>No attack data available</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 212, 255, 0.1)" />
            <XAxis
              dataKey="time"
              stroke="#64b5f6"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              stroke="#64b5f6"
              style={{ fontSize: '12px' }}
            />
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
            />
            <Line
              type="monotone"
              dataKey="attacks"
              stroke="#00d4ff"
              strokeWidth={2}
              dot={{ fill: '#00d4ff', r: 4 }}
              activeDot={{ r: 6 }}
              name="Attacks"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: 'linear-gradient(135deg, rgba(15, 23, 46, 0.5) 0%, rgba(26, 40, 71, 0.5) 100%)',
    border: '1px solid rgba(0, 212, 255, 0.3)',
    borderRadius: '10px',
    padding: '20px',
    marginBottom: '20px',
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
    padding: '40px 20px'
  }
};
