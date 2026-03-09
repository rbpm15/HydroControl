/**
 * History Page - Historical charts for sensor data
 */
const HistoryPage = {
  activeChart: 'ph',

  render(data) {
    const charts = [
      { id: 'ph', label: 'pH', icon: 'science' },
      { id: 'tds', label: 'TDS', icon: 'opacity' },
      { id: 'waterTemp', label: 'Temp. Agua', icon: 'thermostat' },
      { id: 'airTemp', label: 'Temp. Aire', icon: 'device_thermostat' },
      { id: 'humidity', label: 'Humedad', icon: 'water_drop' },
      { id: 'reservoir', label: 'Reservorio', icon: 'water' }
    ];

    return `
      <h2 style="margin-bottom: var(--space-lg); font-size: 1.3rem; color: var(--text-primary);">
        <span class="material-icons-round" style="vertical-align: middle; margin-right: 8px; color: var(--primary-400);">show_chart</span>
        Historial de Datos
      </h2>

      <!-- Chart Selection -->
      <div class="chart-controls" id="chart-controls">
        ${charts.map(c => `
          <button class="chart-btn ${this.activeChart === c.id ? 'active' : ''}" 
                  data-chart="${c.id}" id="chart-btn-${c.id}">
            <span class="material-icons-round" style="font-size: 14px; vertical-align: middle;">${c.icon}</span>
            ${c.label}
          </button>
        `).join('')}
      </div>

      <!-- Main Chart -->
      <div class="card" style="margin-bottom: var(--space-lg);">
        <div class="card-header">
          <span class="card-title" id="chart-title">${charts.find(c => c.id === this.activeChart)?.label || 'pH'} - Últimos datos</span>
        </div>
        <div class="chart-container">
          <canvas id="main-chart"></canvas>
        </div>
      </div>

      <!-- Multi-chart Overview -->
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: var(--space-lg);">
        ${charts.map(c => `
          <div class="card">
            <div class="card-header">
              <span class="card-title">${c.label}</span>
              <span style="font-size: 1.1rem; font-weight: 700; color: var(--text-primary);" id="chart-current-${c.id}">
                ${this.getCurrentValue(data, c.id)}
              </span>
            </div>
            <div class="sparkline-container" style="height: 80px;">
              <canvas id="history-spark-${c.id}"></canvas>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  getCurrentValue(data, chartId) {
    switch (chartId) {
      case 'ph': return data.sensors.ph.toFixed(2);
      case 'tds': return data.sensors.tds + ' ppm';
      case 'waterTemp': return data.sensors.waterTemp.toFixed(1) + '°C';
      case 'airTemp': return data.sensors.airTemp.toFixed(1) + '°C';
      case 'humidity': return data.sensors.humidity + '%';
      case 'reservoir': return data.sensors.reservoir.toFixed(0) + '%';
      default: return '--';
    }
  },

  afterRender(data) {
    const colorMap = {
      ph: { color: 'rgba(74, 222, 128, 0.9)', fill: 'rgba(74, 222, 128, 0.08)' },
      tds: { color: 'rgba(96, 165, 250, 0.9)', fill: 'rgba(96, 165, 250, 0.08)' },
      waterTemp: { color: 'rgba(34, 184, 184, 0.9)', fill: 'rgba(34, 184, 184, 0.08)' },
      airTemp: { color: 'rgba(251, 191, 36, 0.9)', fill: 'rgba(251, 191, 36, 0.08)' },
      humidity: { color: 'rgba(96, 165, 250, 0.9)', fill: 'rgba(96, 165, 250, 0.08)' },
      reservoir: { color: 'rgba(34, 184, 184, 0.9)', fill: 'rgba(34, 184, 184, 0.08)' }
    };

    // Draw main chart
    setTimeout(() => {
      const cKey = this.activeChart;
      const cm = colorMap[cKey];
      Components.drawChart('main-chart', [{
        data: data.history[cKey] || [],
        color: cm.color,
        fillColor: cm.fill
      }]);

      // Draw sparklines
      Object.keys(colorMap).forEach(key => {
        Components.drawSparkline(
          `history-spark-${key}`,
          data.history[key] || [],
          colorMap[key].color,
          colorMap[key].fill
        );
      });
    }, 100);

    // Chart button handlers
    document.querySelectorAll('.chart-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeChart = btn.dataset.chart;
        document.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const label = btn.textContent.trim();
        document.getElementById('chart-title').textContent = `${label} - Últimos datos`;

        const cKey = this.activeChart;
        const cm = colorMap[cKey];
        Components.drawChart('main-chart', [{
          data: data.history[cKey] || [],
          color: cm.color,
          fillColor: cm.fill
        }]);
      });
    });
  }
};

window.HistoryPage = HistoryPage;
