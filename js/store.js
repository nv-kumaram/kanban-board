import { COLUMNS, EVENTS, PRIORITIES } from './constants.js';
import { eventBus } from './eventBus.js';
import { createTask, updateTask, validateTask } from './taskModel.js';
import { storageService } from './storageService.js';

class Store {
  constructor() {
    this.tasks = [];
    this.filters = {
      priority: null,
      tags: [],
      column: null,
    };
    this.searchQuery = '';
  }

  init() {
    this.tasks = storageService.loadTasks();
    const savedFilters = storageService.loadFilters();
    if (savedFilters) {
      this.filters = { ...this.filters, ...savedFilters };
    }
    this.notifyChange();
  }

  getAllTasks() {
    return this.tasks;
  }

  getTasksByColumn(column) {
    return this.tasks.filter((t) => t.column === column);
  }

  getTaskById(id) {
    return this.tasks.find((t) => t.id === id);
  }

  addTask(taskData) {
    const task = createTask(taskData);
    const { valid, errors } = validateTask(task);
    if (!valid) {
      throw new Error('Task validation failed');
    }
    this.tasks.push(task);
    this.persist();
    eventBus.emit(EVENTS.TASK_ADDED, task);
    this.notifyChange();
    window.taskCount = this.tasks.length;
    return task;
  }

  editTask(id, updates) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      console.warn('Task not found:', id);
      return;
    }

    const updated = updateTask(this.tasks[index], updates);
    const { valid, errors } = validateTask(updated);
    if (!valid) {
      throw new Error('Invalid task data');
    }
    this.tasks[index] = updated;
    this.persist();
    eventBus.emit(EVENTS.TASK_UPDATED, updated);
    this.notifyChange();
    return updated;
  }

  moveTask(id, toColumn) {
    if (!Object.values(COLUMNS).includes(toColumn)) {
      throw new Error('Invalid column');
    }
    const task = this.editTask(id, { column: toColumn });
    eventBus.emit(EVENTS.TASK_MOVED, { task, toColumn });
    return task;
  }

  deleteTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return false;
    }
    const removed = this.tasks.splice(index, 1)[0];
    this.persist();
    eventBus.emit(EVENTS.TASK_DELETED, removed);
    this.notifyChange();
    window.taskCount = this.tasks.length;
    return removed;
  }

  setFilter(key, value) {
    this.filters[key] = value;
    storageService.saveFilters(this.filters);
    eventBus.emit(EVENTS.FILTER_CHANGED, this.filters);
    this.notifyChange();
  }

  getFilters() {
    return this.filters;
  }

  setSearchQuery(query) {
    this.searchQuery = query;
    eventBus.emit(EVENTS.SEARCH_CHANGED, query);
    this.notifyChange();
  }

  getSearchQuery() {
    return this.searchQuery;
  }

  getStats() {
    const total = this.tasks.length;
    const byColumn = {};
    for (const col of Object.values(COLUMNS)) {
      byColumn[col] = this.tasks.filter((t) => t.column === col).length;
    }
    const byPriority = {};
    for (const p of Object.values(PRIORITIES)) {
      byPriority[p] = this.tasks.filter((t) => t.priority === p).length;
    }
    const completionRate = total > 0 ? Math.round((byColumn[COLUMNS.DONE] / total) * 100) : 0;

    return { total, byColumn, byPriority, completionRate };
  }

  persist() {
    storageService.saveTasks(this.tasks);
  }

  notifyChange() {
    eventBus.emit(EVENTS.STATE_CHANGED, {
      tasks: this.getAllTasks(),
      filters: this.getFilters(),
      search: this.getSearchQuery(),
    });
  }
}

export const store = new Store();
