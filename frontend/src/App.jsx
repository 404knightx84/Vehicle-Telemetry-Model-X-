import { useTelemetry } from './hooks/useTelemetry';
import { MetricCard } from './components/MetricCard';
import { LiveChart } from './components/LiveChart';
import { BatteryPanel } from './components/BatteryPanel';
import { StatusPanel } from './components/StatusPanel';
import { Zap, Thermometer, Gauge, Navigation, Wifi, WifiOff, Clock } from 'lucide-react';

export default function App() {
  const { data, history, connected, latency, sendCommand } = useTelemetry();

  return (
    <div style={{
      minHeight: '100vh',
      background: '#060b12',
      color: '#f0f6fc',
      fontFamily: 'Inter, sans-serif',
      padding: '1.5rem',
    }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: '#f0f6fc' }}>
            Vehicle Telemetry
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#4b5563', fontFamily: 'JetBrains Mono, monospace' }}>
            VIN · {data?.vin ?? '—'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {latency && (
            <span style={{ fontSize: 11, color: '#4b5563', fontFamily: 'JetBrains Mono, monospace', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> {latency}ms
            </span>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: connected ? '#00d4aa' : '#ef4444' }}>
            {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {connected ? 'Live' : 'Reconnecting...'}
            {connected && (
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#00d4aa', display: 'inline-block', animation: 'pulse 1.4s ease-in-out infinite' }} />
            )}
          </div>
        </div>
      </div>

      {/* Metric cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        <MetricCard label="Speed" value={data?.speed} unit="km/h" icon={Gauge} color="#00d4aa" />
        <MetricCard label="Battery" value={data?.batteryPct?.toFixed(1)} unit="%" icon={Zap} color="#3b82f6" />
        <MetricCard label="Motor Temp" value={data?.motorTemp?.toFixed(1)} unit="°C" icon={Thermometer} color={data?.motorTemp > 80 ? '#ef4444' : '#f59e0b'} />
        <MetricCard label="Range" value={data?.rangeKm} unit="km" icon={Navigation} color="#8b5cf6" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <LiveChart data={history} dataKey="speed" name="Speed" color="#00d4aa" unit="km/h" title="Speed (km/h)" domain={[0, 160]} />
        <LiveChart data={history} dataKey="power" name="Power" color="#f59e0b" unit="kW" title="Power draw (kW)" domain={[-60, 150]} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <LiveChart data={history} dataKey="motorTemp" name="Motor Temp" color="#ef4444" unit="°C" title="Motor temp (°C)" domain={[20, 110]} />
        <LiveChart data={history} dataKey="batteryPct" name="Battery" color="#3b82f6" unit="%" title="Battery %" domain={[0, 100]} />
      </div>

      {/* Bottom panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <BatteryPanel data={data} />
        <StatusPanel data={data} sendCommand={sendCommand} />
      </div>

      {/* Trip summary footer */}
      {data && (
        <div style={{
          background: '#0d1117', border: '1px solid #1e2938',
          borderRadius: 12, padding: '1rem 1.25rem',
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16,
        }}>
          {[
            { label: 'Trip distance', value: `${data.tripDistance.toFixed(1)} km` },
            { label: 'Energy used', value: `${(data.tripEnergyUsed).toFixed(2)} kWh` },
            { label: 'Efficiency', value: `${data.efficiencyWhKm} Wh/km` },
            { label: 'Duration', value: formatDuration(data.tripDuration) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p style={{ margin: '0 0 4px', fontSize: 11, color: '#4b5563', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#f0f6fc', fontFamily: 'JetBrains Mono, monospace' }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}
