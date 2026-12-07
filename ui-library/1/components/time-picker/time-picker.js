// dt-time-picker — enhances <input type="time"> into HH:MM text + slot list (data-min, data-max, data-step minutes,
// data-booked="10:30 14:00"). Typing filters the slots; "930" or "9:30" become 09:30 on change.
// Out-of-range or unreadable times show a field error. The input keeps its name (value is HH:MM either way).
// Keys: ↓ / ↑ open and move, Enter choose, Esc close.
// API: get(el).value     Event: dt-change { value }
// Depends on: text-field, combobox (ListboxPopup + .dt-listbox styles)

import { ListboxPopup } from '../combobox/combobox.js';
import { get as getField } from '../text-field/text-field.js';

const instances = new WeakMap();
const toMin = (t) => { const m = /^(\d{1,2}):?(\d{2})$/.exec((t || '').trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const toHHMM = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export class DtTimePicker {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.min = toMin(el.dataset.min || this.input.min || '00:00') ?? 0;
    this.max = toMin(el.dataset.max || this.input.max || '23:59') ?? 1439;
    this.step = Number(el.dataset.step) || 30;
    this.booked = new Set((el.dataset.booked || '').split(/\s+/).filter(Boolean));
    this.input.type = 'text';
    this.input.setAttribute('inputmode', 'numeric');
    this.input.placeholder ||= 'HH:MM';
    this.slots = [];
    for (let t = this.min; t <= this.max; t += this.step) {
      const v = toHHMM(t);
      this.slots.push({ value: v, label: v, disabled: this.booked.has(v), desc: this.booked.has(v) ? '已預約' : '' });
    }
    const label = el.querySelector('.dt-field-label');
    this.popup = new ListboxPopup({ input: this.input, anchor: el.querySelector('.dt-field-control'), host: el, label: label?.textContent.trim(), onPick: (it) => this.pick(it.value) });
    const toggle = el.querySelector('.dt-combobox-toggle');
    if (toggle) {
      toggle.tabIndex = -1;
      toggle.addEventListener('mousedown', (e) => e.preventDefault());
      toggle.addEventListener('click', (e) => { if (this.popup.isOpen) this.popup.close(); else { this.refresh(true); this.popup.open(); this.reveal(); if (e.isTrusted) this.input.focus(); } });
    }
    this.input.addEventListener('input', () => { if (this.quiet) return; this.refresh(); this.popup.open(); });
    this.input.addEventListener('blur', () => this.popup.close());
    this.input.addEventListener('change', () => this.normalize());
    this.input.addEventListener('keydown', (e) => {
      const p = this.popup;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!p.isOpen) { this.refresh(true); p.open(); this.reveal(); }
        p.move(e.key === 'ArrowDown' ? 1 : -1);
      } else if (e.key === 'Enter' && p.isOpen && p.activeItem) { e.preventDefault(); this.pick(p.activeItem.value); }
      else if (e.key === 'Escape' && p.isOpen) { e.preventDefault(); p.close(); }
    });
  }

  get value() { return this.input.value; }
  set value(v) { this.pick(v, { silent: true }); }

  refresh(all = false) {
    const digits = this.input.value.replace(/\D/g, '');
    const items = this.slots
      .filter((s) => all || !digits || s.value.replace(':', '').startsWith(digits) || s.value.replace(':', '').startsWith(`0${digits}`))
      .map((s) => ({ ...s, selected: s.value === this.input.value }));
    this.popup.render(items, { empty: '沒有這個時段' });
  }

  /** scroll the list to the selected slot */
  reveal() { const i = this.popup.items.findIndex((it) => it.selected); if (i >= 0) this.popup.setActive(i); }

  pick(v, { silent = false } = {}) {
    this.quiet = true;
    this.input.value = v;
    this.input.dispatchEvent(new Event('input', { bubbles: false }));
    this.quiet = false;
    this.popup.close();
    getField(this.el)?.clearError();
    if (!silent) this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: v } }));
  }

  normalize() {
    const t = this.input.value.trim();
    if (!t) return;
    const n = toMin(t.length <= 2 ? `${t}:00` : t);
    const field = getField(this.el);
    if (n === null) { field?.setError('時間格式：14:30'); return; }
    if (n < this.min || n > this.max) { field?.setError(`請選 ${toHHMM(this.min)}–${toHHMM(this.max)} 之間`); return; }
    if (this.booked.has(toHHMM(n))) { field?.setError(`${toHHMM(n)} 已被預約`); return; }
    this.pick(toHHMM(n));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-time-picker')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtTimePicker(el));
  }
}

export const get = (el) => instances.get(el);
