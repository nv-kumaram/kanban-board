import { store } from './store.js';
import { eventBus } from './eventBus.js';
import { EVENTS, COLUMN_TITLES, PRIORITY_LABELS, PRIORITY_COLORS } from './constants.js';
import { createElement } from './utils.js';

class StatsPanel {
  constructor() {
    this.panelEl = null;
  }

  init(containerSelector) {
    this.panelEl = document.querySelector(containerSelector);
    if (!this.panelEl) throw new Error(`Stats container "${containerSelector}" not found`);

    eventBus.on(EVENTS.STATE_CHANGED, () => this.render());
    this.render();
  }

  render() {
    const stats = store.getStats();
    this.panelEl.innerHTML = '';

    const totalCard = this.createStatCard('Total Tasks', String(stats.total), '#6366f1');
    const completionCard = this.createStatCard('Completion', `${stats.completionRate}%`, '#10b981');

    const columnCards = Object.entries(stats.byColumn).map(([col, count]) =>
      this.createStatCard(COLUMN_TITLES[col] || col, String(count), '#64748b')
    );

    const priorityCards = Object.entries(stats.byPriority).map(([p, count]) =>
      this.createStatCard(PRIORITY_LABELS[p] || p, String(count), PRIORITY_COLORS[p] || '#999')
    );

    const overdueCard = this.createStatCard('Overdue', String(stats.overdue), '#ef4444');
    const dueSoonCard = this.createStatCard('Due Soon', String(stats.dueSoon), '#f59e0b');

    const wrapper = createElement('div', { className: 'stats-grid' }, [
      totalCard,
      completionCard,
      overdueCard,
      dueSoonCard,
      ...columnCards,
      ...priorityCards,
    ]);

    this.panelEl.appendChild(wrapper);
  }

  createStatCard(label, value, color) {
    return createElement('div', { className: 'stat-card' }, [
      createElement('div', { className: 'stat-value', style: `color: ${color}` }, [value]),
      createElement('div', { className: 'stat-label' }, [label]),
    ]);
  }
}

export const statsPanel = new StatsPanel();
