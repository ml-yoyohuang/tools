// dt-tag-input — several values as input chips. Suggestions from the input's <datalist> (chosen ones are hidden).
// Enter (or a comma) adds the active suggestion, or the typed text when data-allow-new. Backspace in an empty
// box removes the last chip. data-max caps the count. Each value is submitted as a hidden input named like the box.
// Adds / removals are announced through a polite live region.
// API: get(el).values · .add(value) · .remove(value)     Event: dt-change { values }
// Depends on: text-field, chip (makeInputChip + remove behaviour), combobox (ListboxPopup)

import { ListboxPopup, itemsFromDatalist } from '../combobox/combobox.js';
import { makeInputChip, upgrade as upgradeChips } from '../chip/chip.js';

const instances = new WeakMap();

export class DtTagInput {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.control = el.querySelector('.dt-field-control');
    this.source = itemsFromDatalist(this.input.list || document.getElementById(this.input.getAttribute('list')));
    this.input.removeAttribute('list');
    this.name = this.input.name;
    this.input.removeAttribute('name');
    this.max = Number(el.dataset.max) || Infinity;
    this.allowNew = el.hasAttribute('data-allow-new');

    this.listEl = el.querySelector('.dt-tag-list');
    if (!this.listEl) {
      this.listEl = document.createElement('span');
      this.listEl.className = 'dt-tag-list';
      this.control.prepend(this.listEl);
    }
    this.listEl.setAttribute('role', 'list');
    this.listEl.setAttribute('aria-label', `${el.querySelector('.dt-field-label')?.textContent.trim() || '標籤'}（已選）`);
    this.listEl.dataset.focusAfter = `#${this.input.id}`;

    this.sr = document.createElement('span');
    this.sr.className = 'dt-tag-sr';
    this.sr.setAttribute('aria-live', 'polite');
    el.append(this.sr);
    this.count = el.querySelector('.dt-tag-count');

    const label = el.querySelector('.dt-field-label');
    this.popup = new ListboxPopup({ input: this.input, anchor: this.control, host: el, label: label?.textContent.trim(), onPick: (it) => this.commit(it) });

    // chips already in the markup
    for (const chip of this.listEl.querySelectorAll('.dt-chip')) this.adopt(chip);
    this.listEl.addEventListener('dt-remove', (e) => {
      const value = e.detail.value;
      queueMicrotask(() => { this.sync(); this.say(`已移除「${this.labelOf(value)}」`); this.emit(); });
    });

    this.control.addEventListener('pointerdown', (e) => {
      if (e.target === this.control || e.target === this.listEl) { e.preventDefault(); this.input.focus(); }
    });
    this.input.addEventListener('input', () => {
      if (this.input.value.includes(',')) { this.input.value.split(',').forEach((v) => this.addFromText(v)); this.input.value = ''; }
      this.refresh();
      this.popup.open();
    });
    this.input.addEventListener('blur', () => this.popup.close());
    this.input.addEventListener('keydown', (e) => this.onKey(e));
    this.sync();
  }

  get chips() { return [...this.listEl.querySelectorAll('.dt-chip:not([data-leaving])')]; }
  get values() { return this.chips.map((c) => c.dataset.value); }
  labelOf(v) { return this.source.find((it) => it.value === v)?.label ?? v; }

  adopt(chip) {
    chip.setAttribute('role', 'listitem');
    chip.dataset.variant = 'input';
    if (!chip.querySelector('.dt-chip-remove')) {
      const fresh = makeInputChip(chip.textContent.trim(), chip.dataset.value || chip.textContent.trim());
      chip.replaceWith(fresh);
      chip = fresh;
      chip.setAttribute('role', 'listitem');
    }
    chip.dataset.value ||= chip.querySelector('.dt-chip-label').textContent.trim();
    return chip;
  }

  refresh() {
    const q = this.input.value.trim();
    const ql = q.toLowerCase();
    const chosen = new Set(this.values);
    if (this.values.length >= this.max) { this.popup.render([], { empty: `最多 ${this.max} 個` }); return; }
    const items = this.source.filter((it) => !chosen.has(it.value) && (!ql || it.label.toLowerCase().includes(ql))).slice(0, 8);
    if (this.allowNew && q && !this.source.some((it) => it.label.toLowerCase() === ql) && !chosen.has(q)) {
      items.unshift({ value: q, label: q, isNew: true, newLabel: '新增' });
    }
    this.popup.render(items, { query: q, empty: q ? `沒有符合「${q}」的標籤` : '' });
    if (!items.length && !q) this.popup.close();
  }

  addFromText(text) {
    const t = text.trim();
    if (!t) return;
    const known = this.source.find((it) => it.label.toLowerCase() === t.toLowerCase());
    if (known) this.add(known.value);
    else if (this.allowNew) this.add(t);
  }

  commit(item) {
    this.add(item.value);
    this.input.value = '';
    this.refresh();
    if (this.values.length >= this.max) this.popup.close();
  }

  add(value) {
    if (!value || this.values.includes(value) || this.values.length >= this.max) return false;
    const label = this.labelOf(value);
    const chip = makeInputChip(label, value);
    chip.setAttribute('role', 'listitem');
    chip.setAttribute('data-entering', '');
    chip.addEventListener('animationend', () => chip.removeAttribute('data-entering'), { once: true });
    this.listEl.append(chip);
    upgradeChips(this.listEl);
    this.sync();
    this.say(`已加入「${label}」，共 ${this.values.length} 個`);
    this.emit();
    return true;
  }

  remove(value) {
    const chip = this.chips.find((c) => c.dataset.value === value);
    chip?.querySelector('.dt-chip-remove')?.click();
  }

  sync() {
    upgradeChips(this.listEl);
    for (const h of this.el.querySelectorAll('input[type="hidden"][data-tag]')) h.remove();
    for (const v of this.values) {
      const h = document.createElement('input');
      h.type = 'hidden';
      h.name = this.name;
      h.value = v;
      h.dataset.tag = '';
      this.el.append(h);
    }
    const full = this.values.length >= this.max;
    this.el.toggleAttribute('data-full', full);
    this.input.placeholder = full ? '' : (this.input.dataset.placeholder ??= this.input.placeholder);
    if (this.count) this.count.textContent = Number.isFinite(this.max) ? `${this.values.length} / ${this.max}` : String(this.values.length);
  }

  say(text) { this.sr.textContent = text; }
  emit() { this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { values: this.values } })); }

  onKey(e) {
    const p = this.popup;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!p.isOpen) { this.refresh(); p.open(); } p.move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!p.isOpen) { this.refresh(); p.open(); } p.move(-1); }
    else if (e.key === 'Enter') {
      if (p.isOpen && p.activeItem) { e.preventDefault(); this.commit(p.activeItem); }
      else if (this.input.value.trim()) { e.preventDefault(); this.addFromText(this.input.value); this.input.value = ''; this.refresh(); }
    } else if (e.key === 'Escape' && p.isOpen) { e.preventDefault(); p.close(); }
    else if (e.key === 'Backspace' && !this.input.value && this.chips.length) {
      e.preventDefault();
      const last = this.chips.at(-1);
      const v = last.dataset.value;
      last.setAttribute('data-leaving', '');
      last.inert = true;
      setTimeout(() => last.remove(), 240);
      this.sync();
      this.say(`已移除「${this.labelOf(v)}」`);
      this.emit();
    }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-tag-input')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtTagInput(el));
  }
}

export const get = (el) => instances.get(el);
