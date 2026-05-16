# Vehicle Telemetry Dashboard

A full-stack real-time vehicle telemetry system using WebSockets, React, Node.js, and InfluxDB.

---

## Architecture

```
Vehicle Simulator (Node.js)
        │
        ▼ every 1s
   WebSocket Server (ws://localhost:4001)
        │
        ├──▶ React Frontend (live charts)
        │
        └──▶ InfluxDB (every 5s, time-series storage)
                │
                └──▶ Grafana (optional analytics dashboard)

REST API (http://localhost:4000/api)
   ├── GET /api/history?vin=VIN&minutes=10
   ├── GET /api/summary?vin=VIN&minutes=60
   └── GET /api/health
```

---

## Prerequisites

- **Node.js** v18+ → https://nodejs.org
- **Docker Desktop** → https://www.docker.com/products/docker-desktop

---

## Step 1 — Start InfluxDB & Grafana (Docker)

```bash
# From the project root
docker-compose up -d
```

- InfluxDB UI: http://localhost:8086 (admin / adminpassword)
- Grafana UI:  http://localhost:3001  (admin / admin)

---

## Step 2 — Start the Backend

```bash
cd backend
npm install
npm run dev
```

You should see:
```
✅ REST API running at http://localhost:4000
✅ WebSocket server running at ws://localhost:4001
🚗 Vehicle simulator started
```

---

## Step 3 — Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## Step 4 (Optional) — Connect Grafana to InfluxDB

1. Open http://localhost:3001
2. Go to Connections → Data Sources → Add data source → InfluxDB
3. Set:
   - Query Language: **Flux**
   - URL: `http://influxdb:8086`
   - Org: `tesla-org`
   - Token: `my-super-secret-token`
   - Default Bucket: `vehicle-telemetry`
4. Save & Test → Create dashboards with Flux queries

### Example Flux query for Grafana:
```flux
from(bucket: "vehicle-telemetry")
  |> range(start: -1h)
  |> filter(fn: (r) => r._measurement == "vehicle_telemetry")
  |> filter(fn: (r) => r._field == "speed")
  |> aggregateWindow(every: 10s, fn: mean)
```

---

## Project Structure

```
vehicle-telemetry/
├── backend/
│   ├── server.js       # WebSocket + Express server
│   ├── simulator.js    # Vehicle data generator
│   ├── influx.js       # InfluxDB write/query client
│   ├── routes/api.js   # REST endpoints
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── hooks/useTelemetry.js   # WebSocket hook
│   │   └── components/             # UI components
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## WebSocket Message Protocol

### Server → Client
```json
{ "type": "telemetry", "data": { "speed": 87, "batteryPct": 74.2, ... } }
{ "type": "snapshot", "data": { ... } }
{ "type": "pong", "timestamp": 1712345678 }
```

### Client → Server
```json
{ "type": "set_drive_mode", "payload": "Sport" }
{ "type": "toggle_autopilot" }
{ "type": "ping" }
```

---

## REST API

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Server health check |
| `GET /api/history?vin=VIN&minutes=10` | Query time-series history from InfluxDB |
| `GET /api/summary?vin=VIN&minutes=60` | Aggregated trip statistics |

---

## Extending the Project

- **Multiple vehicles**: create multiple `VehicleSimulator` instances with different VINs
- **Real GPS**: add `latitude`/`longitude` fields and render a Mapbox map
- **Alerts**: add threshold checks in `server.js` and push alerts via WebSocket
- **Authentication**: add JWT middleware to the Express API
- **Deployment**: containerize backend + frontend with Docker, deploy to AWS/GCP
