/**
 * Dashboard Page - Main home view with digital twin, sensors, controls, and alerts
 */
const DashboardPage = {
  render(data) {
    return `
      <!-- Status Banner -->
      <div class="status-banner" id="status-banner">
        ${data.currentCyclePhase}
      </div>

      <div class="dashboard-grid">
        <!-- LEFT COLUMN: Digital Twin + Controls -->
        <div class="dashboard-left">
          <!-- Digital Twin: 3 Level Cards -->
          <div class="levels-container">
            ${data.levels.map(l => Components.levelCard(l, data.sensors)).join('')}
          </div>

          <!-- Control Panel -->
          <div class="card" id="control-card">
            <div class="card-header">
              <span class="card-title">Control Manual y Estado de Actuadores</span>
              ${Components.modeBadge(data.mode)}
            </div>
            <div class="control-panel">
              <!-- Pump + Mode -->
              <div class="control-section">
                <div class="control-group-title">Bomba de Agua</div>
                ${Components.toggleSwitch('pump', data.pump.state === 'on',
                  'Bomba Principal',
                  data.pump.state === 'on' ? 'ENCENDIDA' : 'APAGADA'
                )}
                <div style="margin-top: var(--space-sm)">
                  <div class="control-group-title">Modo</div>
                  ${Components.toggleSwitch('mode', data.mode === 'auto',
                    data.mode === 'auto' ? 'Automático' : 'Manual',
                    data.mode === 'auto' ? 'Sistema controla válvulas' : 'Control manual activo'
                  )}
                </div>
              </div>

              <!-- Electrovalves -->
              <div class="control-section">
                <div class="control-group-title">Electroválvulas</div>
                <div class="valve-buttons">
                  ${data.valves.map((v, i) => `
                    <div class="valve-btn-group">
                      ${Components.valveIcon(v)}
                      <div class="valve-btn-label">${i + 1}</div>
                      ${Components.forceButton(
                        'valve-' + v.id,
                        'FORZAR',
                        v.state === 'open',
                        v.error
                      )}
                    </div>
                  `).join('')}
                </div>
                <div style="margin-top: var(--space-sm)">
                  <button class="force-btn emergency" id="btn-emergency">
                    <span class="material-icons-round" style="font-size:14px; vertical-align: middle;">warning</span>
                    VACIADO DE EMERGENCIA
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: Sensors + Notifications -->
        <div class="dashboard-right">
          <!-- Reservoir Sensors -->
          <div class="card" id="reservoir-card">
            <div class="card-header">
              <span class="card-title">Reservorio</span>
            </div>
            <div class="sensor-grid">
              <div class="sensor-card">
                ${Components.gauge('ph', data.sensors.ph, 4, 9, '', 'pH', { color: getPhColor(data.sensors.ph), decimals: 1 })}
              </div>
              <div class="sensor-card">
                ${Components.gauge('tds', data.sensors.tds, 0, 1500, '', 'TDS', { color: getTdsColor(data.sensors.tds), decimals: 0 })}
              </div>
              <div class="sensor-card">
                ${Components.gauge('wtemp', data.sensors.waterTemp, 10, 35, '°C', 'Temp H2O', { color: 'var(--primary-300)', decimals: 1 })}
              </div>
            </div>
            <div style="text-align: center; margin-top: var(--space-xs);">
              <span style="font-size: 0.7rem; color: var(--text-muted)">
                pH: ${data.sensors.ph.toFixed(1)} | TDS: ${data.sensors.tds} ppm | ${data.sensors.waterTemp.toFixed(1)}°C
              </span>
            </div>
          </div>

          <!-- Microclimate -->
          <div class="card" id="microclimate-card">
            <div class="card-header">
              <span class="card-title">Microclima</span>
            </div>
            <div class="micro-grid">
              <div class="micro-card">
                ${Components.gauge('airtemp', data.sensors.airTemp, 10, 40, '°C', 'Temp Aire', { color: '#fbbf24', decimals: 1 })}
              </div>
              <div class="micro-card">
                ${Components.gauge('humidity', data.sensors.humidity, 0, 100, '%', 'Humedad', { color: '#60a5fa', decimals: 0 })}
              </div>
            </div>
          </div>

          <!-- Notifications -->
          <div class="card" id="notifications-card">
            <div class="card-header">
              <span class="card-title">Notificaciones</span>
              <span class="material-icons-round" style="color: var(--text-muted); font-size: 18px; cursor: pointer;" id="btn-clear-alerts">delete_sweep</span>
            </div>
            <div class="notifications-panel" id="notifications-panel">
              ${data.alerts.length > 0
                ? data.alerts.map(a => Components.alertCard(a)).join('')
                : '<div class="empty-state"><span class="material-icons-round">check_circle</span><p>Sin alertas activas</p></div>'
              }
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender(data) {
    // Pump toggle
    const pumpToggle = document.getElementById('toggle-pump');
    if (pumpToggle) {
      pumpToggle.addEventListener('click', () => {
        const newState = simulator.state.pump.state === 'on' ? 'off' : 'on';
        simulator.handleCommand({ action: 'togglePump', value: newState });
      });
    }

    // Mode toggle
    const modeToggle = document.getElementById('toggle-mode');
    if (modeToggle) {
      modeToggle.addEventListener('click', () => {
        const newMode = simulator.mode === 'auto' ? 'manual' : 'auto';
        simulator.handleCommand({ action: 'setMode', value: newMode });
      });
    }

    // Valve force buttons
    data.valves.forEach(v => {
      const btn = document.getElementById(`force-valve-${v.id}`);
      if (btn) {
        btn.addEventListener('click', () => {
          const newState = v.state === 'open' ? 'closed' : 'open';
          simulator.handleCommand({ action: 'toggleValve', valveId: v.id, value: newState });
        });
      }
    });

    // Emergency drain
    const emergBtn = document.getElementById('btn-emergency');
    if (emergBtn) {
      emergBtn.addEventListener('click', () => {
        if (confirm('⚠️ ¿Activar vaciado de emergencia? Esto abrirá todas las válvulas y apagará la bomba.')) {
          simulator.handleCommand({ action: 'emergencyDrain' });
        }
      });
    }

    // Clear alerts
    const clearBtn = document.getElementById('btn-clear-alerts');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        simulator.alerts = [];
        simulator.notify();
      });
    }
  }
};

function getPhColor(ph) {
  if (ph < 5.5 || ph > 6.5) return 'var(--status-error)';
  if (ph < 5.8 || ph > 6.3) return 'var(--status-warning)';
  return 'var(--accent-400)';
}

function getTdsColor(tds) {
  if (tds < 500 || tds > 1100) return 'var(--status-error)';
  if (tds < 600 || tds > 1000) return 'var(--status-warning)';
  return 'var(--primary-300)';
}

window.DashboardPage = DashboardPage;
