/**
 * HydroControl IoT - Main Application Entry Point
 */
const App = {
  lastData: null,

  init() {
    // Clock
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);

    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');

    // Create overlay for mobile
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebar-overlay';
    document.getElementById('app').appendChild(overlay);

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('visible');
      });
    }

    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('visible');
    });

    // Initialize router
    Router.init();

    // Initialize Theme
    this.initTheme();

    // Start simulator and listen for updates
    simulator.on(this.onDataUpdate.bind(this));
    simulator.start();
  },

  initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const iconEl = document.getElementById('theme-icon');
    const textEl = document.getElementById('theme-text');
    
    // Check saved theme or use system preference (defaulting to dark if none)
    let currentTheme = localStorage.getItem('hydro-theme');
    if (!currentTheme) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      currentTheme = prefersDark ? 'dark' : 'light';
    }

    const applyTheme = (theme) => {
      document.documentElement.setAttribute('data-theme', theme);
      if (iconEl && textEl) {
        if (theme === 'dark') {
          iconEl.textContent = 'light_mode';
          textEl.textContent = 'Modo Claro';
        } else {
          iconEl.textContent = 'dark_mode';
          textEl.textContent = 'Modo Oscuro';
        }
      }
    };

    applyTheme(currentTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('hydro-theme', currentTheme);
        applyTheme(currentTheme);
        
        // Redraw charts if we're on a page with canvas elements
        if (window.app && window.app.lastData) {
          window.app.renderCurrentPage(); 
        }
      });
    }
  },

  updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const clockEl = document.getElementById('clock');
    if (clockEl) clockEl.textContent = timeStr;
  },

  onDataUpdate(data) {
    this.lastData = data;
    this.renderCurrentPage();
  },

  renderCurrentPage() {
    if (!this.lastData) return;

    const container = document.getElementById('page-container');
    if (!container) return;

    const pageModule = Router.getPageModule();
    if (!pageModule) return;

    // Render HTML
    container.innerHTML = pageModule.render(this.lastData);

    // Run afterRender hooks (event binding, chart drawing, etc.)
    if (pageModule.afterRender) {
      pageModule.afterRender(this.lastData);
    }
  }
};

// Boot
window.app = App;
document.addEventListener('DOMContentLoaded', () => App.init());
