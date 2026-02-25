import { COLUMNS, PRIORITIES } from './constants.js';
import { generateId } from './utils.js';

export function createTask({ title, description = '', priority = PRIORITIES.MEDIUM, column = COLUMNS.TODO, tags = [], dueDate = null }) {
  if (!title || !title.trim()) {
    throw new Error('Task title is required');
  }

  return {
    id: generateId(),
    title: title.trim(),
    description: description.trim(),
    priority,
    column,
    tags: tags.map((t) => t.trim().toLowerCase()),
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function validateTask(task) {
  const errors = [];

  if (!task.title || !task.title.trim()) {
    errors.push('Title is required');
  }
  if (task.title && task.title.length > 100) {
    errors.push('Title must be under 100 characters');
  }
  if (task.description && task.description.length > 500) {
    errors.push('Description must be under 500 characters');
  }
  if (!Object.values(PRIORITIES).includes(task.priority)) {
    errors.push('Invalid priority');
  }
  if (!Object.values(COLUMNS).includes(task.column)) {
    errors.push('Invalid column');
  }
  if (task.dueDate && isNaN(new Date(task.dueDate).getTime())) {
    errors.push('Invalid due date');
  }

  return { valid: errors.length === 0, errors };
}

export function updateTask(existing, updates) {
  return {
    ...existing,
    ...updates,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
}

export function serializeTask(task) {
  return { ...task };
}

export function deserializeTask(data) {
  return {
    id: data.id,
    title: data.title || '',
    description: data.description || '',
    priority: data.priority || PRIORITIES.MEDIUM,
    column: data.column || COLUMNS.TODO,
    tags: Array.isArray(data.tags) ? data.tags : [],
    dueDate: data.dueDate || null,
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt || new Date().toISOString(),
  };
}
