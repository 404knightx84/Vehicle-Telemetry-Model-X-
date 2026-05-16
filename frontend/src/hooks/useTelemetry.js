import { useState, useEffect, useRef, useCallback } from 'react';

const WS_URL = 'ws://localhost:4001';
const HISTORY_MAX = 60; // keep last 60 data points

export function useTelemetry() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [latency, setLatency] = useState(null);
  const wsRef = useRef(null);
  const pingRef = useRef(null);
  const pingTimeRef = useRef(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      console.log('WebSocket connected');
      // Start latency ping every 5s
      pingRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          pingTimeRef.current = Date.now();
          ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, 5000);
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === 'pong') {
        setLatency(Date.now() - pingTimeRef.current);
        return;
      }

      if (msg.type === 'telemetry' || msg.type === 'snapshot') {
        const point = msg.data;
        setData(point);
        setHistory((prev) => {
          const next = [...prev, {
            time: new Date(point.timestamp).toLocaleTimeString(),
            speed: point.speed,
            power: parseFloat(point.powerKw.toFixed(1)),
            motorTemp: parseFloat(point.motorTemp.toFixed(1)),
            batteryPct: parseFloat(point.batteryPct.toFixed(1)),
          }];
          return next.length > HISTORY_MAX ? next.slice(-HISTORY_MAX) : next;
        });
      }
    };

    ws.onclose = () => {
      setConnected(false);
      clearInterval(pingRef.current);
      console.log('WebSocket disconnected. Reconnecting in 3s...');
      setTimeout(connect, 3000);
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearInterval(pingRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const sendCommand = useCallback((type, payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  return { data, history, connected, latency, sendCommand };
}
