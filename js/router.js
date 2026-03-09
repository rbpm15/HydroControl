/**
 * Simple Hash Router for SPA navigation
 */
const Router = {
  currentPage: 'dashboard',

  pages: {
    dashboard: { page: () => DashboardPage, title: 'Cascade Ebb and Flow Hydroponic System' },
    sensors: { page: () => SensorsPage, title: 'Sensores en Tiempo Real' },
    valves: { page: () => ValvesPage, title: 'Control de Válvulas y Bomba' },
    timers: { page: () => TimersPage, title: 'Temporizadores y Recetas' },
    history: { page: () => HistoryPage, title: 'Historial de Datos' },
    settings: { page: () => SettingsPage, title: 'Configuración del Sistema' }
  },

  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  },

  handleRoute() {
    const hash = window.location.hash.slice(2) || 'dashboard';
    const pageName = hash.split('/')[0] || 'dashboard';

    if (this.pages[pageName]) {
      this.currentPage = pageName;
    } else {
      this.currentPage = 'dashboard';
    }

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === this.currentPage);
    });

    // Update page title
    const pageConfig = this.pages[this.currentPage];
    const titleEl = document.getElementById('page-title');
    if (titleEl && pageConfig) {
      titleEl.textContent = pageConfig.title;
    }

    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');

    // Trigger render
    if (window.app) {
      window.app.renderCurrentPage();
    }
  },

  getPageModule() {
    const config = this.pages[this.currentPage];
    return config ? config.page() : DashboardPage;
  }
};

window.Router = Router;
