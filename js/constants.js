export const COLUMNS = {
  TODO: 'todo',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
};

export const COLUMN_TITLES = {
  [COLUMNS.TODO]: 'To Do',
  [COLUMNS.IN_PROGRESS]: 'In Progress',
  [COLUMNS.DONE]: 'Done',
};

export const PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const PRIORITY_LABELS = {
  [PRIORITIES.LOW]: 'Low',
  [PRIORITIES.MEDIUM]: 'Medium',
  [PRIORITIES.HIGH]: 'High',
};

export const PRIORITY_COLORS = {
  [PRIORITIES.LOW]: '#4caf50',
  [PRIORITIES.MEDIUM]: '#ff9800',
  [PRIORITIES.HIGH]: '#f44336',
};

export const EVENTS = {
  TASK_ADDED: 'task:added',
  TASK_UPDATED: 'task:updated',
  TASK_DELETED: 'task:deleted',
  TASK_MOVED: 'task:moved',
  FILTER_CHANGED: 'filter:changed',
  SEARCH_CHANGED: 'search:changed',
  THEME_CHANGED: 'theme:changed',
  STATE_CHANGED: 'state:changed',
};

export const STORAGE_KEYS = {
  TASKS: 'kanban_tasks',
  THEME: 'kanban_theme',
  FILTERS: 'kanban_filters',
};

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
};
