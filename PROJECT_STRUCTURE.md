# Vehicle Telemetry Dashboard — Project Structure

```
vehicle-telemetry/
├── backend/
│   ├── server.js          # WebSocket + Express server
│   ├── simulator.js       # Mock vehicle data generator
│   ├── influx.js          # InfluxDB client & write logic
│   ├── routes/
│   │   └── api.js         # REST API endpoints
│   ├── .env               # Environment variables
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── hooks/
│   │   │   └── useTelemetry.js   # WebSocket hook
│   │   ├── components/
│   │   │   ├── MetricCard.jsx
│   │   │   ├── SpeedGauge.jsx
│   │   │   ├── LiveChart.jsx
│   │   │   ├── BatteryPanel.jsx
│   │   │   ├── StatusPanel.jsx
│   │   │   └── HistoryChart.jsx
│   │   └── styles/
│   │       └── index.css
│   ├── index.html
│   └── package.json
│
├── docker-compose.yml     # InfluxDB + Grafana setup
└── README.md
```
