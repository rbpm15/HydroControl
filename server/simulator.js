/**
 * Hydroponic System Simulator
 * Generates realistic sensor data with drift, noise, and fault injection
 */

class HydroponicSimulator {
  constructor() {
    // System mode
    this.mode = 'auto'; // 'auto' | 'manual'

    // Sensor state
    this.state = {
      ph: 6.1,
      tds: 850,
      waterTemp: 22.5,
      airTemp: 24.8,
      humidity: 65,
      reservoir: 72,
      levels: [
        { id: 1, name: 'Nivel 1', phase: 'HIDRATACIÓN', waterLevel: 85, status: 'filling' },
        { id: 2, name: 'Nivel 2', phase: 'REPOSO', waterLevel: 45, status: 'resting' },
        { id: 3, name: 'Nivel 3', phase: 'DESAGÜE', waterLevel: 20, status: 'draining' }
      ],
      valves: [
        { id: 1, state: 'closed', commanded: 'closed', error: false },
        { id: 2, state: 'closed', commanded: 'closed', error: false },
        { id: 3, state: 'open', commanded: 'open', error: false }
      ],
      pump: { state: 'on', commanded: 'on', error: false }
    };

    // Recipe / timer config (seconds for simulation, represent minutes in real system)
    this.config = {
      level1: { fillTime: 300, restTime: 900, drainTime: 180 },
      level2: { fillTime: 300, restTime: 900, drainTime: 180 },
      level3: { fillTime: 300, restTime: 600, drainTime: 120 },
      phMin: 5.5,
      phMax: 6.5,
      tdsMin: 600,
      tdsMax: 1000,
      preset: 'vegetativo'
    };

    // Alerts
    this.alerts = [];
    this.alertIdCounter = 1;

    // Cycle timer
    this.cycleTimer = 0;
    this.currentCyclePhase = 'NIVEL 1 EN ESPERA';

    // Fault injection
    this.faultInjectionCounter = 0;
    this.faultActive = false;
    this.faultType = null;

    // History (keep last 60 readings for sparklines)
    this.history = {
      ph: [],
      tds: [],
      waterTemp: [],
      airTemp: [],
      humidity: [],
      reservoir: []
    };
  }

  /**
   * Drift a value with bounded random walk
   */
  drift(current, min, max, maxStep = 0.1) {
    const step = (Math.random() - 0.5) * 2 * maxStep;
    let next = current + step;
    if (next < min) next = min + Math.random() * maxStep;
    if (next > max) next = max - Math.random() * maxStep;
    return parseFloat(next.toFixed(2));
  }

  /**
   * Update all sensor values
   */
  tick() {
    this.cycleTimer++;
    this.faultInjectionCounter++;

    // Drift sensor values
    this.state.ph = this.drift(this.state.ph, 5.0, 7.5, 0.05);
    this.state.tds = this.drift(this.state.tds, 400, 1200, 10);
    this.state.tds = Math.round(this.state.tds);
    this.state.waterTemp = this.drift(this.state.waterTemp, 18, 28, 0.2);
    this.state.airTemp = this.drift(this.state.airTemp, 20, 30, 0.15);
    this.state.humidity = this.drift(this.state.humidity, 40, 80, 1);
    this.state.humidity = Math.round(this.state.humidity);

    // Simulate water level changes based on valve/pump states
    if (this.mode === 'auto') {
      this.simulateAutoCycle();
    }

    // Simulate reservoir drift
    this.state.reservoir = this.drift(this.state.reservoir, 30, 95, 0.5);

    // Check for fault injection (every ~60 seconds inject a recoverable fault)
    if (this.faultInjectionCounter > 30 && !this.faultActive && Math.random() < 0.03) {
      this.injectFault();
    }

    // Auto-recover faults after ~20 ticks
    if (this.faultActive && this.faultInjectionCounter > 10) {
      this.recoverFault();
    }

    // Run diagnostics
    this.runDiagnostics();

    // Record history
    this.recordHistory();

    // Clean old alerts (keep last 20)
    if (this.alerts.length > 20) {
      this.alerts = this.alerts.slice(-20);
    }

    return this.getSnapshot();
  }

  /**
   * Simulate automatic cycle phases
   */
  simulateAutoCycle() {
    const phases = [
      'NIVEL 1: LLENADO',
      'NIVEL 1: HIDRATACIÓN',
      'NIVEL 1 EN ESPERA',
      'NIVEL 2: LLENADO',
      'NIVEL 2: REPOSO',
      'NIVEL 3: DESAGÜE'
    ];
    const phaseIndex = Math.floor(this.cycleTimer / 15) % phases.length;
    this.currentCyclePhase = phases[phaseIndex];

    // Animate water levels based on phase
    this.state.levels.forEach((level, i) => {
      if (i === 0) {
        // Level 1
        if (phaseIndex <= 1) {
          level.waterLevel = Math.min(100, level.waterLevel + 2);
          level.phase = 'HIDRATACIÓN';
          level.status = 'filling';
        } else {
          level.waterLevel = Math.max(10, level.waterLevel - 1);
          level.phase = 'EN ESPERA';
          level.status = 'resting';
        }
      } else if (i === 1) {
        // Level 2
        if (phaseIndex >= 3 && phaseIndex <= 4) {
          level.waterLevel = Math.min(100, level.waterLevel + 1.5);
          level.phase = 'REPOSO';
          level.status = 'filling';
        } else {
          level.waterLevel = Math.max(5, level.waterLevel - 0.8);
          level.phase = 'REPOSO';
          level.status = 'resting';
        }
      } else {
        // Level 3
        if (phaseIndex === 5) {
          level.waterLevel = Math.max(0, level.waterLevel - 2);
          level.phase = 'DESAGÜE';
          level.status = 'draining';
        } else {
          level.waterLevel = Math.min(60, level.waterLevel + 0.5);
          level.phase = 'DESAGÜE';
          level.status = 'resting';
        }
      }
      level.waterLevel = parseFloat(level.waterLevel.toFixed(1));
    });
  }

  /**
   * Inject a random fault for demo purposes
   */
  injectFault() {
    const faults = ['valve_stuck_closed', 'valve_stuck_open', 'dry_pump', 'ph_out_of_range'];
    this.faultType = faults[Math.floor(Math.random() * faults.length)];
    this.faultActive = true;
    this.faultInjectionCounter = 0;

    switch (this.faultType) {
      case 'valve_stuck_closed':
        this.state.valves[0].error = true;
        this.state.valves[0].state = 'error';
        this.addAlert('error', 'ERROR: Obstrucción en Nivel 1. Válvula no abre.', 'valve_stuck');
        break;
      case 'valve_stuck_open':
        this.state.valves[1].error = true;
        this.state.valves[1].state = 'error';
        this.addAlert('warning', 'ALERTA: Fuga o Válvula 2 no cierra.', 'valve_leak');
        break;
      case 'dry_pump':
        this.state.reservoir = 8;
        this.state.pump.error = true;
        this.addAlert('critical', 'CRÍTICO: Bomba apagada por falta de agua.', 'dry_pump');
        break;
      case 'ph_out_of_range':
        this.state.ph = Math.random() > 0.5 ? 7.2 : 5.2;
        this.addAlert('warning', `ALERTA: pH fuera de rango (${this.state.ph}). Revisar solución.`, 'ph_alert');
        break;
    }
  }

  /**
   * Recover from injected fault
   */
  recoverFault() {
    this.faultActive = false;
    this.state.valves.forEach(v => { v.error = false; if (v.state === 'error') v.state = v.commanded; });
    this.state.pump.error = false;
    if (this.state.reservoir < 20) this.state.reservoir = 55;
    this.addAlert('info', 'Sistema recuperado. Condición de falla resuelta.', 'recovery');
    this.faultType = null;
  }

  /**
   * Run diagnostic checks
   */
  runDiagnostics() {
    // pH out of range
    if (this.state.ph < this.config.phMin || this.state.ph > this.config.phMax) {
      if (!this.alerts.find(a => a.type === 'ph_range' && (Date.now() - new Date(a.timestamp).getTime()) < 30000)) {
        this.addAlert('warning', `pH fuera de rango: ${this.state.ph} (rango: ${this.config.phMin}-${this.config.phMax})`, 'ph_range');
      }
    }

    // TDS out of range
    if (this.state.tds < this.config.tdsMin || this.state.tds > this.config.tdsMax) {
      if (!this.alerts.find(a => a.type === 'tds_range' && (Date.now() - new Date(a.timestamp).getTime()) < 30000)) {
        this.addAlert('warning', `TDS fuera de rango: ${this.state.tds} ppm (rango: ${this.config.tdsMin}-${this.config.tdsMax})`, 'tds_range');
      }
    }

    // Low reservoir
    if (this.state.reservoir < 15) {
      if (!this.alerts.find(a => a.type === 'low_reservoir' && (Date.now() - new Date(a.timestamp).getTime()) < 30000)) {
        this.addAlert('critical', `Nivel de agua bajo en reservorio: ${this.state.reservoir.toFixed(0)}%`, 'low_reservoir');
      }
    }
  }

  /**
   * Add an alert
   */
  addAlert(severity, message, type) {
    this.alerts.push({
      id: this.alertIdCounter++,
      severity,       // 'info' | 'warning' | 'error' | 'critical'
      message,
      type,
      timestamp: new Date().toISOString(),
      acknowledged: false
    });
  }

  /**
   * Record values into history arrays
   */
  recordHistory() {
    const maxHistory = 60;
    const keys = ['ph', 'tds', 'waterTemp', 'airTemp', 'humidity', 'reservoir'];
    keys.forEach(key => {
      this.history[key].push({ time: Date.now(), value: this.state[key] });
      if (this.history[key].length > maxHistory) {
        this.history[key].shift();
      }
    });
  }

  /**
   * Handle manual control commands
   */
  handleCommand(command) {
    switch (command.action) {
      case 'setMode':
        this.mode = command.value; // 'auto' | 'manual'
        this.addAlert('info', `Modo cambiado a: ${command.value === 'auto' ? 'Automático' : 'Manual'}`, 'mode_change');
        break;

      case 'togglePump':
        this.state.pump.commanded = command.value; // 'on' | 'off'
        this.state.pump.state = command.value;
        this.state.pump.error = false;
        this.addAlert('info', `Bomba ${command.value === 'on' ? 'encendida' : 'apagada'} manualmente.`, 'pump_control');
        break;

      case 'toggleValve':
        const valve = this.state.valves[command.valveId - 1];
        if (valve) {
          valve.commanded = command.value; // 'open' | 'closed'
          valve.state = command.value;
          valve.error = false;
          this.addAlert('info', `Válvula ${command.valveId} ${command.value === 'open' ? 'abierta' : 'cerrada'} manualmente.`, 'valve_control');
        }
        break;

      case 'emergencyDrain':
        this.state.valves.forEach(v => { v.state = 'open'; v.commanded = 'open'; v.error = false; });
        this.state.pump.state = 'off';
        this.state.pump.commanded = 'off';
        this.addAlert('critical', 'VACIADO DE EMERGENCIA ACTIVADO. Todas las válvulas abiertas.', 'emergency');
        break;

      default:
        break;
    }
  }

  /**
   * Update configuration / recipe
   */
  updateConfig(newConfig) {
    Object.assign(this.config, newConfig);
    this.addAlert('info', `Configuración actualizada: preset "${this.config.preset}".`, 'config_update');
  }

  /**
   * Get full system snapshot
   */
  getSnapshot() {
    return {
      timestamp: new Date().toISOString(),
      mode: this.mode,
      currentCyclePhase: this.currentCyclePhase,
      sensors: {
        ph: this.state.ph,
        tds: this.state.tds,
        waterTemp: this.state.waterTemp,
        airTemp: this.state.airTemp,
        humidity: this.state.humidity,
        reservoir: this.state.reservoir
      },
      levels: this.state.levels.map(l => ({ ...l })),
      valves: this.state.valves.map(v => ({ ...v })),
      pump: { ...this.state.pump },
      alerts: this.alerts.slice(-10),
      config: { ...this.config },
      history: {
        ph: this.history.ph.slice(-30),
        tds: this.history.tds.slice(-30),
        waterTemp: this.history.waterTemp.slice(-30)
      }
    };
  }
}

module.exports = HydroponicSimulator;
