// dt-range — keeps the two thumbs apart (data-min-gap, in steps, default 1), the fill, the value text and
// each input's aria-valuetext in step. The thumb last moved stays on top so the pair never gets stuck.
// API: get(el).low · .high     Event: dt-change { low, high }
// Depends on: slider (styles + format)

import { format } from '../slider/slider.js';

const instances = new WeakMap();

export class DtRange {
  constructor(el) {
    this.el = el;
    [this.lo, this.hi] = el.querySelectorAll('.dt-range-input');
    this.output = el.querySelector('.dt-slider-value');
    const step = Number(this.lo.step) || 1;
    this.gap = (Number(el.dataset.minGap) || 1) * step;
    for (const input of [this.lo, this.hi]) {
      input.addEventListener('input', () => {
        if (input === this.lo && Number(this.lo.value) > Number(this.hi.value) - this.gap) this.lo.value = String(Number(this.hi.value) - this.gap);
        if (input === this.hi && Number(this.hi.value) < Number(this.lo.value) + this.gap) this.hi.value = String(Number(this.lo.value) + this.gap);
        this.lo.toggleAttribute('data-top', input === this.lo);
        this.hi.toggleAttribute('data-top', input === this.hi);
        this.sync();
        this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { low: this.low, high: this.high } }));
      });
    }
    this.sync();
  }

  get low() { return Number(this.lo.value); }
  get high() { return Number(this.hi.value); }
  set low(v) { this.lo.value = String(Math.min(v, this.high - this.gap)); this.sync(); }
  set high(v) { this.hi.value = String(Math.max(v, this.low + this.gap)); this.sync(); }

  sync() {
    const min = Number(this.lo.min || 0), max = Number(this.lo.max || 100), span = (max - min) || 1;
    this.el.style.setProperty('--_lo', String((this.low - min) / span));
    this.el.style.setProperty('--_hi', String((this.high - min) / span));
    const a = format(this.lo, this.low), b = format(this.hi, this.high);
    this.lo.setAttribute('aria-valuetext', a);
    this.hi.setAttribute('aria-valuetext', b);
    if (this.output) this.output.textContent = `${a} – ${b.replace(/^NT\$ /, '')}`;
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-range')) {
    if (!instances.has(el) && el.querySelectorAll('.dt-range-input').length === 2) instances.set(el, new DtRange(el));
  }
}

export const get = (el) => instances.get(el);
