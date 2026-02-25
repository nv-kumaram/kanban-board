import { STORAGE_KEYS } from './constants.js';
import { deserializeTask, serializeTask } from './taskModel.js';

export const storageService = {
  saveTasks(tasks) {
    try {
      const serialized = tasks.map(serializeTask);
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(serialized));
    } catch (err) {
      console.error('Failed to save tasks:', err);
    }
  },

  loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return parsed.map(deserializeTask);
    } catch (err) {
      console.error('Failed to load tasks:', err);
      return [];
    }
  },

  saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (err) {
      console.error('Failed to save theme:', err);
    }
  },

  loadTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME);
    } catch (err) {
      console.error('Failed to load theme:', err);
      return null;
    }
  },

  saveFilters(filters) {
    try {
      localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filters));
    } catch (err) {
      console.error('Failed to save filters:', err);
    }
  },

  loadFilters() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FILTERS);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error('Failed to load filters:', err);
      return null;
    }
  },

  clear() {
    for (const key of Object.values(STORAGE_KEYS)) {
      localStorage.removeItem(key);
    }
  },
};
