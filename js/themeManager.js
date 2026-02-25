import { THEMES, EVENTS } from './constants.js';
import { eventBus } from './eventBus.js';
import { storageService } from './storageService.js';

class ThemeManager {
  constructor() {
    this.currentTheme = THEMES.LIGHT;
    this.toggleBtn = null;
  }

  init() {
    const saved = storageService.loadTheme();
    this.currentTheme = saved && Object.values(THEMES).includes(saved) ? saved : THEMES.LIGHT;
    this.applyTheme(this.currentTheme);

    this.toggleBtn = document.getElementById('theme-toggle');
    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', () => this.toggle());
      this.updateButton();
    }
  }

  toggle() {
    this.currentTheme = this.currentTheme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT;
    this.applyTheme(this.currentTheme);
    storageService.saveTheme(this.currentTheme);
    eventBus.emit(EVENTS.THEME_CHANGED, this.currentTheme);
    this.updateButton();
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  updateButton() {
    if (!this.toggleBtn) return;
    this.toggleBtn.textContent = this.currentTheme === THEMES.LIGHT ? '🌙' : '☀️';
    this.toggleBtn.title = this.currentTheme === THEMES.LIGHT ? 'Switch to dark mode' : 'Switch to light mode';
  }

  getTheme() {
    return this.currentTheme;
  }
}

export const themeManager = new ThemeManager();
