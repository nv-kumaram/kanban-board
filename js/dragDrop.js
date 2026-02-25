import { COLUMNS, EVENTS } from './constants.js';
import { store } from './store.js';
import { eventBus } from './eventBus.js';
import { notificationService } from './notificationService.js';

class DragDrop {
  constructor() {
    this.draggedTaskId = null;
    this.draggedEl = null;
  }

  init(boardSelector) {
    const board = document.querySelector(boardSelector);
    if (!board) throw new Error(`Board "${boardSelector}" not found`);

    board.addEventListener('dragstart', (e) => this.onDragStart(e));
    board.addEventListener('dragend', (e) => this.onDragEnd(e));
    board.addEventListener('dragover', (e) => this.onDragOver(e));
    board.addEventListener('dragleave', (e) => this.onDragLeave(e));
    board.addEventListener('drop', (e) => this.onDrop(e));
  }

  onDragStart(e) {
    const card = e.target.closest('.task-card');
    if (!card) return;

    this.draggedTaskId = card.dataset.taskId;
    this.draggedEl = card;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.draggedTaskId);
  }

  onDragEnd(e) {
    if (this.draggedEl) {
      this.draggedEl.classList.remove('dragging');
    }
    this.draggedTaskId = null;
    this.draggedEl = null;

    document.querySelectorAll('.task-list').forEach((list) => {
      list.classList.remove('drag-over');
    });
  }

  onDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const taskList = e.target.closest('.task-list');
    if (taskList) {
      document.querySelectorAll('.task-list').forEach((l) => l.classList.remove('drag-over'));
      taskList.classList.add('drag-over');
    }
  }

  onDragLeave(e) {
    const taskList = e.target.closest('.task-list');
    if (taskList && !taskList.contains(e.relatedTarget)) {
      taskList.classList.remove('drag-over');
    }
  }

  onDrop(e) {
    e.preventDefault();
    const taskList = e.target.closest('.task-list');
    if (!taskList || !this.draggedTaskId) return;

    const targetColumn = taskList.dataset.column;
    if (!targetColumn || !Object.values(COLUMNS).includes(targetColumn)) return;

    try {
      store.moveTask(this.draggedTaskId, targetColumn);
      notificationService.info('Task moved');
    } catch (err) {
      notificationService.error('Failed to move task');
    }

    taskList.classList.remove('drag-over');
  }
}

export const dragDrop = new DragDrop();
