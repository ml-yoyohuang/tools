// dt-calendar — month grid following the APG date-picker grid pattern.
// Keys on a day: ← → ± 1 day · ↑ ↓ ± 1 week · Home / End start / end of week · PageUp / PageDown ± 1 month
// (with Shift ± 1 year) · Enter / Space select. One day is in the Tab order (roving tabindex).
// Attributes: data-value="2026-12-04" · data-mode="range" + data-start / data-end · data-min / data-max ·
//             data-week-start="0|1" · data-disabled="2026-12-25 2026-12-26"
// API: get(el).value · .range · .show(date) · .focusDay(date)     Events: dt-change { value } | { start, end }

const instances = new WeakMap();
let uid = 0;
const ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const WEEK_LONG = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d, n) => { const t = new Date(d.getFullYear(), d.getMonth() + n, 1); const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), last)); };
export const sameDay = (a, b) => a && b && iso(a) === iso(b);
/** 2026/12/04（四） */
export const label = (d) => `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}（${WEEK[d.getDay()]}）`;
export const short = (d) => `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
/** accepts 2026/12/4 · 2026-12-04 · 2026.12.4 · 12/4 (this year) */
export function parse(text) {
  const t = (text || '').trim().replace(/（.*）$/, '');
  let m = /^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/.exec(t);
  if (!m) { const n = /^(\d{1,2})[/.-](\d{1,2})$/.exec(t); if (n) m = [0, new Date().getFullYear(), n[1], n[2]]; }
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}

export class DtCalendar {
  constructor(el) {
    this.el = el;
    this.range = el.dataset.mode === 'range';
    this.weekStart = Number(el.dataset.weekStart || 0);
    this.min = fromISO(el.dataset.min);
    this.max = fromISO(el.dataset.max);
    this.blocked = new Set((el.dataset.disabled || '').split(/\s+/).filter(Boolean));
    this.value = fromISO(el.dataset.value);
    this.start = fromISO(el.dataset.start);
    this.end = fromISO(el.dataset.end);
    const today = new Date();
    this.today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    this.active = this.value || this.start || this.today;
    this.view = new Date(this.active.getFullYear(), this.active.getMonth(), 1);
    const id = `dt-cal-${++uid}`;
    el.innerHTML = `
      <div class="dt-calendar-head">
        <p class="dt-calendar-title" id="${id}-title" aria-live="polite"></p>
        <div class="dt-calendar-nav">
          <button class="dt-icon-button" data-size="sm" type="button" data-nav="-1" aria-label="上個月">${ICON_PREV}</button>
          <button class="dt-icon-button" data-size="sm" type="button" data-nav="1" aria-label="下個月">${ICON_NEXT}</button>
        </div>
      </div>
      <table class="dt-calendar-grid" role="grid" aria-labelledby="${id}-title">
        <thead><tr>${Array.from({ length: 7 }, (_, i) => { const w = (i + this.weekStart) % 7; return `<th scope="col" abbr="${WEEK_LONG[w]}">${WEEK[w]}</th>`; }).join('')}</tr></thead>
        <tbody></tbody>
      </table>`;
    this.title = el.querySelector('.dt-calendar-title');
    this.body = el.querySelector('tbody');
    el.querySelector('.dt-calendar-nav').addEventListener('click', (e) => {
      const b = e.target.closest('[data-nav]');
      if (b) this.show(addMonths(this.view, Number(b.dataset.nav)), { dir: Number(b.dataset.nav) });
    });
    this.body.addEventListener('click', (e) => {
      const b = e.target.closest('.dt-calendar-day');
      if (b && b.getAttribute('aria-disabled') !== 'true') this.pick(fromISO(b.dataset.date));
    });
    this.body.addEventListener('keydown', (e) => this.onKey(e));
    this.body.addEventListener('pointerover', (e) => {
      if (!this.range || !this.start || this.end) return;
      const b = e.target.closest('.dt-calendar-day');
      if (b) this.preview(fromISO(b.dataset.date));
    });
    this.body.addEventListener('pointerleave', () => this.preview(null));
    this.render();
  }

  isDisabled(d) { return (this.min && d < this.min) || (this.max && d > this.max) || this.blocked.has(iso(d)); }

  render(dir = 0) {
    const y = this.view.getFullYear(), m = this.view.getMonth();
    this.title.textContent = `${y} 年 ${m + 1} 月`;
    const first = new Date(y, m, 1);
    const lead = (first.getDay() - this.weekStart + 7) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    if (this.active.getMonth() !== m || this.active.getFullYear() !== y) this.active = new Date(y, m, Math.min(this.active.getDate(), days));
    let html = '<tr>';
    for (let i = 0; i < lead; i++) html += '<td role="gridcell"></td>';
    for (let d = 1; d <= days; d++) {
      const date = new Date(y, m, d);
      const col = (lead + d - 1) % 7;
      if (col === 0 && d !== 1) html += '</tr><tr>';
      const off = this.isDisabled(date);
      html += `<td role="gridcell"${this.cellAttrs(date)}><button class="dt-calendar-day" type="button" data-date="${iso(date)}" tabindex="${sameDay(date, this.active) ? 0 : -1}" aria-label="${label(date)}"${sameDay(date, this.today) ? ' aria-current="date"' : ''}${off ? ' aria-disabled="true"' : ''}>${d}</button></td>`;
    }
    const tail = (7 - ((lead + days) % 7)) % 7;
    for (let i = 0; i < tail; i++) html += '<td role="gridcell"></td>';
    this.body.innerHTML = `${html}</tr>`;
    if (dir) {
      this.body.removeAttribute('data-enter');
      void this.body.offsetWidth;
      this.body.dataset.enter = dir > 0 ? 'forward' : 'back';
      this.body.addEventListener('animationend', () => this.body.removeAttribute('data-enter'), { once: true });
    }
  }

  cellAttrs(d) {
    if (!this.range) return ` aria-selected="${sameDay(d, this.value)}"`;
    const s = this.start, e = this.end;
    const isS = sameDay(d, s), isE = sameDay(d, e);
    let a = ` aria-selected="${isS || isE}"`;
    if (s && e && !sameDay(s, e)) {
      if (isS) a += ' data-range-start';
      if (isE) a += ' data-range-end';
      if (d > s && d < e) a += ' data-in-range';
    }
    return a;
  }

  preview(hover) {
    for (const td of this.body.querySelectorAll('td[data-preview]')) td.removeAttribute('data-preview');
    if (!hover) return;
    const [a, b] = hover < this.start ? [hover, this.start] : [this.start, hover];
    for (const btn of this.body.querySelectorAll('.dt-calendar-day')) {
      const d = fromISO(btn.dataset.date);
      if (d > a && d < b) btn.parentElement.setAttribute('data-preview', '');
    }
  }

  show(date, { dir = 0, focus = false } = {}) {
    const prev = this.view;
    this.active = date;
    this.view = new Date(date.getFullYear(), date.getMonth(), 1);
    const moved = prev.getFullYear() !== this.view.getFullYear() || prev.getMonth() !== this.view.getMonth();
    if (moved) this.render(dir || (this.view > prev ? 1 : -1));
    else for (const b of this.body.querySelectorAll('.dt-calendar-day')) b.tabIndex = b.dataset.date === iso(date) ? 0 : -1;
    if (focus) this.focusDay(date);
  }

  focusDay(date = this.active) {
    this.body.querySelector(`[data-date="${iso(date)}"]`)?.focus({ preventScroll: true });
  }

  pick(d, { silent = false } = {}) {
    if (!d || this.isDisabled(d)) return;
    this.hadFocus = this.el.contains(document.activeElement);   // checked before render() replaces the buttons
    this.active = d;
    if (!this.range) {
      this.value = d;
      this.render();
      this.focusIfInside(d);
      if (!silent) this.emit({ value: iso(d) });
      return;
    }
    if (!this.start || this.end) { this.start = d; this.end = null; }
    else if (d < this.start) { this.end = this.start; this.start = d; }
    else this.end = d;
    this.render();
    this.focusIfInside(d);
    if (!silent) this.emit({ start: this.start && iso(this.start), end: this.end && iso(this.end) });
  }

  setRange(start, end) { this.start = start; this.end = end; if (start) this.view = new Date(start.getFullYear(), start.getMonth(), 1); this.active = start || this.active; this.render(); }
  setValue(d) { this.value = d; if (d) { this.active = d; this.view = new Date(d.getFullYear(), d.getMonth(), 1); } this.render(); }

  focusIfInside(d) { if (this.hadFocus || this.el.contains(document.activeElement)) this.focusDay(d); this.hadFocus = false; }
  emit(detail) { this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail })); }

  onKey(e) {
    const b = e.target.closest('.dt-calendar-day');
    if (!b) return;
    const d = fromISO(b.dataset.date);
    const rtl = getComputedStyle(this.el).direction === 'rtl';
    const col = (d.getDay() - this.weekStart + 7) % 7;
    const map = {
      ArrowRight: () => addDays(d, rtl ? -1 : 1), ArrowLeft: () => addDays(d, rtl ? 1 : -1),
      ArrowDown: () => addDays(d, 7), ArrowUp: () => addDays(d, -7),
      Home: () => addDays(d, -col), End: () => addDays(d, 6 - col),
      PageUp: () => addMonths(d, e.shiftKey ? -12 : -1), PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
    };
    if (map[e.key]) { e.preventDefault(); this.show(map[e.key](), { focus: true }); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.pick(d); }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-calendar')) {
    if (!instances.has(el)) instances.set(el, new DtCalendar(el));
  }
}

export const get = (el) => instances.get(el);
