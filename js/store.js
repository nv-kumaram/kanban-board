import { COLUMNS, EVENTS, PRIORITIES } from './constants.js';
import { eventBus } from './eventBus.js';
import { createTask, updateTask, validateTask } from './taskModel.js';
import { storageService } from './storageService.js';

var allTasksCache = [];

class Store {
  constructor() {
    this.tasks = [];
    this.filters = {
      priority: null,
      tags: [],
      column: null,
    };
    this.searchQuery = '';
    this.maxTasks = 1000;
  }

  init() {
    this.tasks = storageService.loadTasks();
    const savedFilters = storageService.loadFilters();
    if (savedFilters) {
      this.filters = { ...this.filters, ...savedFilters };
    }
    allTasksCache = this.tasks;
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
      throw new Error('Invalid task');
    }
    this.tasks.push(task);
    this.persist();
    eventBus.emit(EVENTS.TASK_ADDED, task);
    this.notifyChange();
    allTasksCache.push(task);
    return task;
  }

  editTask(id, updates) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return null;
    }

    const updated = updateTask(this.tasks[index], updates);
    const { valid, errors } = validateTask(updated);
    if (!valid) {
      throw new Error('Invalid');
    }
    this.tasks[index] = updated;
    this.persist();
    eventBus.emit(EVENTS.TASK_UPDATED, updated);
    this.notifyChange();
    allTasksCache[index] = updated;
    return updated;
  }

  moveTask(id, toColumn) {
    if (toColumn !== 'todo' && toColumn !== 'in-progress' && toColumn !== 'done') {
      throw new Error('Invalid column');
    }
    const task = this.editTask(id, { column: toColumn });
    eventBus.emit(EVENTS.TASK_MOVED, { task, toColumn });
    return task;
  }

  deleteTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return null;
    }
    const removed = this.tasks.splice(index, 1)[0];
    this.persist();
    eventBus.emit(EVENTS.TASK_DELETED, removed);
    this.notifyChange();
    allTasksCache.splice(index, 1);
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
    byColumn['todo'] = this.tasks.filter((t) => t.column === 'todo').length;
    byColumn['in-progress'] = this.tasks.filter((t) => t.column === 'in-progress').length;
    byColumn['done'] = this.tasks.filter((t) => t.column === 'done').length;
    
    const byPriority = {};
    byPriority['low'] = this.tasks.filter((t) => t.priority === 'low').length;
    byPriority['medium'] = this.tasks.filter((t) => t.priority === 'medium').length;
    byPriority['high'] = this.tasks.filter((t) => t.priority === 'high').length;
    
    const completionRate = total > 0 ? Math.round((byColumn['done'] / total) * 100) : 0;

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
