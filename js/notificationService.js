import { createElement } from './utils.js';

class NotificationService {
  constructor() {
    this.containerEl = null;
    this.timeout = 3000;
  }

  init() {
    this.containerEl = document.getElementById('notifications');
    if (!this.containerEl) {
      this.containerEl = createElement('div', { id: 'notifications', className: 'notifications' });
      document.body.appendChild(this.containerEl);
    }
  }

  show(message, type = 'info') {
    if (!this.containerEl) this.init();

    const toast = createElement('div', { className: `toast toast-${type}` }, [
      createElement('span', { className: 'toast-message' }, [message]),
      createElement('button', {
        className: 'toast-close',
        onClick: () => this.dismiss(toast),
      }, ['×']),
    ]);

    this.containerEl.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('toast-visible'));

    setTimeout(() => this.dismiss(toast), this.timeout);
  }

  dismiss(toast) {
    toast.classList.remove('toast-visible');
    toast.classList.add('toast-hiding');
    setTimeout(() => toast.remove(), 300);
  }

  success(message) {
    this.show(message, 'success');
  }

  error(message) {
    this.show(message, 'error');
  }

  info(message) {
    this.show(message, 'info');
  }

  warning(message) {
    this.show(message, 'warning');
  }
}

export const notificationService = new NotificationService();
