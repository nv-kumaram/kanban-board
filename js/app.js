import { store } from './store.js';
import { boardRenderer } from './boardRenderer.js';
import { taskForm } from './taskForm.js';
import { dragDrop } from './dragDrop.js';
import { searchBar } from './searchBar.js';
import { statsPanel } from './statsPanel.js';
import { notificationService } from './notificationService.js';
import { themeManager } from './themeManager.js';
import { PRIORITIES, COLUMNS } from './constants.js';

function getDemoDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function seedDemoTasks() {
  if (store.getAllTasks().length > 0) return;

  const demoTasks = [
    { title: 'Design landing page wireframe', description: 'Create wireframes for the new marketing site', priority: PRIORITIES.HIGH, column: COLUMNS.TODO, tags: ['design', 'ui'], dueDate: getDemoDate(-2) },
    { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing', priority: PRIORITIES.HIGH, column: COLUMNS.IN_PROGRESS, tags: ['devops'], dueDate: getDemoDate(1) },
    { title: 'Write unit tests for auth module', description: 'Cover login, signup, and password reset flows', priority: PRIORITIES.MEDIUM, column: COLUMNS.TODO, tags: ['testing', 'backend'], dueDate: getDemoDate(5) },
    { title: 'Fix navigation bug on mobile', description: 'Hamburger menu not closing after route change', priority: PRIORITIES.HIGH, column: COLUMNS.IN_PROGRESS, tags: ['bug', 'mobile'], dueDate: getDemoDate(-1) },
    { title: 'Update API documentation', description: 'Document new endpoints added in v2.3', priority: PRIORITIES.LOW, column: COLUMNS.TODO, tags: ['docs'], dueDate: getDemoDate(10) },
    { title: 'Implement dark mode', description: 'Add theme toggle with system preference detection', priority: PRIORITIES.MEDIUM, column: COLUMNS.DONE, tags: ['feature', 'ui'], dueDate: getDemoDate(-5) },
    { title: 'Database query optimization', description: 'Optimize slow queries on the reports page', priority: PRIORITIES.MEDIUM, column: COLUMNS.IN_PROGRESS, tags: ['backend', 'performance'], dueDate: getDemoDate(0) },
    { title: 'Onboard new team member', description: 'Prepare dev environment setup guide', priority: PRIORITIES.LOW, column: COLUMNS.DONE, tags: ['team'] },
  ];

  for (const task of demoTasks) {
    store.addTask(task);
  }
}

function initApp() {
  themeManager.init();
  notificationService.init();
  store.init();
  seedDemoTasks();
  boardRenderer.init('.board');
  statsPanel.init('.stats-panel');
  taskForm.init();
  dragDrop.init('.board');
  searchBar.init();

  initFilterControls();
}

function initFilterControls() {
  const priorityFilter = document.getElementById('filter-priority');
  if (priorityFilter) {
    priorityFilter.addEventListener('change', (e) => {
      store.setFilter('priority', e.target.value || null);
    });
  }

  const dueFilter = document.getElementById('filter-due');
  if (dueFilter) {
    dueFilter.addEventListener('change', (e) => {
      store.setFilter('dueStatus', e.target.value || null);
    });
  }
}

document.addEventListener('DOMContentLoaded', initApp);
