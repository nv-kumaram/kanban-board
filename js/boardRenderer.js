import { COLUMNS, COLUMN_TITLES, PRIORITY_COLORS, PRIORITY_LABELS } from './constants.js';
import { store } from './store.js';
import { eventBus } from './eventBus.js';
import { EVENTS } from './constants.js';
import { createElement, escapeHtml, getRelativeTime, getDueStatus, formatDueDate } from './utils.js';
import { DUE_STATUS_COLORS } from './constants.js';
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
    const priorityBadge = createElement(
      'span',
      {
        className: `priority-badge priority-${task.priority}`,
        style: `background: ${PRIORITY_COLORS[task.priority]}`,
      },
      [PRIORITY_LABELS[task.priority]]
    );

    const title = createElement('h3', { className: 'card-title' }, [escapeHtml(task.title)]);

    const children = [priorityBadge, title];

    if (task.description) {
      children.push(createElement('p', { className: 'card-desc' }, [escapeHtml(task.description)]));
    }

    if (task.tags.length > 0) {
      const tagsEl = createElement(
        'div',
        { className: 'card-tags' },
        task.tags.map((tag) => createElement('span', { className: 'tag' }, [tag]))
      );
      children.push(tagsEl);
    }

    if (task.dueDate) {
      const dueStatus = getDueStatus(task.dueDate);
      const dueText = formatDueDate(task.dueDate);
      const dueEl = createElement(
        'div',
        {
          className: `card-due due-${dueStatus}`,
          style: `color: ${DUE_STATUS_COLORS[dueStatus]}`,
        },
        [createElement('span', { className: 'due-icon' }, ['\u{1F4C5}']), createElement('span', {}, [dueText])]
      );
      children.push(dueEl);
    }

    const meta = createElement('div', { className: 'card-meta' }, [
      createElement('span', { className: 'card-time' }, [getRelativeTime(task.createdAt)]),
      createElement('div', { className: 'card-actions' }, [
        createElement('button', { className: 'btn-icon btn-edit', dataset: { action: 'edit', taskId: task.id }, title: 'Edit' }, ['✏']),
        createElement('button', { className: 'btn-icon btn-delete', dataset: { action: 'delete', taskId: task.id }, title: 'Delete' }, ['✕']),
      ]),
    ]);
    children.push(meta);

    const card = createElement('div', {
      className: 'task-card',
      draggable: 'true',
      dataset: { taskId: task.id },
    }, children);

    return card;
  }
}

export const boardRenderer = new BoardRenderer();
