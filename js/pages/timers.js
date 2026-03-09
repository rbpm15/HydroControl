/**
 * Timers / Recipes Configuration Page
 */
const TimersPage = {
  render(data) {
    const presets = [
      { id: 'plántula', label: 'Plántula', icon: '🌱', desc: 'Tiempos suaves para germinación' },
      { id: 'vegetativo', label: 'Vegetativo', icon: '🌿', desc: 'Crecimiento activo, ciclos medios' },
      { id: 'floración', label: 'Floración', icon: '🌸', desc: 'Ciclos intensos para floración' }
    ];

    const currentPreset = data.config.preset || 'vegetativo';

    return `
      <h2 style="margin-bottom: var(--space-lg); font-size: 1.3rem; color: var(--text-primary);">
        <span class="material-icons-round" style="vertical-align: middle; margin-right: 8px; color: var(--primary-400);">timer</span>
        Configuración de Recetas y Temporizadores
      </h2>

      <!-- Preset Tabs -->
      <div style="margin-bottom: var(--space-lg);">
        <div class="card-title mb-md">Recetas Predefinidas</div>
        <div class="recipe-tabs">
          ${presets.map(p => `
            <button class="recipe-tab ${currentPreset === p.id ? 'active' : ''}" 
                    id="preset-${p.id}" data-preset="${p.id}">
              ${p.icon} ${p.label}
            </button>
          `).join('')}
        </div>
        <p style="font-size: 0.8rem; color: var(--text-muted);">
          ${presets.find(p => p.id === currentPreset)?.desc || ''}
        </p>
      </div>

      <!-- Timer Cards -->
      <div class="timer-grid">
        ${[1, 2, 3].map(level => {
          const key = `level${level}`;
          const cfg = data.config[key];
          const levelNames = { 1: 'Hidratación', 2: 'Reposo', 3: 'Desagüe' };
          const levelIcons = { 1: '💧', 2: '🌿', 3: '🚿' };
          return `
            <div class="card timer-card" id="timer-card-${level}">
              <div class="card-header">
                <span class="card-title">${levelIcons[level]} Nivel ${level} - ${levelNames[level]}</span>
              </div>
              <div class="timer-inputs">
                <div class="timer-input-group">
                  <label>Llenado:</label>
                  <input type="number" class="timer-input" id="fill-${level}" 
                         value="${cfg.fillTime}" min="1" max="60" step="1">
                  <span class="timer-unit">min</span>
                </div>
                <div class="timer-input-group">
                  <label>Reposo:</label>
                  <input type="number" class="timer-input" id="rest-${level}" 
                         value="${cfg.restTime}" min="1" max="120" step="1">
                  <span class="timer-unit">min</span>
                </div>
                <div class="timer-input-group">
                  <label>Drenaje:</label>
                  <input type="number" class="timer-input" id="drain-${level}" 
                         value="${cfg.drainTime}" min="1" max="30" step="1">
                  <span class="timer-unit">min</span>
                </div>
              </div>
            </div>
          `;
        }).join('')}

        <!-- Alert Thresholds Card -->
        <div class="card timer-card" id="thresholds-card">
          <div class="card-header">
            <span class="card-title">⚙️ Umbrales de Alerta</span>
          </div>
          <div class="timer-inputs">
            <div class="timer-input-group">
              <label>pH Mínimo:</label>
              <input type="number" class="timer-input" id="ph-min" 
                     value="${data.config.phMin}" min="4" max="7" step="0.1">
              <span class="timer-unit">pH</span>
            </div>
            <div class="timer-input-group">
              <label>pH Máximo:</label>
              <input type="number" class="timer-input" id="ph-max" 
                     value="${data.config.phMax}" min="5" max="9" step="0.1">
              <span class="timer-unit">pH</span>
            </div>
            <div class="timer-input-group">
              <label>TDS Mínimo:</label>
              <input type="number" class="timer-input" id="tds-min" 
                     value="${data.config.tdsMin}" min="100" max="1500" step="50">
              <span class="timer-unit">ppm</span>
            </div>
            <div class="timer-input-group">
              <label>TDS Máximo:</label>
              <input type="number" class="timer-input" id="tds-max" 
                     value="${data.config.tdsMax}" min="200" max="2000" step="50">
              <span class="timer-unit">ppm</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Save Button -->
      <div style="display: flex; justify-content: flex-end; margin-top: var(--space-lg); gap: var(--space-md);">
        <button class="save-btn" id="btn-save-config">
          <span class="material-icons-round" style="font-size: 16px; vertical-align: middle; margin-right: 4px;">save</span>
          Guardar Configuración
        </button>
      </div>

      <!-- Info -->
      <div class="card" style="margin-top: var(--space-lg); border-color: rgba(6, 182, 212, 0.3);">
        <div style="display: flex; align-items: flex-start; gap: var(--space-md);">
          <span class="material-icons-round" style="color: var(--status-info); flex-shrink: 0;">info</span>
          <div>
            <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">
              <strong>Nota:</strong> Los cambios en los temporizadores se aplican al siguiente ciclo del sistema. 
              En un sistema real, estos valores se envían al Arduino vía MQTT sin necesidad de reprogramar con cable USB.
              Las recetas predefinidas ajustan automáticamente todos los tiempos según la etapa de crecimiento de la planta.
            </p>
          </div>
        </div>
      </div>
    `;
  },

  afterRender(data) {
    // Preset tabs
    document.querySelectorAll('.recipe-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const presetId = tab.dataset.preset;
        simulator.applyPreset(presetId);
      });
    });

    // Save configuration
    document.getElementById('btn-save-config')?.addEventListener('click', () => {
      const newConfig = {};
      [1, 2, 3].forEach(level => {
        const key = `level${level}`;
        newConfig[key] = {
          fillTime: parseInt(document.getElementById(`fill-${level}`).value) || 5,
          restTime: parseInt(document.getElementById(`rest-${level}`).value) || 15,
          drainTime: parseInt(document.getElementById(`drain-${level}`).value) || 3
        };
      });
      newConfig.phMin = parseFloat(document.getElementById('ph-min').value) || 5.5;
      newConfig.phMax = parseFloat(document.getElementById('ph-max').value) || 6.5;
      newConfig.tdsMin = parseInt(document.getElementById('tds-min').value) || 600;
      newConfig.tdsMax = parseInt(document.getElementById('tds-max').value) || 1000;

      simulator.updateConfig(newConfig);

      // Visual feedback
      const btn = document.getElementById('btn-save-config');
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="material-icons-round" style="font-size:16px; vertical-align:middle;">check</span> Guardado';
      btn.style.background = 'linear-gradient(135deg, var(--accent-500), var(--accent-400))';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
      }, 2000);
    });
  }
};

window.TimersPage = TimersPage;
