const { InfluxDB, Point } = require('@influxdata/influxdb-client');
require('dotenv').config();

const client = new InfluxDB({
  url: process.env.INFLUX_URL,
  token: process.env.INFLUX_TOKEN,
});

const writeApi = client.getWriteApi(
  process.env.INFLUX_ORG,
  process.env.INFLUX_BUCKET,
  'ms' // millisecond precision
);

const queryApi = client.getQueryApi(process.env.INFLUX_ORG);

/**
 * Write a telemetry snapshot to InfluxDB
 * @param {Object} data - vehicle telemetry object
 */
function writeTelemetry(data) {
  // Sanitize values to avoid Infinity and NaN issues
  const sanitizeNumber = (val) => {
    if (!isFinite(val)) return 0;
    return val;
  };

  const point = new Point('vehicle_telemetry')
    .tag('vin', data.vin)
    .tag('drive_mode', data.driveMode)
    .floatField('speed', sanitizeNumber(data.speed))
    .floatField('battery_pct', sanitizeNumber(data.batteryPct))
    .floatField('motor_temp', sanitizeNumber(data.motorTemp))
    .floatField('battery_temp', sanitizeNumber(data.batteryTemp))
    .floatField('power_kw', sanitizeNumber(data.powerKw))
    .floatField('range_km', sanitizeNumber(data.rangeKm))
    .floatField('efficiency_wh_km', sanitizeNumber(data.efficiencyWhKm))
    .floatField('cabin_temp', sanitizeNumber(data.cabinTemp))
    .intField('odometer', data.odometer)
    .booleanField('autopilot', data.autopilot);

  writeApi.writePoint(point);
}

/**
 * Query last N minutes of telemetry for a VIN
 * @param {string} vin
 * @param {number} minutes
 */
async function queryHistory(vin, minutes = 10) {
  const query = `
    from(bucket: "${process.env.INFLUX_BUCKET}")
      |> range(start: -${minutes}m)
      |> filter(fn: (r) => r._measurement == "vehicle_telemetry")
      |> filter(fn: (r) => r.vin == "${vin}")
      |> filter(fn: (r) => r._field == "speed" or r._field == "battery_pct" or r._field == "power_kw" or r._field == "motor_temp")
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
      |> sort(columns: ["_time"])
  `;

  const rows = [];
  return new Promise((resolve, reject) => {
    queryApi.queryRows(query, {
      next(row, tableMeta) {
        rows.push(tableMeta.toObject(row));
      },
      error(err) {
        console.error('InfluxDB query error:', err);
        reject(err);
      },
      complete() {
        resolve(rows);
      },
    });
  });
}

/**
 * Query trip summary stats
 */
async function queryTripSummary(vin, minutes = 60) {
  const query = `
    from(bucket: "${process.env.INFLUX_BUCKET}")
      |> range(start: -${minutes}m)
      |> filter(fn: (r) => r._measurement == "vehicle_telemetry" and r.vin == "${vin}")
      |> filter(fn: (r) => r._field == "speed" or r._field == "power_kw" or r._field == "efficiency_wh_km")
      |> mean()
  `;

  const result = {};
  return new Promise((resolve, reject) => {
    queryApi.queryRows(query, {
      next(row, tableMeta) {
        const obj = tableMeta.toObject(row);
        result[obj._field] = obj._value;
      },
      error: reject,
      complete() { resolve(result); },
    });
  });
}

// Flush writes on process exit
process.on('exit', () => writeApi.close());
process.on('SIGINT', async () => {
  await writeApi.close();
  process.exit(0);
});

module.exports = { writeTelemetry, queryHistory, queryTripSummary };
