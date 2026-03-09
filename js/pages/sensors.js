/**
 * Sensors Page - Detailed sensor readings with sparkline history
 */
const SensorsPage = {
  render(data) {
    const sensors = [
      {
        id: 'ph', label: 'pH', value: data.sensors.ph, min: 4, max: 9,
        unit: '', color: getPhColor(data.sensors.ph), decimals: 2,
        description: 'Nivel de acidez de la solución nutritiva',
        range: `Rango óptimo: ${data.config.phMin} - ${data.config.phMax}`,
        history: data.history.ph
      },
      {
        id: 'tds', label: 'TDS', value: data.sensors.tds, min: 0, max: 1500,
        unit: 'ppm', color: getTdsColor(data.sensors.tds), decimals: 0,
        description: 'Total de sólidos disueltos (nutrientes)',
        range: `Rango óptimo: ${data.config.tdsMin} - ${data.config.tdsMax} ppm`,
        history: data.history.tds
      },
      {
        id: 'watertemp', label: 'Temp. Agua', value: data.sensors.waterTemp, min: 10, max: 35,
        unit: '°C', color: 'var(--primary-300)', decimals: 1,
        description: 'Temperatura del agua en el reservorio',
        range: 'Rango óptimo: 18 - 24°C',
        history: data.history.waterTemp
      },
      {
        id: 'airtemp', label: 'Temp. Aire', value: data.sensors.airTemp, min: 10, max: 40,
        unit: '°C', color: '#fbbf24', decimals: 1,
        description: 'Temperatura ambiente del invernadero',
        range: 'Rango óptimo: 20 - 28°C',
        history: data.history.airTemp
      },
      {
        id: 'humidity', label: 'Humedad', value: data.sensors.humidity, min: 0, max: 100,
        unit: '%', color: '#60a5fa', decimals: 0,
        description: 'Humedad relativa del aire',
        range: 'Rango óptimo: 50 - 70%',
        history: data.history.humidity
      },
      {
        id: 'reservoir', label: 'Nivel Reservorio', value: data.sensors.reservoir, min: 0, max: 100,
        unit: '%', color: data.sensors.reservoir < 20 ? 'var(--status-error)' : 'var(--primary-400)', decimals: 0,
        description: 'Nivel de agua en el tanque reservorio',
        range: 'Alerta bajo: < 15%',
        history: data.history.reservoir
      }
    ];

    return `
      <h2 style="margin-bottom: var(--space-lg); font-size: 1.3rem; color: var(--text-primary);">
        <span class="material-icons-round" style="vertical-align: middle; margin-right: 8px; color: var(--primary-400);">sensors</span>
        Lectura de Sensores en Tiempo Real
      </h2>
      <div class="sensors-grid">
        ${sensors.map(s => `
          <div class="card sensor-detail-card" id="sensor-card-${s.id}">
            <div style="text-align: center;">
              ${Components.gauge('sensor-' + s.id, s.value, s.min, s.max, s.unit, s.label, {
                size: 120, color: s.color, decimals: s.decimals, showRange: true
              })}
            </div>
            <p style="font-size: 0.8rem; color: var(--text-secondary); text-align: center; margin-top: var(--space-sm);">
              ${s.description}
            </p>
            <p style="font-size: 0.7rem; color: var(--text-muted); text-align: center;">
              ${s.range}
            </p>
            <div class="sparkline-container">
              <canvas id="sparkline-${s.id}"></canvas>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  afterRender(data) {
    const colorMap = {
      ph: 'rgba(74, 222, 128, 0.8)',
      tds: 'rgba(96, 165, 250, 0.8)',
      watertemp: 'rgba(34, 184, 184, 0.8)',
      airtemp: 'rgba(251, 191, 36, 0.8)',
      humidity: 'rgba(96, 165, 250, 0.8)',
      reservoir: 'rgba(34, 184, 184, 0.8)'
    };
    const historyKeys = {
      ph: 'ph', tds: 'tds', watertemp: 'waterTemp',
      airtemp: 'airTemp', humidity: 'humidity', reservoir: 'reservoir'
    };

    Object.keys(historyKeys).forEach(id => {
      const key = historyKeys[id];
      setTimeout(() => {
        Components.drawSparkline(
          `sparkline-${id}`,
          data.history[key],
          colorMap[id],
          colorMap[id].replace('0.8', '0.1')
        );
      }, 100);
    });
  }
};

window.SensorsPage = SensorsPage;
