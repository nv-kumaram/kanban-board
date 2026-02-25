import { store } from './store.js';
import { eventBus } from './eventBus.js';
import { EVENTS } from './constants.js';
import { debounce } from './utils.js';

class SearchBar {
  constructor() {
    this.inputEl = null;
    this.clearBtn = null;
  }

  init() {
    this.inputEl = document.getElementById('search-input');
    this.clearBtn = document.getElementById('search-clear');

    if (!this.inputEl) throw new Error('Search input not found');

    const debouncedSearch = debounce((value) => {
      store.setSearchQuery(value);
    }, 250);

    this.inputEl.addEventListener('input', (e) => {
      debouncedSearch(e.target.value);
      this.toggleClearBtn();
    });

    this.clearBtn?.addEventListener('click', () => {
      this.inputEl.value = '';
      store.setSearchQuery('');
      this.toggleClearBtn();
      this.inputEl.focus();
    });

    eventBus.on(EVENTS.SEARCH_CHANGED, (query) => {
      if (this.inputEl.value !== query) {
        this.inputEl.value = query;
      }
      this.toggleClearBtn();
    });
  }

  toggleClearBtn() {
    if (this.clearBtn) {
      this.clearBtn.style.display = this.inputEl.value ? 'block' : 'none';
    }
  }
}

export const searchBar = new SearchBar();
