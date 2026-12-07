// dt-search — search box with suggestions (APG combobox, list autocomplete).
// Suggestions come from the input's <datalist>; recent searches (this session) show while the box is empty.
// Enter on a suggestion fills and submits it; Enter otherwise submits what was typed; Esc closes, then clears.
// data-shortcut="/" focuses the box from anywhere on the page (not while typing elsewhere).
// API: get(el).query · .submit(query) · .recent     Event: dt-search { query }
// Depends on: text-field (dt-field), combobox (ListboxPopup + .dt-listbox styles)

import { ListboxPopup, itemsFromDatalist } from '../combobox/combobox.js';

const instances = new WeakMap();
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>';
const SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>';

export class DtSearch {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.source = itemsFromDatalist(this.input.list || document.getElementById(this.input.getAttribute('list')));
    this.input.removeAttribute('list');
    this.recent = [];
    const label = el.querySelector('.dt-field-label');
    this.popup = new ListboxPopup({ input: this.input, anchor: el.querySelector('.dt-field-control'), host: el, label: label?.textContent.trim() || '搜尋建議', onPick: (it) => this.submit(it.value) });

    el.addEventListener('submit', (e) => { e.preventDefault(); this.submit(this.input.value); });
    this.input.addEventListener('input', () => { if (!this.quiet) { this.refresh(); this.popup.open(); } });
    this.input.addEventListener('focus', () => { if (!this.input.value && this.recent.length) { this.refresh(); this.popup.open(); } });
    this.input.addEventListener('blur', () => this.popup.close());
    this.input.addEventListener('keydown', (e) => this.onKey(e));

    if (el.dataset.shortcut) {
      document.addEventListener('keydown', (e) => {
        const t = e.target;
        if (e.key !== el.dataset.shortcut || e.ctrlKey || e.metaKey || e.altKey) return;
        if (t.closest?.('input, textarea, select, [contenteditable="true"]')) return;
        e.preventDefault();
        this.input.focus();
      });
    }
  }

  get query() { return this.input.value; }

  refresh() {
    const q = this.input.value.trim();
    let items;
    if (!q) {
      items = this.recent.map((r) => ({ value: r, label: r, group: '最近搜尋', icon: CLOCK }));
    } else {
      const ql = q.toLowerCase();
      items = this.source.filter((it) => it.label.toLowerCase().includes(ql)).slice(0, 8).map((it) => ({ ...it, group: '建議', icon: SEARCH }));
    }
    this.popup.render(items, { query: q, empty: q ? `沒有「${q}」的建議，按 Enter 直接搜尋` : '' });
    if (!items.length && !q) this.popup.close();
  }

  submit(query) {
    const q = query.trim();
    this.quiet = true;
    this.input.value = q;
    this.input.dispatchEvent(new Event('input', { bubbles: false }));   // text-field: clear button / filled state
    this.quiet = false;
    this.popup.close();
    if (!q) return;
    this.recent = [q, ...this.recent.filter((r) => r !== q)].slice(0, 5);
    this.el.dispatchEvent(new CustomEvent('dt-search', { bubbles: true, detail: { query: q } }));
  }

  onKey(e) {
    const p = this.popup;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!p.isOpen) { this.refresh(); p.open(); } p.move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!p.isOpen) { this.refresh(); p.open(); } p.move(-1); }
    else if (e.key === 'Enter' && p.isOpen && p.activeItem) { e.preventDefault(); this.submit(p.activeItem.value); }
    else if (e.key === 'Escape') {
      if (p.isOpen) { e.preventDefault(); p.close(); }
      else if (this.input.value) { e.preventDefault(); this.quiet = true; this.input.value = ''; this.input.dispatchEvent(new Event('input', { bubbles: false })); this.quiet = false; }
    }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-search')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtSearch(el));
  }
}

export const get = (el) => instances.get(el);
