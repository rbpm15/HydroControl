/**
 * HydroponicSimulator - Client-side sensor data simulation
 * Generates realistic sensor values with drift, cycling, and fault injection
 */
class HydroponicSimulator {
  constructor() {
    this.mode = 'auto';
    this.listeners = [];
    this.tickCount = 0;
    this.faultInjectionCounter = 0;
    this.faultActive = false;
    this.faultType = null;
    this.alertIdCounter = 1;

    this.state = {
      ph: 6.1,
      tds: 850,
      waterTemp: 22.5,
      airTemp: 24.8,
      humidity: 65,
      reservoir: 72,
      levels: [
        { id: 1, name: 'NIVEL 1', phase: 'HIDRATACIÓN', waterLevel: 85, status: 'filling' },
        { id: 2, name: 'NIVEL 2', phase: 'REPOSO', waterLevel: 45, status: 'resting' },
        { id: 3, name: 'NIVEL 3', phase: 'DESAGÜE', waterLevel: 20, status: 'draining' }
      ],
      valves: [
        { id: 1, state: 'closed', commanded: 'closed', error: false },
        { id: 2, state: 'closed', commanded: 'closed', error: false },
        { id: 3, state: 'open', commanded: 'open', error: false }
      ],
      pump: { state: 'on', commanded: 'on', error: false }
    };

    this.config = {
      level1: { fillTime: 5, restTime: 15, drainTime: 3 },
      level2: { fillTime: 5, restTime: 15, drainTime: 3 },
      level3: { fillTime: 5, restTime: 10, drainTime: 2 },
      phMin: 5.5,
      phMax: 6.5,
      tdsMin: 600,
      tdsMax: 1000,
      preset: 'vegetativo'
    };

    this.presets = {
      plántula: {
        level1: { fillTime: 3, restTime: 20, drainTime: 2 },
        level2: { fillTime: 3, restTime: 20, drainTime: 2 },
        level3: { fillTime: 3, restTime: 15, drainTime: 2 },
      },
      vegetativo: {
        level1: { fillTime: 5, restTime: 15, drainTime: 3 },
        level2: { fillTime: 5, restTime: 15, drainTime: 3 },
        level3: { fillTime: 5, restTime: 10, drainTime: 2 },
      },
      floración: {
        level1: { fillTime: 7, restTime: 10, drainTime: 4 },
        level2: { fillTime: 7, restTime: 10, drainTime: 4 },
        level3: { fillTime: 7, restTime: 8, drainTime: 3 },
      }
    };

    this.alerts = [
      { id: this.alertIdCounter++, severity: 'warning', message: 'ALERTA: Nivel de agua bajo en reservorio.', type: 'low_reservoir', timestamp: new Date().toISOString(), acknowledged: false }
    ];

    this.history = { ph: [], tds: [], waterTemp: [], airTemp: [], humidity: [], reservoir: [] };
    this.currentCyclePhase = 'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 1 EN ESPERA';

    this._interval = null;
  }

  start() {
    if (this._interval) return;
    // Initial history fill
    for (let i = 0; i < 30; i++) {
      this.history.ph.push({ time: Date.now() - (30 - i) * 2000, value: 6.1 + (Math.random() - 0.5) * 0.3 });
      this.history.tds.push({ time: Date.now() - (30 - i) * 2000, value: 850 + (Math.random() - 0.5) * 50 });
      this.history.waterTemp.push({ time: Date.now() - (30 - i) * 2000, value: 22.5 + (Math.random() - 0.5) * 1 });
      this.history.airTemp.push({ time: Date.now() - (30 - i) * 2000, value: 24.8 + (Math.random() - 0.5) * 1 });
      this.history.humidity.push({ time: Date.now() - (30 - i) * 2000, value: 65 + (Math.random() - 0.5) * 5 });
      this.history.reservoir.push({ time: Date.now() - (30 - i) * 2000, value: 72 + (Math.random() - 0.5) * 3 });
    }

    this._interval = setInterval(() => this.tick(), 2000);
    this.notify();
  }

  stop() {
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }
  }

  on(listener) {
    this.listeners.push(listener);
  }

  off(listener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  notify() {
    const snapshot = this.getSnapshot();
    this.listeners.forEach(fn => fn(snapshot));
  }

  drift(current, min, max, maxStep) {
    const step = (Math.random() - 0.5) * 2 * maxStep;
    let next = current + step;
    if (next < min) next = min + Math.random() * maxStep;
    if (next > max) next = max - Math.random() * maxStep;
    return parseFloat(next.toFixed(2));
  }

  tick() {
    this.tickCount++;
    this.faultInjectionCounter++;

    // Drift sensors
    this.state.ph = this.drift(this.state.ph, 5.0, 7.5, 0.04);
    this.state.tds = Math.round(this.drift(this.state.tds, 400, 1200, 8));
    this.state.waterTemp = this.drift(this.state.waterTemp, 18, 28, 0.15);
    this.state.airTemp = this.drift(this.state.airTemp, 20, 30, 0.12);
    this.state.humidity = Math.round(this.drift(this.state.humidity, 40, 80, 0.8));
    this.state.reservoir = this.drift(this.state.reservoir, 25, 95, 0.4);

    if (this.mode === 'auto') this.simulateAutoCycle();

    // Fault injection
    if (this.faultInjectionCounter > 35 && !this.faultActive && Math.random() < 0.025) {
      this.injectFault();
    }
    if (this.faultActive && this.faultInjectionCounter > 12) {
      this.recoverFault();
    }

    this.runDiagnostics();
    this.recordHistory();
    if (this.alerts.length > 30) this.alerts = this.alerts.slice(-30);

    this.notify();
  }

  simulateAutoCycle() {
    const phases = [
      'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 1 EN ESPERA',
      'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 1 LLENANDO',
      'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 1 HIDRATACIÓN',
      'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 2 LLENANDO',
      'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 2 REPOSO',
      'SISTEMA ACTIVO / CICLO EN CURSO: NIVEL 3 DESAGÜE'
    ];
    const phaseIndex = Math.floor(this.tickCount / 10) % phases.length;
    this.currentCyclePhase = phases[phaseIndex];

    const phaseDescriptions = ['EN ESPERA', 'HIDRATACIÓN', 'HIDRATACIÓN', 'REPOSO', 'REPOSO', 'DESAGÜE'];
    const statusMap = ['resting', 'filling', 'filling', 'filling', 'resting', 'draining'];

    this.state.levels.forEach((level, i) => {
      if (i === 0) {
        if (phaseIndex === 1 || phaseIndex === 2) {
          level.waterLevel = Math.min(100, level.waterLevel + 1.5 + Math.random());
          level.phase = 'HIDRATACIÓN';
          level.status = 'filling';
        } else {
          level.waterLevel = Math.max(8, level.waterLevel - 0.8 - Math.random() * 0.5);
          level.phase = 'EN ESPERA';
          level.status = 'resting';
        }
      } else if (i === 1) {
        if (phaseIndex === 3 || phaseIndex === 4) {
          level.waterLevel = Math.min(100, level.waterLevel + 1.2 + Math.random() * 0.8);
          level.phase = 'REPOSO';
          level.status = phaseIndex === 3 ? 'filling' : 'resting';
        } else {
          level.waterLevel = Math.max(5, level.waterLevel - 0.6 - Math.random() * 0.3);
          level.phase = 'REPOSO';
          level.status = 'resting';
        }
      } else {
        if (phaseIndex === 5) {
          level.waterLevel = Math.max(0, level.waterLevel - 1.8 - Math.random());
          level.phase = 'DESAGÜE';
          level.status = 'draining';
        } else {
          level.waterLevel = Math.min(55, level.waterLevel + 0.4 + Math.random() * 0.3);
          level.phase = 'DESAGÜE';
          level.status = 'resting';
        }
      }
      level.waterLevel = parseFloat(level.waterLevel.toFixed(1));
    });

    // Update valve states based on cycle
    this.state.valves[0].state = (phaseIndex === 1 || phaseIndex === 2) ? 'open' : 'closed';
    this.state.valves[1].state = (phaseIndex === 3 || phaseIndex === 4) ? 'open' : 'closed';
    this.state.valves[2].state = (phaseIndex === 5) ? 'open' : 'closed';
  }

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
        this.state.pump.state = 'off';
        this.addAlert('critical', 'CRÍTICO: Bomba apagada por falta de agua.', 'dry_pump');
        break;
      case 'ph_out_of_range':
        this.state.ph = Math.random() > 0.5 ? 7.3 : 5.1;
        this.addAlert('warning', `ALERTA: pH fuera de rango (${this.state.ph}). Revisar solución.`, 'ph_alert');
        break;
    }
  }

  recoverFault() {
    this.faultActive = false;
    this.state.valves.forEach(v => { v.error = false; if (v.state === 'error') v.state = v.commanded; });
    this.state.pump.error = false;
    this.state.pump.state = this.state.pump.commanded;
    if (this.state.reservoir < 20) this.state.reservoir = 55;
    this.addAlert('info', 'Sistema recuperado. Condición de falla resuelta.', 'recovery');
    this.faultType = null;
  }

  runDiagnostics() {
    const now = Date.now();
    if (this.state.ph < this.config.phMin || this.state.ph > this.config.phMax) {
      if (!this.alerts.find(a => a.type === 'ph_range' && (now - new Date(a.timestamp).getTime()) < 20000)) {
        this.addAlert('warning', `pH fuera de rango: ${this.state.ph} (${this.config.phMin}-${this.config.phMax})`, 'ph_range');
      }
    }
    if (this.state.tds < this.config.tdsMin || this.state.tds > this.config.tdsMax) {
      if (!this.alerts.find(a => a.type === 'tds_range' && (now - new Date(a.timestamp).getTime()) < 20000)) {
        this.addAlert('warning', `TDS fuera de rango: ${this.state.tds} ppm (${this.config.tdsMin}-${this.config.tdsMax})`, 'tds_range');
      }
    }
    if (this.state.reservoir < 15) {
      if (!this.alerts.find(a => a.type === 'low_reservoir' && (now - new Date(a.timestamp).getTime()) < 20000)) {
        this.addAlert('critical', `Nivel de agua bajo en reservorio: ${this.state.reservoir.toFixed(0)}%`, 'low_reservoir');
      }
    }
  }

  addAlert(severity, message, type) {
    this.alerts.push({
      id: this.alertIdCounter++,
      severity, message, type,
      timestamp: new Date().toISOString(),
      acknowledged: false
    });
  }

  recordHistory() {
    const maxH = 120;
    ['ph', 'tds', 'waterTemp', 'airTemp', 'humidity', 'reservoir'].forEach(key => {
      this.history[key].push({ time: Date.now(), value: this.state[key] });
      if (this.history[key].length > maxH) this.history[key].shift();
    });
  }

  handleCommand(command) {
    switch (command.action) {
      case 'setMode':
        this.mode = command.value;
        this.addAlert('info', `Modo cambiado a: ${command.value === 'auto' ? 'Automático' : 'Manual'}`, 'mode_change');
        break;
      case 'togglePump':
        this.state.pump.commanded = command.value;
        this.state.pump.state = command.value;
        this.state.pump.error = false;
        this.addAlert('info', `Bomba ${command.value === 'on' ? 'encendida' : 'apagada'} manualmente.`, 'pump_control');
        break;
      case 'toggleValve':
        const v = this.state.valves[command.valveId - 1];
        if (v) {
          v.commanded = command.value;
          v.state = command.value;
          v.error = false;
          this.addAlert('info', `Válvula ${command.valveId} ${command.value === 'open' ? 'abierta' : 'cerrada'} manualmente.`, 'valve_control');
        }
        break;
      case 'emergencyDrain':
        this.state.valves.forEach(vl => { vl.state = 'open'; vl.commanded = 'open'; vl.error = false; });
        this.state.pump.state = 'off';
        this.state.pump.commanded = 'off';
        this.mode = 'manual';
        this.addAlert('critical', 'VACIADO DE EMERGENCIA ACTIVADO. Todas las válvulas abiertas. Bomba apagada.', 'emergency');
        break;
    }
    this.notify();
  }

  updateConfig(newConfig) {
    Object.assign(this.config, newConfig);
    this.addAlert('info', `Configuración actualizada: preset "${this.config.preset}".`, 'config_update');
    this.notify();
  }

  applyPreset(presetName) {
    const preset = this.presets[presetName];
    if (preset) {
      Object.assign(this.config, preset, { preset: presetName });
      this.addAlert('info', `Receta "${presetName}" aplicada.`, 'preset_applied');
      this.notify();
    }
  }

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
      alerts: [...this.alerts].reverse().slice(0, 10),
      config: { ...this.config },
      history: {
        ph: this.history.ph.slice(-60),
        tds: this.history.tds.slice(-60),
        waterTemp: this.history.waterTemp.slice(-60),
        airTemp: this.history.airTemp.slice(-60),
        humidity: this.history.humidity.slice(-60),
        reservoir: this.history.reservoir.slice(-60)
      }
    };
  }
}

// Global instance
window.simulator = new HydroponicSimulator();
