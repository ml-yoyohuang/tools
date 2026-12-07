// dt-date-picker — enhances <input type="date"> in a .dt-field into: typed text (2026/12/04（四）) + calendar button
// + calendar popover. The ISO value is submitted by a hidden input that takes the original name.
// Popover: opens on the button (focus goes to the selected day), Esc / outside click closes and returns focus,
// Tab cycles inside it. Typed text is parsed on change; unreadable text shows a field error.
// API: get(el).value (ISO) · .open() · .close()     Events: dt-open, dt-close, dt-change { value }
// Exports PickerPopover (shared with dt-date-range). Depends on: text-field, icon-button, calendar.

import { DtCalendar, fromISO, iso, label, parse } from '../calendar/calendar.js';
import { get as getField } from '../text-field/text-field.js';

const instances = new WeakMap();
let uid = 0;
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg>';
const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), [tabindex="0"]';

function px(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class PickerPopover {
  constructor({ host, anchor, toggle, label: name }) {
    this.host = host;
    this.anchor = anchor;
    this.toggle = toggle;
    this.el = document.createElement('div');
    this.el.className = 'dt-picker';
    this.el.id = `dt-picker-${++uid}`;
    this.el.setAttribute('popover', 'manual');
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-label', name);
    host.append(this.el);
    toggle.setAttribute('aria-haspopup', 'dialog');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', this.el.id);
    this.timer = 0;
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); this.close({ focus: true }); return; }
      if (e.key !== 'Tab') return;
      const f = [...this.el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    this.onOutside = (e) => { if (!this.el.contains(e.target) && !this.toggle.contains(e.target)) this.close({ focus: false }); };
    this.onReflow = () => this.place();
  }

  get isOpen() { return this.toggle.getAttribute('aria-expanded') === 'true'; }

  place() {
    if (matchMedia('(max-width: 30rem)').matches) { delete this.el.dataset.placement; return; }
    const gap = px(this.anchor, '--dt-viewport-gap', 8), off = px(this.anchor, '--dt-offset-popover', 8);
    const r = this.anchor.getBoundingClientRect();
    const p = this.el, h = p.offsetHeight, w = p.offsetWidth;
    const below = innerHeight - r.bottom - off - gap, above = r.top - off - gap;
    const top = below < h && above > below;
    p.style.setProperty('--_x', `${Math.min(Math.max(gap, r.left), innerWidth - w - gap)}px`);
    p.style.setProperty('--_y', `${top ? Math.max(gap, r.top - off - h) : Math.min(r.bottom + off, innerHeight - h - gap)}px`);
    p.dataset.placement = top ? 'top' : 'bottom';
  }

  open({ onOpen } = {}) {
    clearTimeout(this.timer);
    if (!this.isOpen) {
      if (!this.el.matches(':popover-open')) this.el.showPopover();
      this.toggle.setAttribute('aria-expanded', 'true');
      this.place();
      void this.el.offsetWidth;
      this.el.dataset.state = 'open';
      document.addEventListener('pointerdown', this.onOutside, true);
      addEventListener('scroll', this.onReflow, true);
      addEventListener('resize', this.onReflow);
      this.host.dispatchEvent(new CustomEvent('dt-open', { bubbles: true }));
    }
    onOpen?.();
  }

  close({ focus = true } = {}) {
    if (!this.isOpen) return;
    const hadFocus = this.el.contains(document.activeElement);
    this.toggle.setAttribute('aria-expanded', 'false');
    delete this.el.dataset.state;
    document.removeEventListener('pointerdown', this.onOutside, true);
    removeEventListener('scroll', this.onReflow, true);
    removeEventListener('resize', this.onReflow);
    if (focus && hadFocus) this.toggle.focus({ preventScroll: true });
    this.timer = setTimeout(() => { if (!this.isOpen && this.el.matches(':popover-open')) this.el.hidePopover(); }, px(this.anchor, '--dt-move-base', 240));
    this.host.dispatchEvent(new CustomEvent('dt-close', { bubbles: true }));
  }
}

/** turn a date <input> into a text input + hidden ISO input; returns the hidden one */
export function enhanceInput(input) {
  const hidden = document.createElement('input');
  hidden.type = 'hidden';
  if (input.name) { hidden.name = input.name; input.removeAttribute('name'); }
  hidden.value = input.value;
  const d = fromISO(input.value);
  input.type = 'text';
  input.setAttribute('inputmode', 'numeric');
  input.setAttribute('autocomplete', 'off');
  input.placeholder ||= 'YYYY/MM/DD';
  input.value = d ? label(d) : '';
  input.after(hidden);
  return hidden;
}

export class DtDatePicker {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.control = el.querySelector('.dt-field-control');
    const min = this.input.min, max = this.input.max;
    this.hidden = enhanceInput(this.input);
    this.toggle = el.querySelector('.dt-picker-toggle') || this.control.appendChild(Object.assign(document.createElement('button'), { type: 'button', className: 'dt-picker-toggle' }));
    if (!this.toggle.querySelector('svg')) this.toggle.innerHTML = ICON;
    const name = el.querySelector('.dt-field-label')?.textContent.trim() || '日期';
    this.toggle.setAttribute('aria-label', `選擇${name}`);
    this.popover = new PickerPopover({ host: el, anchor: this.control, toggle: this.toggle, label: `選擇${name}` });
    const cal = document.createElement('div');
    cal.className = 'dt-calendar';
    if (this.hidden.value) cal.dataset.value = this.hidden.value;
    if (min) cal.dataset.min = min;
    if (max) cal.dataset.max = max;
    if (el.dataset.disabled) cal.dataset.disabled = el.dataset.disabled;
    this.popover.el.append(cal);
    this.calendar = new DtCalendar(cal);
    this.popover.el.insertAdjacentHTML('beforeend', '<div class="dt-picker-foot"><button class="dt-button" data-variant="ghost" data-size="sm" type="button" data-act="today">今天</button><button class="dt-button" data-variant="outline" data-size="sm" type="button" data-act="close">關閉</button></div>');
    this.popover.el.querySelector('.dt-picker-foot').addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'today') this.calendar.pick(this.calendar.today);
      if (a === 'close') this.popover.close({ focus: true });
    });

    this.toggle.addEventListener('click', (e) => (this.popover.isOpen ? this.popover.close({ focus: false }) : this.open({ focus: e.isTrusted })));
    cal.addEventListener('dt-change', (e) => {
      e.stopPropagation();
      this.set(fromISO(e.detail.value));
      this.popover.close({ focus: true });
    });
    this.input.addEventListener('change', () => {
      const t = this.input.value.trim();
      if (!t) { this.set(null); return; }
      const d = parse(t);
      const field = getField(el);
      if (!d || this.calendar.isDisabled(d)) { field?.setError(d ? '這一天無法選擇' : '日期格式：2026/12/04'); return; }
      field?.clearError();
      this.calendar.setValue(d);
      this.set(d);
    });
    this.input.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); this.open({ focus: true }); } });
  }

  get value() { return this.hidden.value; }
  set value(v) { const d = fromISO(v); this.calendar.setValue(d); this.set(d, { silent: true }); }

  open({ focus = true } = {}) {
    this.popover.open({ onOpen: () => { if (focus) this.calendar.focusDay(); } });
  }

  set(d, { silent = false } = {}) {
    this.hidden.value = d ? iso(d) : '';
    this.input.value = d ? label(d) : '';
    getField(this.el)?.sync?.();
    if (!silent) this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: this.hidden.value } }));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-date-picker')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtDatePicker(el));
  }
}

export const get = (el) => instances.get(el);
