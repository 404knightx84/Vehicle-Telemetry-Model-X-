const express = require('express');
const router = express.Router();
const { queryHistory, queryTripSummary } = require('../influx');

// GET /api/history?vin=VIN&minutes=10
router.get('/history', async (req, res) => {
  const { vin = '5YJ3E7EA9PF000001', minutes = 10 } = req.query;
  try {
    const data = await queryHistory(vin, parseInt(minutes));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/summary?vin=VIN&minutes=60
router.get('/summary', async (req, res) => {
  const { vin = '5YJ3E7EA9PF000001', minutes = 60 } = req.query;
  try {
    const data = await queryTripSummary(vin, parseInt(minutes));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

module.exports = router;
