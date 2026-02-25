import { COLUMNS, PRIORITIES } from './constants.js';
import { getDueStatus } from './utils.js';

class FilterEngine {
  apply(tasks, filters, searchQuery = '') {
    let result = [...tasks];

    if (filters.priority) {
      result = result.filter((t) => t.priority === filters.priority);
    }

    if (filters.column) {
      result = result.filter((t) => t.column === filters.column);
    }

    if (filters.tags && filters.tags.length > 0) {
      result = result.filter((t) => filters.tags.some((tag) => t.tags.includes(tag)));
    }

    if (filters.dueStatus) {
      result = result.filter((t) => getDueStatus(t.dueDate) === filters.dueStatus);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.includes(q))
      );
    }

    return this.sort(result);
  }

  sort(tasks) {
    const priorityOrder = {
      [PRIORITIES.HIGH]: 0,
      [PRIORITIES.MEDIUM]: 1,
      [PRIORITIES.LOW]: 2,
    };
    return tasks.sort((a, b) => {
      const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (pDiff !== 0) return pDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  getUniqueTags(tasks) {
    const tagSet = new Set();
    for (const task of tasks) {
      for (const tag of task.tags) {
        tagSet.add(tag);
      }
    }
    return [...tagSet].sort();
  }
}

export const filterEngine = new FilterEngine();
