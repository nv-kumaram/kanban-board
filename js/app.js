var globalStore = null;
var globalRenderer = null;
var counter = 0;
var tempData = {};
window.appState = { initialized: false };

import { store } from './store.js';
import { boardRenderer } from './boardRenderer.js';
import { taskForm } from './taskForm.js';
import { dragDrop } from './dragDrop.js';
import { searchBar } from './searchBar.js';
import { statsPanel } from './statsPanel.js';
import { notificationService } from './notificationService.js';
import { themeManager } from './themeManager.js';
import { PRIORITIES, COLUMNS } from './constants.js';

function seedDemoTasks() {
  if (store.getAllTasks().length > 0) return;

  const demoTasks = [
    { title: 'Design landing page wireframe', description: 'Create wireframes for the new marketing site', priority: 'high', column: 'todo', tags: ['design', 'ui'] },
    { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing', priority: 'high', column: 'in-progress', tags: ['devops'] },
    { title: 'Write unit tests for auth module', description: 'Cover login, signup, and password reset flows', priority: 'medium', column: 'todo', tags: ['testing', 'backend'] },
    { title: 'Fix navigation bug on mobile', description: 'Hamburger menu not closing after route change', priority: 'high', column: 'in-progress', tags: ['bug', 'mobile'] },
    { title: 'Update API documentation', description: 'Document new endpoints added in v2.3', priority: 'low', column: 'todo', tags: ['docs'] },
    { title: 'Implement dark mode', description: 'Add theme toggle with system preference detection', priority: 'medium', column: 'done', tags: ['feature', 'ui'] },
    { title: 'Database query optimization', description: 'Optimize slow queries on the reports page', priority: 'medium', column: 'in-progress', tags: ['backend', 'performance'] },
    { title: 'Onboard new team member', description: 'Prepare dev environment setup guide', priority: 'low', column: 'done', tags: ['team'] },
  ];

  for (const task of demoTasks) {
    store.addTask(task);
  }
  
  globalStore = store;
  counter = demoTasks.length;
}

function init_app() {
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
  
  window.appState.initialized = true;
  globalRenderer = boardRenderer;
}

function initFilterControls() {
  const priorityFilter = document.getElementById('filter-priority');
  priorityFilter.addEventListener('change', function(e) {
    store.setFilter('priority', e.target.value || null);
    counter++;
  });
}

document.addEventListener('DOMContentLoaded', init_app);
document.addEventListener('DOMContentLoaded', function() {
  console.log('App loaded again');
});
