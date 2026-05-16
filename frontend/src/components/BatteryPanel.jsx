export function BatteryPanel({ data }) {
  if (!data) return null;

  const pct = data.batteryPct;
  const color = pct > 50 ? '#00d4aa' : pct > 20 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{
      background: '#0d1117', border: '1px solid #1e2938',
      borderRadius: 12, padding: '1rem 1.25rem',
    }}>
      <p style={{ margin: '0 0 12px', fontSize: 12, color: '#6b7280', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        Battery
      </p>

      {/* Main battery bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ flex: 1, height: 20, background: '#1e2938', borderRadius: 6, overflow: 'hidden', position: 'relative' }}>
          <div style={{
            width: `${pct}%`, height: '100%',
            background: `linear-gradient(90deg, ${color}99, ${color})`,
            borderRadius: 6,
            transition: 'width 0.8s ease',
          }} />
        </div>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color, fontSize: 16, minWidth: 48 }}>
          {pct.toFixed(1)}%
        </span>
      </div>

      {/* Sub metrics */}
      {[
        { label: 'Temp', value: `${data.batteryTemp.toFixed(1)}°C`, bar: data.batteryTemp / 60, color: '#3b82f6' },
        { label: 'Range', value: `${data.rangeKm} km`, bar: data.rangeKm / 600, color: '#8b5cf6' },
        { label: 'Power', value: `${data.powerKw > 0 ? '+' : ''}${data.powerKw.toFixed(1)} kW`, bar: Math.abs(data.powerKw) / 150, color: data.powerKw < 0 ? '#00d4aa' : '#f59e0b' },
      ].map(({ label, value, bar, color: c }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
          <span style={{ color: '#6b7280', fontFamily: 'JetBrains Mono, monospace', width: 44 }}>{label}</span>
          <div style={{ flex: 1, height: 4, background: '#1e2938', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(bar * 100, 100)}%`, height: '100%', background: c, borderRadius: 2, transition: 'width 0.8s ease' }} />
          </div>
          <span style={{ color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace', minWidth: 68, textAlign: 'right' }}>{value}</span>
        </div>
      ))}

      {data.powerKw < 0 && (
        <div style={{ marginTop: 8, padding: '4px 10px', background: '#00d4aa15', border: '1px solid #00d4aa30', borderRadius: 6, fontSize: 11, color: '#00d4aa', fontFamily: 'JetBrains Mono, monospace' }}>
          ⚡ Regen braking active
        </div>
      )}
    </div>
  );
}
