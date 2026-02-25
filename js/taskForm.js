import { PRIORITIES, PRIORITY_LABELS, COLUMNS, COLUMN_TITLES, EVENTS } from './constants.js';
import { store } from './store.js';
import { eventBus } from './eventBus.js';
import { validateTask } from './taskModel.js';
import { notificationService } from './notificationService.js';

class TaskForm {
  constructor() {
    this.modalEl = null;
    this.formEl = null;
    this.editingTaskId = null;
  }

  init() {
    this.modalEl = document.getElementById('task-modal');
    this.formEl = document.getElementById('task-form');

    if (!this.modalEl || !this.formEl) {
      throw new Error('Task modal or form not found in DOM');
    }

    this.formEl.addEventListener('submit', (e) => this.handleSubmit(e));

    this.modalEl.querySelector('.modal-close')?.addEventListener('click', () => this.close());
    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });

    document.getElementById('add-task-btn')?.addEventListener('click', () => this.openNew());

    document.querySelector('.board')?.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-action="edit"]');
      const deleteBtn = e.target.closest('[data-action="delete"]');

      if (editBtn) {
        this.openEdit(editBtn.dataset.taskId);
      }
      if (deleteBtn) {
        this.handleDelete(deleteBtn.dataset.taskId);
      }
    });
  }

  openNew() {
    this.editingTaskId = null;
    this.formEl.reset();
    this.modalEl.querySelector('.modal-title').textContent = 'Add New Task';
    this.modalEl.classList.add('active');
  }

  openEdit(taskId) {
    const task = store.getTaskById(taskId);
    if (!task) return;

    this.editingTaskId = taskId;
    this.formEl.querySelector('#task-title').value = task.title;
    this.formEl.querySelector('#task-desc').value = task.description;
    this.formEl.querySelector('#task-priority').value = task.priority;
    this.formEl.querySelector('#task-column').value = task.column;
    this.formEl.querySelector('#task-tags').value = task.tags.join(', ');
    this.formEl.querySelector('#task-due').value = task.dueDate || '';

    this.modalEl.querySelector('.modal-title').textContent = 'Edit Task';
    this.modalEl.classList.add('active');
  }

  close() {
    this.modalEl.classList.remove('active');
    this.editingTaskId = null;
    this.formEl.reset();
  }

  handleSubmit(e) {
    e.preventDefault();

    const formData = {
      title: this.formEl.querySelector('#task-title').value,
      description: this.formEl.querySelector('#task-desc').value,
      priority: this.formEl.querySelector('#task-priority').value,
      column: this.formEl.querySelector('#task-column').value,
      tags: this.formEl
        .querySelector('#task-tags')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      dueDate: this.formEl.querySelector('#task-due').value || null,
    };

    try {
      if (this.editingTaskId) {
        store.editTask(this.editingTaskId, formData);
        notificationService.success('Task updated successfully');
      } else {
        store.addTask(formData);
        notificationService.success('Task added successfully');
      }
      this.close();
    } catch (err) {
      notificationService.error(err.message);
    }
  }

  handleDelete(taskId) {
    if (!confirm('Delete this task?')) return;
    try {
      store.deleteTask(taskId);
      notificationService.success('Task deleted');
    } catch (err) {
      notificationService.error(err.message);
    }
  }
}

export const taskForm = new TaskForm();
