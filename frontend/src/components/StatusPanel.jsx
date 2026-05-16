export function StatusPanel({ data, sendCommand }) {
  if (!data) return null;

  const modes = ['Chill', 'Standard', 'Sport', 'Track'];

  return (
    <div style={{
      background: '#0d1117', border: '1px solid #1e2938',
      borderRadius: 12, padding: '1rem 1.25rem',
    }}>
      <p style={{ margin: '0 0 12px', fontSize: 12, color: '#6b7280', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        Controls
      </p>

      {/* Drive mode selector */}
      <p style={{ fontSize: 11, color: '#4b5563', fontFamily: 'JetBrains Mono, monospace', margin: '0 0 6px' }}>Drive mode</p>
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {modes.map((mode) => (
          <button
            key={mode}
            onClick={() => sendCommand('set_drive_mode', mode)}
            style={{
              flex: 1, padding: '6px 0', fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
              background: data.driveMode === mode ? '#00d4aa' : '#1e2938',
              color: data.driveMode === mode ? '#000' : '#6b7280',
              border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: data.driveMode === mode ? 700 : 400,
              transition: 'all 0.2s',
            }}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Status rows */}
      {[
        { label: 'Autopilot', value: data.autopilot ? 'Active' : 'Off', active: data.autopilot },
        { label: 'Phase', value: data.phase, active: true },
        { label: 'Motor temp', value: `${data.motorTemp.toFixed(1)}°C`, active: data.motorTemp < 80 },
        { label: 'Cabin', value: `${data.cabinTemp}°C`, active: true },
        { label: 'Odometer', value: `${data.odometer.toLocaleString()} km`, active: true },
      ].map(({ label, value, active }) => (
        <div key={label} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '7px 0', borderBottom: '1px solid #1e2938', fontSize: 12,
          fontFamily: 'JetBrains Mono, monospace',
        }}>
          <span style={{ color: '#6b7280' }}>{label}</span>
          <span style={{ color: active ? '#f0f6fc' : '#ef4444' }}>{value}</span>
        </div>
      ))}

      {/* Autopilot toggle */}
      <button
        onClick={() => sendCommand('toggle_autopilot')}
        style={{
          width: '100%', marginTop: 12, padding: '8px 0',
          background: data.autopilot ? '#ef444420' : '#00d4aa20',
          border: `1px solid ${data.autopilot ? '#ef4444' : '#00d4aa'}`,
          borderRadius: 8, cursor: 'pointer',
          color: data.autopilot ? '#ef4444' : '#00d4aa',
          fontSize: 12, fontFamily: 'JetBrains Mono, monospace',
          transition: 'all 0.2s',
        }}
      >
        {data.autopilot ? 'Disable Autopilot' : 'Enable Autopilot'}
      </button>
    </div>
  );
}
