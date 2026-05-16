/**
 * server.js — Vehicle Telemetry Backend
 * - Express REST API on PORT (default 4000)
 * - WebSocket server on WS_PORT (default 4001)
 * - Ticks vehicle simulator every second
 * - Writes to InfluxDB + broadcasts to all WS clients
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const VehicleSimulator = require('./simulator');
const { writeTelemetry } = require('./influx');
const apiRouter = require('./routes/api');

const PORT = process.env.PORT || 4000;
const WS_PORT = process.env.WS_PORT || 4001;

// ─── Express REST API ─────────────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`✅ REST API running at http://localhost:${PORT}`);
});

// ─── WebSocket Server ─────────────────────────────────────────────────────────
const wss = new WebSocket.Server({ port: WS_PORT }, () => {
  console.log(`✅ WebSocket server running at ws://localhost:${WS_PORT}`);
});

// Track connected clients
const clients = new Set();

wss.on('connection', (ws, req) => {
  clients.add(ws);
  console.log(`📡 Client connected. Total: ${clients.size}`);

  // Send current snapshot immediately on connect
  ws.send(JSON.stringify({ type: 'snapshot', data: simulator.snapshot() }));

  ws.on('message', (msg) => {
    try {
      const cmd = JSON.parse(msg);
      handleCommand(cmd, ws);
    } catch (e) {
      console.error('Invalid WS message:', e.message);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`📡 Client disconnected. Total: ${clients.size}`);
  });

  ws.on('error', (err) => {
    console.error('WS client error:', err.message);
    clients.delete(ws);
  });
});

// Handle commands from the frontend
function handleCommand(cmd, ws) {
  switch (cmd.type) {
    case 'set_drive_mode':
      simulator.driveMode = cmd.payload;
      console.log(`🚗 Drive mode set to: ${cmd.payload}`);
      break;
    case 'toggle_autopilot':
      simulator.autopilot = !simulator.autopilot;
      console.log(`🤖 Autopilot: ${simulator.autopilot}`);
      break;
    case 'ping':
      ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
      break;
    default:
      console.warn('Unknown command:', cmd.type);
  }
}

// Broadcast to all connected healthy clients
function broadcast(payload) {
  const msg = JSON.stringify(payload);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  }
}

// ─── Simulator Loop ───────────────────────────────────────────────────────────
const simulator = new VehicleSimulator();
let tickCount = 0;

setInterval(() => {
  const data = simulator.tick();
  tickCount++;

  // Broadcast to WebSocket clients every tick (1s)
  broadcast({ type: 'telemetry', data });

  // Write to InfluxDB every 5 ticks (5s) to avoid overwhelming the DB
  if (tickCount % 5 === 0) {
    writeTelemetry(data);
  }

  // Log every 10s
  if (tickCount % 10 === 0) {
    console.log(
      `[${new Date().toLocaleTimeString()}] ` +
      `Speed: ${data.speed} km/h | ` +
      `Battery: ${data.batteryPct}% | ` +
      `Temp: ${data.motorTemp}°C | ` +
      `Clients: ${clients.size}`
    );
  }
}, 1000);

console.log('🚗 Vehicle simulator started');
