export function MetricCard({ label, value, unit, icon: Icon, color = '#00d4aa', trend }) {
  return (
    <div style={{
      background: '#0d1117',
      border: '1px solid #1e2938',
      borderRadius: 12,
      padding: '1rem 1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: 80, height: 80,
        background: color,
        opacity: 0.04,
        borderRadius: '0 12px 0 80px',
      }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {Icon && <Icon size={14} color={color} />}
        <span style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'JetBrains Mono, monospace' }}>
          {label}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span style={{ fontSize: 28, fontWeight: 700, color: '#f0f6fc', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
          {value ?? '—'}
        </span>
        {unit && (
          <span style={{ fontSize: 13, color: '#6b7280', fontFamily: 'JetBrains Mono, monospace' }}>
            {unit}
          </span>
        )}
      </div>
      {trend !== undefined && (
        <span style={{ fontSize: 11, color: trend >= 0 ? '#22c55e' : '#ef4444', fontFamily: 'JetBrains Mono, monospace' }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}
        </span>
      )}
    </div>
  );
}
