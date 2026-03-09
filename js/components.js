/**
 * Reusable UI Components
 */
const Components = {

  /**
   * Circular Gauge (SVG)
   */
  gauge(id, value, min, max, unit, label, options = {}) {
    const { size = 90, strokeWidth = 8, color, decimals = 1, showRange = false } = options;
    const r = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
    const offset = circumference * (1 - pct);
    const cx = size / 2;
    const cy = size / 2;

    // Color based on value position
    let strokeColor = color || 'var(--primary-400)';
    if (!color) {
      if (pct > 0.85 || pct < 0.15) strokeColor = 'var(--status-error)';
      else if (pct > 0.7 || pct < 0.25) strokeColor = 'var(--status-warning)';
      else strokeColor = 'var(--primary-400)';
    }

    const displayVal = typeof value === 'number' ? value.toFixed(decimals) : value;

    return `
      <div class="gauge-container" id="gauge-${id}">
        <svg class="gauge-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <circle class="gauge-bg" cx="${cx}" cy="${cy}" r="${r}"
            stroke-dasharray="${circumference}" stroke-dashoffset="0" />
          <circle class="gauge-fill" cx="${cx}" cy="${cy}" r="${r}"
            stroke="${strokeColor}"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"
            style="transition: stroke-dashoffset 1s ease, stroke 0.3s ease;" />
        </svg>
        <div class="gauge-value value-transition">${displayVal}<span class="gauge-unit">${unit}</span></div>
        <div class="gauge-label">${label}</div>
        ${showRange ? `<div class="sensor-range"><span>${min}${unit}</span><span>${max}${unit}</span></div>` : ''}
      </div>
    `;
  },

  /**
   * Water Level Tank
   */
  waterTank(level) {
    const pct = Math.max(0, Math.min(100, level.waterLevel));
    return `
      <div class="water-tank">
        <div class="water-fill" style="height: ${pct}%"></div>
        <div class="water-percent">${pct.toFixed(0)}%</div>
      </div>
    `;
  },

  /**
   * Level Card for Digital Twin
   */
  levelCard(level, sensors) {
    const statusClass = level.status;
    const phaseClass = level.status;
    const plants = '🌱'.repeat(5);

    let detail1 = '', detail2 = '';
    if (level.id === 1) {
      detail1 = `<span class="material-icons-round">water_drop</span> Current hidratación`;
      detail2 = `<span class="material-icons-round">thermostat</span> Temp. viendt: ${sensors.tds} ppm`;
    } else if (level.id === 2) {
      detail1 = `<span class="material-icons-round">thermostat</span> Temps: ${sensors.airTemp}°C`;
      detail2 = `<span class="material-icons-round">water_drop</span> Humedad: ${sensors.humidity}%`;
    } else {
      detail1 = `<span class="material-icons-round">sensors</span> Sensor de sesquii`;
      detail2 = `<span class="material-icons-round">thermostat</span> Temp. F en H2O: ${sensors.waterTemp}°C`;
    }

    return `
      <div class="level-card ${statusClass}" id="level-card-${level.id}">
        <div class="level-info">
          <div class="level-name">${level.name}: <span class="level-phase ${phaseClass}">${level.phase}</span></div>
          <div class="level-detail">${detail1}</div>
          <div class="level-detail">${detail2}</div>
        </div>
        <div class="level-visual">
          <div style="display:flex; flex-direction: column; align-items: center; width: 100%;">
            <div class="plant-row">${plants}</div>
            ${Components.waterTank(level)}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Valve Status Icon
   */
  valveIcon(valve, size = 'small') {
    let stateClass = valve.error ? 'error' : valve.state;
    if (stateClass === 'on') stateClass = 'open';
    if (stateClass === 'off') stateClass = 'closed';
    const icon = valve.error ? 'error' : (valve.state === 'open' ? 'lock_open' : 'lock');
    const sizeClass = size === 'large' ? 'valve-large-icon' : 'valve-icon';

    return `
      <div class="${sizeClass} ${stateClass}" id="valve-icon-${valve.id}">
        <span class="material-icons-round">${icon}</span>
      </div>
    `;
  },

  /**
   * Alert Card
   */
  alertCard(alert) {
    const icons = {
      info: 'info',
      warning: 'warning',
      error: 'error',
      critical: 'crisis_alert'
    };
    const icon = icons[alert.severity] || 'info';
    const time = new Date(alert.timestamp);
    const timeStr = time.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

    return `
      <div class="alert-card ${alert.severity}" id="alert-${alert.id}">
        <span class="material-icons-round alert-icon">${icon}</span>
        <div class="alert-message">${alert.message}</div>
        <div class="alert-time">${timeStr}</div>
      </div>
    `;
  },

  /**
   * Toggle Switch
   */
  toggleSwitch(id, isActive, label, statusText) {
    return `
      <div class="toggle-switch" id="toggle-${id}" data-toggle-id="${id}">
        <div class="toggle-track ${isActive ? 'active' : ''}" id="track-${id}">
          <div class="toggle-thumb"></div>
        </div>
        <div>
          <div class="toggle-label">${label}</div>
          <div class="toggle-status">${statusText}</div>
        </div>
      </div>
    `;
  },

  /**
   * Force Button
   */
  forceButton(id, label, isActive = false, isError = false) {
    let cls = 'force-btn';
    if (isError) cls += ' error';
    else if (isActive) cls += ' active';

    return `<button class="${cls}" id="force-${id}" data-force-id="${id}">${label}</button>`;
  },

  /**
   * Mode Badge
   */
  modeBadge(mode) {
    const label = mode === 'auto' ? 'AUTOMÁTICO' : 'MANUAL';
    return `<span class="mode-badge ${mode}">
      <span class="material-icons-round" style="font-size:12px">${mode === 'auto' ? 'smart_toy' : 'pan_tool'}</span>
      ${label}
    </span>`;
  },

  /**
   * Simple sparkline chart (canvas-based)
   */
  drawSparkline(canvasId, data, color = 'rgba(34, 184, 184, 0.8)', fillColor = 'rgba(34, 184, 184, 0.1)') {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !data || data.length < 2) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const values = data.map(d => d.value);
    const min = Math.min(...values) - 1;
    const max = Math.max(...values) + 1;
    const range = max - min || 1;

    ctx.clearRect(0, 0, w, h);

    // Fill
    ctx.beginPath();
    ctx.moveTo(0, h);
    values.forEach((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      if (i === 0) ctx.lineTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();

    // Line
    ctx.beginPath();
    values.forEach((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Last point dot
    const lastX = w;
    const lastY = h - ((values[values.length - 1] - min) / range) * (h - 4) - 2;
    ctx.beginPath();
    ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  },

  /**
   * Full chart for history page
   */
  drawChart(canvasId, datasets, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !datasets || datasets.length === 0) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const pad = { top: 20, right: 20, bottom: 30, left: 50 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);

    // Find global min/max
    let allVals = [];
    datasets.forEach(ds => ds.data.forEach(d => allVals.push(d.value)));
    let gMin = Math.min(...allVals);
    let gMax = Math.max(...allVals);
    if (gMin === gMax) { gMin -= 1; gMax += 1; }
    const gRange = gMax - gMin;

    // Grid
    ctx.strokeStyle = 'rgba(34, 184, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();

      const val = gMax - (i / 4) * gRange;
      ctx.fillStyle = 'var(--text-muted)';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(1), pad.left - 8, y + 4);
    }

    // Draw each dataset
    datasets.forEach(ds => {
      if (!ds.data || ds.data.length < 2) return;
      const values = ds.data.map(d => d.value);

      // Fill
      ctx.beginPath();
      values.forEach((v, i) => {
        const x = pad.left + (i / (values.length - 1)) * chartW;
        const y = pad.top + (1 - (v - gMin) / gRange) * chartH;
        if (i === 0) { ctx.moveTo(x, pad.top + chartH); ctx.lineTo(x, y); }
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(pad.left + chartW, pad.top + chartH);
      ctx.closePath();
      ctx.fillStyle = ds.fillColor || 'rgba(34, 184, 184, 0.05)';
      ctx.fill();

      // Line
      ctx.beginPath();
      values.forEach((v, i) => {
        const x = pad.left + (i / (values.length - 1)) * chartW;
        const y = pad.top + (1 - (v - gMin) / gRange) * chartH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = ds.color || 'var(--primary-400)';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    });

    // X-axis labels (time)
    const firstDs = datasets[0].data;
    if (firstDs.length > 0) {
      ctx.fillStyle = '#5a8888';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      const step = Math.max(1, Math.floor(firstDs.length / 5));
      for (let i = 0; i < firstDs.length; i += step) {
        const x = pad.left + (i / (firstDs.length - 1)) * chartW;
        const t = new Date(firstDs[i].time);
        ctx.fillText(t.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), x, h - 8);
      }
    }
  }
};

window.Components = Components;
