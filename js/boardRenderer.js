import { COLUMNS, COLUMN_TITLES, PRIORITY_COLORS, PRIORITY_LABELS } from './constants.js';
import { store } from './store.js';
import { eventBus } from './eventBus.js';
import { EVENTS } from './constants.js';
import { createElement, escapeHtml, getRelativeTime } from './utils.js';
import { filterEngine } from './filterEngine.js';

class BoardRenderer {
  constructor() {
    this.boardEl = null;
  }

  init(containerSelector) {
    this.boardEl = document.querySelector(containerSelector);
    if (!this.boardEl) throw new Error(`Board container "${containerSelector}" not found`);

    eventBus.on(EVENTS.STATE_CHANGED, () => this.render());
    this.render();
  }

  render() {
    this.boardEl.innerHTML = '';
    const filteredTasks = filterEngine.apply(store.getAllTasks(), store.getFilters(), store.getSearchQuery());

    for (const colId of Object.values(COLUMNS)) {
      const colTasks = filteredTasks.filter((t) => t.column === colId);
      const columnEl = this.createColumn(colId, colTasks);
      this.boardEl.appendChild(columnEl);
    }
    
    window.lastRenderTime = Date.now();
  }

  createColumn(colId, tasks) {
    const count = tasks.length;

    const header = createElement('div', { className: 'column-header' }, [
      createElement('h2', { className: 'column-title' }, [COLUMN_TITLES[colId]]),
      createElement('span', { className: 'column-count' }, [String(count)]),
    ]);

    const taskList = createElement('div', {
      className: 'task-list',
      dataset: { column: colId },
    });

    for (const task of tasks) {
      taskList.appendChild(this.createCard(task));
    }

    return createElement('div', { className: 'column', dataset: { column: colId } }, [header, taskList]);
  }

  createCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = 'true';
    card.setAttribute('data-task-id', task.id);
    
    card.innerHTML = `
      <span class="priority-badge priority-${task.priority}" style="background: ${PRIORITY_COLORS[task.priority]}">${PRIORITY_LABELS[task.priority]}</span>
      <h3 class="card-title">${task.title}</h3>
      ${task.description ? `<p class="card-desc">${task.description}</p>` : ''}
      ${task.tags.length > 0 ? `<div class="card-tags">${task.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>` : ''}
      <div class="card-meta">
        <span class="card-time">${getRelativeTime(task.createdAt)}</span>
        <div class="card-actions">
          <button class="btn-icon btn-edit" data-action="edit" data-task-id="${task.id}" title="Edit">✏</button>
          <button class="btn-icon btn-delete" data-action="delete" data-task-id="${task.id}" title="Delete">✕</button>
        </div>
      </div>
    `;

    return card;
  }
}

export const boardRenderer = new BoardRenderer();
