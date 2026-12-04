// dt-date-range — two date inputs (start / end) in one .dt-field, one calendar in range mode, quick presets.
// First click sets the start, second sets the end (earlier dates swap); hovering previews the band.
// Each ISO value goes to a hidden input that takes its input's name.
// API: get(el).start · .end · .set(start, end)     Event: dt-change { start, end }
// Depends on: text-field, icon-button, chip (presets), calendar, date-picker (PickerPopover + styles)

import { DtCalendar, fromISO, iso, short, parse, addDays } from '../calendar/calendar.js';
import { PickerPopover, enhanceInput } from '../date-picker/date-picker.js';
import { get as getField } from '../text-field/text-field.js';

const instances = new WeakMap();
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg>';

export class DtDateRange {
  constructor(el) {
    this.el = el;
    [this.startInput, this.endInput] = el.querySelectorAll('.dt-field-input');
    this.control = el.querySelector('.dt-field-control');
    this.startHidden = enhanceInput(this.startInput);
    this.endHidden = enhanceInput(this.endInput);
    for (const i of [this.startInput, this.endInput]) i.placeholder = i === this.startInput ? '開始' : '結束';
    this.startInput.value = this.startHidden.value ? short(fromISO(this.startHidden.value)) : '';
    this.endInput.value = this.endHidden.value ? short(fromISO(this.endHidden.value)) : '';

    this.toggle = el.querySelector('.dt-picker-toggle') || this.control.appendChild(Object.assign(document.createElement('button'), { type: 'button', className: 'dt-picker-toggle' }));
    if (!this.toggle.querySelector('svg')) this.toggle.innerHTML = ICON;
    const name = el.querySelector('.dt-field-label')?.textContent.trim() || '日期區間';
    this.toggle.setAttribute('aria-label', `選擇${name}`);
    this.popover = new PickerPopover({ host: el, anchor: this.control, toggle: this.toggle, label: `選擇${name}` });

    const presets = document.createElement('div');
    presets.className = 'dt-picker-presets';
    presets.setAttribute('role', 'group');
    presets.setAttribute('aria-label', '快速選擇');
    presets.innerHTML = [['today', '今天'], ['7', '最近 7 天'], ['30', '最近 30 天'], ['month', '本月'], ['last', '上個月']]
      .map(([k, t]) => `<button class="dt-chip" data-size="sm" type="button" data-preset="${k}">${t}</button>`).join('');
    const cal = document.createElement('div');
    cal.className = 'dt-calendar';
    cal.dataset.mode = 'range';
    if (this.startHidden.value) cal.dataset.start = this.startHidden.value;
    if (this.endHidden.value) cal.dataset.end = this.endHidden.value;
    if (el.dataset.min) cal.dataset.min = el.dataset.min;
    if (el.dataset.max) cal.dataset.max = el.dataset.max;
    this.popover.el.append(presets, cal);
    this.calendar = new DtCalendar(cal);
    this.popover.el.insertAdjacentHTML('beforeend', '<div class="dt-picker-foot"><span class="dt-picker-summary" aria-live="polite"></span><button class="dt-button" data-size="sm" type="button" data-act="done">完成</button></div>');
    this.summary = this.popover.el.querySelector('.dt-picker-summary');
    this.popover.el.querySelector('[data-act="done"]').addEventListener('click', () => this.popover.close({ focus: true }));

    presets.addEventListener('click', (e) => {
      const k = e.target.closest('[data-preset]')?.dataset.preset;
      if (!k) return;
      const t = this.calendar.today;
      const ranges = {
        today: [t, t], 7: [addDays(t, -6), t], 30: [addDays(t, -29), t],
        month: [new Date(t.getFullYear(), t.getMonth(), 1), new Date(t.getFullYear(), t.getMonth() + 1, 0)],
        last: [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)],
      };
      this.set(...ranges[k]);
    });
    cal.addEventListener('dt-change', (e) => {
      e.stopPropagation();
      this.write(fromISO(e.detail.start), fromISO(e.detail.end));
    });
    this.toggle.addEventListener('click', (e) => (this.popover.isOpen ? this.popover.close({ focus: false }) : this.open({ focus: e.isTrusted })));
    for (const input of [this.startInput, this.endInput]) {
      input.addEventListener('change', () => {
        const s = parse(this.startInput.value), en = parse(this.endInput.value);
        const bad = (this.startInput.value && !s) || (this.endInput.value && !en);
        const field = getField(el);
        if (bad) { field?.setError('日期格式：2026/12/04'); return; }
        if (s && en && en < s) { field?.setError('結束日期要在開始日期之後'); return; }
        field?.clearError();
        this.set(s, en);
      });
    }
    this.sync();
  }

  get start() { return this.startHidden.value; }
  get end() { return this.endHidden.value; }

  open({ focus = true } = {}) { this.popover.open({ onOpen: () => { if (focus) this.calendar.focusDay(); } }); }

  set(start, end) {
    this.calendar.setRange(start, end);
    this.write(start, end);
  }

  write(start, end, { silent = false } = {}) {
    this.startHidden.value = start ? iso(start) : '';
    this.endHidden.value = end ? iso(end) : '';
    this.startInput.value = start ? short(start) : '';
    this.endInput.value = end ? short(end) : '';
    this.sync();
    if (!silent) this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { start: this.start, end: this.end } }));
  }

  sync() {
    const s = fromISO(this.start), e = fromISO(this.end);
    const days = s && e ? Math.round((e - s) / 86400000) + 1 : 0;
    this.summary.textContent = s && e ? `${short(s)} – ${short(e)}・共 ${days} 天` : (s ? '再選結束日期' : '先選開始日期');
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-date-range')) {
    if (!instances.has(el) && el.querySelectorAll('.dt-field-input').length === 2) instances.set(el, new DtDateRange(el));
  }
}

export const get = (el) => instances.get(el);
