/**
 * simulator.js
 * Generates realistic mock vehicle telemetry data.
 * Simulates: acceleration, coasting, regen braking, charging phases.
 */

class VehicleSimulator {
  constructor(vin = '5YJ3E7EA9PF000001') {
    this.vin = vin;
    this.speed = 60;           // km/h
    this.batteryPct = 80;      // %
    this.motorTemp = 45;       // °C
    this.batteryTemp = 25;     // °C
    this.powerKw = 20;         // kW draw
    this.cabinTemp = 22;       // °C
    this.odometer = 12450;     // km
    this.driveMode = 'Sport';
    this.autopilot = true;
    this.phase = 'cruising';   // cruising | accelerating | braking | stopped
    this.phaseTimer = 0;
    this.tripStart = Date.now();
    this.tripEnergyUsed = 0;   // kWh
    this.tripDistance = 0;     // km
  }

  clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  jitter(base, spread) {
    return base + (Math.random() - 0.5) * spread;
  }

  nextPhase() {
    const phases = ['cruising', 'accelerating', 'braking', 'cruising', 'cruising'];
    const next = phases[Math.floor(Math.random() * phases.length)];
    this.phase = next;
    this.phaseTimer = Math.floor(Math.random() * 15) + 5; // 5-20 ticks
  }

  tick() {
    this.phaseTimer--;
    if (this.phaseTimer <= 0) this.nextPhase();

    // Speed dynamics
    const speedTarget = {
      cruising: 80,
      accelerating: 130,
      braking: 20,
      stopped: 0,
    }[this.phase];

    this.speed += (speedTarget - this.speed) * 0.12 + this.jitter(0, 3);
    this.speed = this.clamp(this.speed, 0, 160);

    // Power draw (negative = regen)
    if (this.phase === 'braking') {
      this.powerKw = this.jitter(-30, 10); // regen braking
    } else if (this.phase === 'accelerating') {
      this.powerKw = this.jitter(90, 15);
    } else {
      this.powerKw = this.jitter(22, 8);
    }
    this.powerKw = this.clamp(this.powerKw, -50, 150);

    // Battery drain (regen adds back)
    const drain = (this.powerKw / 100) * 0.008; // per tick
    this.batteryPct -= drain;
    this.batteryPct = this.clamp(this.batteryPct, 5, 100);

    // Temperatures
    const loadFactor = this.powerKw / 150;
    this.motorTemp += (loadFactor * 8 - 0.5) + this.jitter(0, 0.5);
    this.motorTemp = this.clamp(this.motorTemp, 20, 110);

    this.batteryTemp += (loadFactor * 2 - 0.3) + this.jitter(0, 0.2);
    this.batteryTemp = this.clamp(this.batteryTemp, 15, 50);

    // Trip stats
    const deltaHours = 1 / 3600; // 1 second tick
    const distanceDelta = (this.speed * deltaHours);
    this.tripDistance += distanceDelta;
    this.odometer += distanceDelta;

    if (this.powerKw > 0) {
      this.tripEnergyUsed += (this.powerKw / 1000) * deltaHours;
    }

    return this.snapshot();
  }

  get rangeKm() {
    // Tesla-style range: based on current battery and efficiency
    const efficiencyWhKm = this.efficiencyWhKm;
    const batteryCapacityWh = 100000; // 100 kWh battery
    return Math.round((this.batteryPct / 100) * batteryCapacityWh / efficiencyWhKm);
  }

  get efficiencyWhKm() {
    if (this.tripDistance < 0.1) return 200;
    return Math.round((this.tripEnergyUsed * 1000) / this.tripDistance);
  }

  snapshot() {
    return {
      vin: this.vin,
      timestamp: Date.now(),
      speed: Math.round(this.speed),
      batteryPct: parseFloat(this.batteryPct.toFixed(1)),
      motorTemp: parseFloat(this.motorTemp.toFixed(1)),
      batteryTemp: parseFloat(this.batteryTemp.toFixed(1)),
      powerKw: parseFloat(this.powerKw.toFixed(1)),
      rangeKm: this.rangeKm,
      efficiencyWhKm: this.efficiencyWhKm,
      cabinTemp: this.cabinTemp,
      odometer: Math.round(this.odometer),
      driveMode: this.driveMode,
      autopilot: this.autopilot,
      phase: this.phase,
      tripDistance: parseFloat(this.tripDistance.toFixed(2)),
      tripEnergyUsed: parseFloat(this.tripEnergyUsed.toFixed(3)),
      tripDuration: Math.round((Date.now() - this.tripStart) / 1000),
    };
  }
}

module.exports = VehicleSimulator;
