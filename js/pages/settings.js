/**
 * Settings Page
 */
const SettingsPage = {
  render(data) {
    return `
      <h2 style="margin-bottom: var(--space-lg); font-size: 1.3rem; color: var(--text-primary);">
        <span class="material-icons-round" style="vertical-align: middle; margin-right: 8px; color: var(--primary-400);">settings</span>
        Configuración del Sistema
      </h2>

      <div class="settings-grid">
        <!-- Connection Settings -->
        <div class="card setting-group">
          <div class="card-title mb-md">🔌 Conexión</div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Estado de Conexión</div>
              <div class="setting-description">Simulación local activa</div>
            </div>
            <div class="connection-status">
              <span class="status-dot connected"></span>
              <span style="color: var(--status-ok); font-weight: 600;">Conectado</span>
            </div>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Servidor MQTT</div>
              <div class="setting-description">Dirección del broker MQTT (producción)</div>
            </div>
            <input type="text" class="timer-input" value="mqtt://localhost:1883" style="max-width: 220px;" disabled>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Intervalo de Actualización</div>
              <div class="setting-description">Frecuencia de lecturas de sensores</div>
            </div>
            <div style="display: flex; align-items: center; gap: var(--space-sm);">
              <input type="number" class="timer-input" value="2" min="1" max="30" style="width: 70px;" id="update-interval">
              <span class="timer-unit">seg</span>
            </div>
          </div>
        </div>

        <!-- Notification Settings -->
        <div class="card setting-group">
          <div class="card-title mb-md">🔔 Notificaciones</div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Alertas en Pantalla</div>
              <div class="setting-description">Mostrar notificaciones de alertas</div>
            </div>
            ${Components.toggleSwitch('notif-screen', true, '', '')}
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Sonido de Alerta</div>
              <div class="setting-description">Reproducir sonido en alertas críticas</div>
            </div>
            ${Components.toggleSwitch('notif-sound', false, '', '')}
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Telegram Bot</div>
              <div class="setting-description">Enviar alertas a Telegram</div>
            </div>
            ${Components.toggleSwitch('notif-telegram', false, '', '')}
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Token del Bot</div>
              <div class="setting-description">API token de tu bot de Telegram</div>
            </div>
            <input type="text" class="timer-input" placeholder="123456:ABC-DEF..." style="max-width: 220px;" disabled>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Chat ID</div>
              <div class="setting-description">ID del chat de Telegram</div>
            </div>
            <input type="text" class="timer-input" placeholder="123456789" style="max-width: 220px;" disabled>
          </div>
        </div>

        <!-- Display Settings -->
        <div class="card setting-group">
          <div class="card-title mb-md">🎨 Interfaz</div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Idioma</div>
              <div class="setting-description">Idioma de la interfaz</div>
            </div>
            <select class="timer-input" style="max-width: 160px;">
              <option selected>Español</option>
              <option>English</option>
            </select>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Unidades de Temperatura</div>
              <div class="setting-description">Celsius o Fahrenheit</div>
            </div>
            <select class="timer-input" style="max-width: 160px;">
              <option selected>°C Celsius</option>
              <option>°F Fahrenheit</option>
            </select>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Animaciones</div>
              <div class="setting-description">Animaciones de agua y transiciones</div>
            </div>
            ${Components.toggleSwitch('animations', true, '', '')}
          </div>
        </div>

        <!-- Simulation Settings -->
        <div class="card setting-group">
          <div class="card-title mb-md">🧪 Simulación (Demo)</div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Inyección de Fallas</div>
              <div class="setting-description">Simular fallas aleatorias para demostración</div>
            </div>
            ${Components.toggleSwitch('fault-injection', true, '', '')}
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Reiniciar Simulación</div>
              <div class="setting-description">Restaurar todos los valores a su estado inicial</div>
            </div>
            <button class="force-btn" id="btn-reset-sim">REINICIAR</button>
          </div>
        </div>
      </div>

      <!-- System Info -->
      <div class="card" style="margin-top: var(--space-lg);">
        <div class="card-header">
          <span class="card-title">ℹ️ Información del Sistema</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-md); font-size: 0.85rem;">
          <div>
            <span style="color: var(--text-muted);">Versión:</span>
            <span style="color: var(--text-primary); margin-left: 8px;">1.0.0-beta</span>
          </div>
          <div>
            <span style="color: var(--text-muted);">Modo:</span>
            <span style="color: var(--text-primary); margin-left: 8px;">Simulación</span>
          </div>
          <div>
            <span style="color: var(--text-muted);">Backend:</span>
            <span style="color: var(--text-primary); margin-left: 8px;">JavaScript (Client-side)</span>
          </div>
          <div>
            <span style="color: var(--text-muted);">Protocolo:</span>
            <span style="color: var(--text-primary); margin-left: 8px;">MQTT (preparado)</span>
          </div>
        </div>
      </div>
    `;
  },

  afterRender(data) {
    // Reset simulation
    document.getElementById('btn-reset-sim')?.addEventListener('click', () => {
      if (confirm('¿Reiniciar la simulación? Se perderán los datos actuales.')) {
        window.simulator.stop();
        window.simulator = new HydroponicSimulator();
        window.simulator.on(window.app.onDataUpdate.bind(window.app));
        window.simulator.start();
      }
    });
  }
};

window.SettingsPage = SettingsPage;
