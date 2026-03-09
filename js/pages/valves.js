/**
 * Valves & Pump Control Page
 */
const ValvesPage = {
  render(data) {
    const valveNames = ['Electroválvula Nivel 1', 'Electroválvula Nivel 2', 'Electroválvula Nivel 3'];
    const valveDescriptions = [
      'Controla el flujo de agua hacia el nivel 1 (Hidratación)',
      'Controla el flujo de agua hacia el nivel 2 (Reposo)',
      'Controla el drenaje del nivel 3 (Desagüe)'
    ];

    const stateText = (v) => {
      if (v.error) return 'ERROR';
      if (v.state === 'open') return 'ABIERTA';
      return 'CERRADA';
    };

    const stateColor = (v) => {
      if (v.error) return 'text-error';
      if (v.state === 'open') return 'text-active';
      return 'text-ok';
    };

    return `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--space-lg); flex-wrap: wrap; gap: var(--space-md);">
        <h2 style="font-size: 1.3rem; color: var(--text-primary); margin: 0;">
          <span class="material-icons-round" style="vertical-align: middle; margin-right: 8px; color: var(--primary-400);">valve</span>
          Control de Válvulas y Bomba
        </h2>

        <div style="display: flex; align-items: center; gap: var(--space-md); background: var(--bg-card); padding: var(--space-sm) var(--space-md); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <span style="font-size: 0.85rem; color: var(--text-secondary);">Modo del sistema:</span>
          ${Components.modeBadge(data.mode)}
          <div style="width: 1px; height: 20px; background: var(--border-medium); margin: 0 var(--space-sm);"></div>
          ${Components.toggleSwitch('page-mode', data.mode === 'auto', 
            data.mode === 'auto' ? 'Automático' : 'Manual', '')}
        </div>
      </div>

      <div class="valves-grid">
        <!-- Pump Card -->
        <div class="card valve-detail-card" id="pump-detail-card">
          <div class="card-title" style="align-self: flex-start;">Bomba de Agua</div>
          <div class="valve-large-icon ${data.pump.state === 'on' ? 'open' : (data.pump.error ? 'error' : 'closed')}">
            <span class="material-icons-round">${data.pump.state === 'on' ? 'water' : 'water_drop'}</span>
          </div>
          <div class="valve-state-text ${data.pump.state === 'on' ? 'text-active' : (data.pump.error ? 'text-error' : 'text-ok')}">
            ${data.pump.error ? 'ERROR' : (data.pump.state === 'on' ? 'ENCENDIDA' : 'APAGADA')}
          </div>
          <p style="font-size: 0.8rem; color: var(--text-secondary); text-align: center;">
            Bomba principal del reservorio
          </p>
          <div class="valve-actions">
            <button class="force-btn ${data.pump.state === 'on' ? 'active' : ''}" id="page-pump-on">ENCENDER</button>
            <button class="force-btn" id="page-pump-off">APAGAR</button>
          </div>
        </div>

        <!-- Valve Cards -->
        ${data.valves.map((v, i) => `
          <div class="card valve-detail-card" id="valve-detail-${v.id}">
            <div class="card-title" style="align-self: flex-start;">${valveNames[i]}</div>
            ${Components.valveIcon(v, 'large')}
            <div class="valve-state-text ${stateColor(v)}">${stateText(v)}</div>
            <p style="font-size: 0.8rem; color: var(--text-secondary); text-align: center;">
              ${valveDescriptions[i]}
            </p>
            <div class="valve-actions">
              <button class="force-btn ${v.state === 'open' ? 'active' : ''}" id="page-valve-open-${v.id}">ABRIR</button>
              <button class="force-btn" id="page-valve-close-${v.id}">CERRAR</button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Emergency Section -->
      <div class="card" style="margin-top: var(--space-lg); border-color: rgba(239, 68, 68, 0.3);">
        <div class="card-header">
          <span class="card-title" style="color: #fca5a5;">⚠️ Acciones de Emergencia</span>
        </div>
        <div style="display: flex; gap: var(--space-md); flex-wrap: wrap; align-items: center;">
          <button class="force-btn emergency" id="page-emergency-drain">
            <span class="material-icons-round" style="font-size:14px; vertical-align: middle;">warning</span>
            VACIADO DE EMERGENCIA
          </button>
          <p style="font-size: 0.8rem; color: var(--text-muted); flex: 1; min-width: 200px;">
            Abre todas las válvulas y apaga la bomba. Usar solo en caso de emergencia (niveles no drenan, sensor de fuga activo, etc.)
          </p>
        </div>
      </div>

      <!-- Action Log -->
      <div class="card" style="margin-top: var(--space-lg);">
        <div class="card-header">
          <span class="card-title">Registro de Acciones Recientes</span>
        </div>
        <div class="notifications-panel" id="valve-action-log">
          ${data.alerts.filter(a => ['valve_control', 'pump_control', 'mode_change', 'emergency'].includes(a.type))
            .slice(0, 8)
            .map(a => Components.alertCard(a)).join('')
            || '<div class="empty-state" style="padding: var(--space-md);"><span class="material-icons-round">history</span><p>Sin acciones recientes</p></div>'
          }
        </div>
      </div>
    `;
  },

  afterRender(data) {
    // Mode toggle
    const modeToggle = document.getElementById('toggle-page-mode');
    if (modeToggle) {
      modeToggle.addEventListener('click', () => {
        simulator.handleCommand({ action: 'setMode', value: simulator.mode === 'auto' ? 'manual' : 'auto' });
      });
    }

    // Pump buttons
    document.getElementById('page-pump-on')?.addEventListener('click', () => {
      simulator.handleCommand({ action: 'togglePump', value: 'on' });
    });
    document.getElementById('page-pump-off')?.addEventListener('click', () => {
      simulator.handleCommand({ action: 'togglePump', value: 'off' });
    });

    // Valve buttons
    data.valves.forEach(v => {
      document.getElementById(`page-valve-open-${v.id}`)?.addEventListener('click', () => {
        simulator.handleCommand({ action: 'toggleValve', valveId: v.id, value: 'open' });
      });
      document.getElementById(`page-valve-close-${v.id}`)?.addEventListener('click', () => {
        simulator.handleCommand({ action: 'toggleValve', valveId: v.id, value: 'closed' });
      });
    });

    // Emergency
    document.getElementById('page-emergency-drain')?.addEventListener('click', () => {
      if (confirm('⚠️ ¿Activar vaciado de emergencia?')) {
        simulator.handleCommand({ action: 'emergencyDrain' });
      }
    });
  }
};

window.ValvesPage = ValvesPage;
