// dt-combobox — APG combobox with list autocomplete. Enhances <input list="…"> + <datalist>:
// without JS the browser's own datalist works; with JS the datalist feeds a .dt-listbox popup.
// The form value goes to a hidden input (name moved from the visible one); data-strict keeps only listed values.
// Keys: ↓ / ↑ open and move, Alt+↓ opens, Enter chooses, Esc closes (again: clears), Home / End in the list.
// API: get(el).value · .open() · .close()     Events: dt-change { value, label }
//
// Also exports ListboxPopup, the suggestion popup used by dt-search and dt-tag-input.

const instances = new WeakMap();
let uid = 0;

function px(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}
const escapeHTML = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Read <datalist> options as items { value, label, desc, group } */
export function itemsFromDatalist(list) {
  if (!list) return [];
  return [...list.querySelectorAll('option')].map((o) => ({
    value: o.value,
    label: o.label || o.textContent.trim() || o.value,
    desc: o.dataset.desc || '',
    group: o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : '',
    disabled: o.disabled,
  }));
}

/** Suggestion popup bound to a text input (role="combobox"). */
export class ListboxPopup {
  constructor({ input, anchor, host, label, onPick }) {
    this.input = input;
    this.anchor = anchor;
    this.onPick = onPick;
    this.items = [];
    this.active = -1;
    this.timer = 0;
    const id = `dt-listbox-${++uid}`;
    this.el = document.createElement('div');
    this.el.className = 'dt-listbox';
    this.el.setAttribute('popover', 'manual');
    this.list = document.createElement('ul');
    this.list.id = id;
    this.list.setAttribute('role', 'listbox');
    if (label) this.list.setAttribute('aria-label', label);
    this.el.append(this.list);
    host.append(this.el);

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', id);
    input.setAttribute('autocomplete', 'off');

    this.el.addEventListener('mousedown', (e) => e.preventDefault());       // keep focus in the input
    this.list.addEventListener('pointermove', (e) => {
      const o = e.target.closest('.dt-listbox-option');
      if (o && o.getAttribute('aria-disabled') !== 'true') this.setActive(this.options.indexOf(o), false);
    });
    this.list.addEventListener('click', (e) => {
      const o = e.target.closest('.dt-listbox-option');
      if (o && o.getAttribute('aria-disabled') !== 'true') this.onPick(this.items[this.options.indexOf(o)]);
    });
    this.onOutside = (e) => { if (!host.contains(e.target) && !this.el.contains(e.target)) this.close(); };
    this.onReflow = () => this.place();
  }

  get isOpen() { return this.input.getAttribute('aria-expanded') === 'true'; }
  get options() { return [...this.list.querySelectorAll('.dt-listbox-option')]; }

  /** items: [{ value, label, desc, group, icon, selected, disabled, isNew }] */
  render(items, { query = '', empty = '' } = {}) {
    this.items = items;
    this.active = -1;
    this.input.removeAttribute('aria-activedescendant');
    const q = query.trim().toLowerCase();
    const mark = (text) => {
      const i = q ? text.toLowerCase().indexOf(q) : -1;
      if (i < 0) return escapeHTML(text);
      return `${escapeHTML(text.slice(0, i))}<mark>${escapeHTML(text.slice(i, i + q.length))}</mark>${escapeHTML(text.slice(i + q.length))}`;
    };
    let html = '', group = null;
    items.forEach((it, i) => {
      if (it.group && it.group !== group) { group = it.group; html += `<li class="dt-listbox-group" role="presentation">${escapeHTML(group)}</li>`; }
      html += `<li class="dt-listbox-option" role="option" id="${this.list.id}-${i}" aria-selected="${!!it.selected}"${it.disabled ? ' aria-disabled="true"' : ''}${it.isNew ? ` data-new data-new-label="${escapeHTML(it.newLabel || '新增')}"` : ''}>${it.icon || ''}<span class="dt-listbox-text">${mark(it.label)}</span>${it.desc ? `<span class="dt-listbox-desc">${escapeHTML(it.desc)}</span>` : ''}</li>`;
    });
    if (!items.length && empty) html = `<li class="dt-listbox-empty" role="presentation">${escapeHTML(empty)}</li>`;
    this.list.innerHTML = html;
    if (this.isOpen) this.place();
  }

  place() {
    const gap = px(this.anchor, '--dt-viewport-gap', 8), off = px(this.anchor, '--dt-offset-popover', 8);
    const r = this.anchor.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { this.close(); return; }
    const p = this.el;
    p.style.setProperty('--_w', `${r.width}px`);
    const below = innerHeight - r.bottom - off - gap, above = r.top - off - gap;
    p.style.setProperty('--_avail', `${Math.max(below, above)}px`);
    const top = below < p.offsetHeight && above > below;
    p.style.setProperty('--_avail', `${top ? above : below}px`);
    p.style.setProperty('--_x', `${Math.min(Math.max(gap, r.left), innerWidth - p.offsetWidth - gap)}px`);
    p.style.setProperty('--_y', `${top ? r.top - off - p.offsetHeight : r.bottom + off}px`);
    p.dataset.placement = top ? 'top' : 'bottom';
  }

  open() {
    clearTimeout(this.timer);
    if (this.isOpen) return;
    if (!this.el.matches(':popover-open')) this.el.showPopover();
    this.input.setAttribute('aria-expanded', 'true');
    this.input.closest('.dt-field')?.setAttribute('data-open', '');
    this.place();
    void this.el.offsetWidth;
    this.el.dataset.state = 'open';
    document.addEventListener('pointerdown', this.onOutside, true);
    addEventListener('scroll', this.onReflow, true);
    addEventListener('resize', this.onReflow);
  }

  close() {
    if (!this.isOpen) return;
    this.input.setAttribute('aria-expanded', 'false');
    this.input.removeAttribute('aria-activedescendant');
    this.input.closest('.dt-field')?.removeAttribute('data-open');
    this.options[this.active]?.removeAttribute('data-active');
    this.active = -1;
    delete this.el.dataset.state;
    document.removeEventListener('pointerdown', this.onOutside, true);
    removeEventListener('scroll', this.onReflow, true);
    removeEventListener('resize', this.onReflow);
    this.timer = setTimeout(() => { if (!this.isOpen && this.el.matches(':popover-open')) this.el.hidePopover(); }, px(this.anchor, '--dt-move-base', 240));
  }

  setActive(i, scroll = true) {
    const opts = this.options;
    opts[this.active]?.removeAttribute('data-active');
    this.active = i;
    const o = opts[i];
    if (!o) { this.input.removeAttribute('aria-activedescendant'); return; }
    o.setAttribute('data-active', '');
    this.input.setAttribute('aria-activedescendant', o.id);
    if (scroll) {
      const t = o.offsetTop, b = t + o.offsetHeight;
      if (t < this.el.scrollTop) this.el.scrollTop = t;
      else if (b > this.el.scrollTop + this.el.clientHeight) this.el.scrollTop = b - this.el.clientHeight;
    }
  }

  move(delta) {
    const n = this.items.length;
    if (!n) return;
    let i = this.active;
    for (let k = 0; k < n; k++) {
      i = i < 0 ? (delta > 0 ? 0 : n - 1) : (i + delta + n) % n;
      if (!this.items[i].disabled) { this.setActive(i); return; }
    }
  }

  edge(end) {
    const idx = this.items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
    if (idx.length) this.setActive(end ? idx.at(-1) : idx[0]);
  }

  get activeItem() { return this.items[this.active]; }

  destroy() { this.close(); this.el.remove(); }
}

export class DtCombobox {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.control = el.querySelector('.dt-field-control');
    this.source = itemsFromDatalist(this.input.list || document.getElementById(this.input.getAttribute('list')));
    this.strict = el.hasAttribute('data-strict');
    this.input.removeAttribute('list');                // our popup replaces the native one

    // form value lives in a hidden input; the visible input shows the label
    this.hidden = document.createElement('input');
    this.hidden.type = 'hidden';
    if (this.input.name) { this.hidden.name = this.input.name; this.input.removeAttribute('name'); }
    el.append(this.hidden);
    const initial = this.source.find((it) => it.value === this.input.value || it.label === this.input.value);
    this.selected = initial || null;
    if (initial) { this.input.value = initial.label; this.hidden.value = initial.value; }

    const label = el.querySelector('.dt-field-label');
    this.popup = new ListboxPopup({ input: this.input, anchor: this.control, host: el, label: label?.textContent.trim(), onPick: (it) => this.pick(it) });

    this.toggle = el.querySelector('.dt-combobox-toggle');
    if (this.toggle) {
      this.toggle.tabIndex = -1;
      this.toggle.setAttribute('aria-label', this.toggle.getAttribute('aria-label') || '顯示選項');
      this.toggle.addEventListener('mousedown', (e) => e.preventDefault());
      this.toggle.addEventListener('click', (e) => {
        if (this.popup.isOpen) this.popup.close();
        else { this.refresh(''); this.popup.open(); if (e.isTrusted) this.input.focus({ preventScroll: true }); }
      });
    }

    this.input.addEventListener('input', () => {
      if (this.quiet) return;
      if (!this.input.value) { this.selected = null; this.hidden.value = ''; }   // cleared (typing or the clear button)
      this.refresh(this.input.value);
      this.popup.open();
    });
    this.input.addEventListener('keydown', (e) => this.onKey(e));
    this.input.addEventListener('blur', () => {
      this.popup.close();
      if (this.strict && this.input.value && !this.source.some((it) => it.label === this.input.value)) this.restore();
    });
  }

  get value() { return this.hidden.value; }
  set value(v) { const it = this.source.find((x) => x.value === v); if (it) this.pick(it, { silent: true }); }

  refresh(query) {
    const q = query.trim().toLowerCase();
    const items = this.source
      .filter((it) => !q || it.label.toLowerCase().includes(q) || it.value.toLowerCase().includes(q))
      .map((it) => ({ ...it, selected: this.selected?.value === it.value }));
    this.popup.render(items, { query, empty: `沒有符合「${query.trim()}」的選項` });
  }

  pick(it, { silent = false } = {}) {
    if (!it) return;
    this.selected = it;
    this.input.value = it.label;
    this.hidden.value = it.value;
    this.popup.close();
    this.syncField();
    if (!silent) this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: it.value, label: it.label } }));
  }

  /** let dt-field (counter, clear button) see a programmatic value change without reopening the list */
  syncField() {
    this.quiet = true;
    this.input.dispatchEvent(new Event('input', { bubbles: false }));
    this.quiet = false;
  }

  restore() {
    this.input.value = this.selected ? this.selected.label : '';
    this.hidden.value = this.selected ? this.selected.value : '';
    this.syncField();
  }

  onKey(e) {
    const p = this.popup;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!p.isOpen) { this.refresh(e.altKey ? '' : this.input.value); p.open(); if (e.altKey) return; }
        p.move(1); break;
      case 'ArrowUp':
        e.preventDefault();
        if (!p.isOpen) { this.refresh(this.input.value); p.open(); }
        p.move(-1); break;
      case 'Home': if (p.isOpen && p.active >= 0) { e.preventDefault(); p.edge(false); } break;
      case 'End': if (p.isOpen && p.active >= 0) { e.preventDefault(); p.edge(true); } break;
      case 'Enter':
        if (p.isOpen && p.activeItem) { e.preventDefault(); this.pick(p.activeItem); }
        break;
      case 'Escape':
        if (p.isOpen) { e.preventDefault(); p.close(); }
        else if (this.input.value) { e.preventDefault(); this.input.value = ''; this.hidden.value = ''; this.selected = null; this.syncField(); }
        break;
      default:
    }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-combobox')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtCombobox(el));
  }
}

export const get = (el) => instances.get(el);
