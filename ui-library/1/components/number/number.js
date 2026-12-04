// dt-number — − / + buttons for a native number input. Holding a button repeats.
// The value is clamped to min / max on change; buttons turn aria-disabled at the limits.
// API: get(el).value · .step(n)     Event: dt-change { value }

const instances = new WeakMap();
const MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';

export class DtNumber {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.buttons = [...el.querySelectorAll('.dt-number-step')];
    for (const b of this.buttons) {
      const dir = Number(b.dataset.step) < 0 ? -1 : 1;
      if (!b.querySelector('svg')) b.innerHTML = dir < 0 ? MINUS : PLUS;
      b.tabIndex = -1;                                     // keyboard uses ↑ ↓ on the input
      b.setAttribute('aria-label', b.getAttribute('aria-label') || (dir < 0 ? '減少' : '增加'));
      b.setAttribute('aria-controls', this.input.id || '');
      let hold = 0, rep = 0;
      const stop = () => { clearTimeout(hold); clearInterval(rep); b.removeAttribute('data-held'); };
      b.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || b.getAttribute('aria-disabled') === 'true') return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        b.setAttribute('data-held', '');
        this.step(dir);
        hold = setTimeout(() => { rep = setInterval(() => this.step(dir), 70); }, 420);   // hold: repeat after a short pause
      });
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, stop);
      b.addEventListener('click', (e) => { if (e.detail === 0) this.step(dir); });   // keyboard / scripted clicks (pointer handled above)
    }
    this.input.addEventListener('change', () => { this.clamp(); this.sync(); this.emit(); });
    this.input.addEventListener('input', () => this.sync());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') queueMicrotask(() => this.nudge(e.key === 'ArrowUp' ? 1 : -1));
    });
    this.input.addEventListener('animationend', () => this.input.removeAttribute('data-nudge'));
    this.sync();
  }

  get min() { return this.input.min === '' ? -Infinity : Number(this.input.min); }
  get max() { return this.input.max === '' ? Infinity : Number(this.input.max); }
  get value() { return Number(this.input.value); }
  set value(v) { this.input.value = String(v); this.clamp(); this.sync(); }

  clamp() {
    if (this.input.value === '') return;
    const v = Math.min(this.max, Math.max(this.min, Number(this.input.value)));
    if (String(v) !== this.input.value) this.input.value = String(v);
  }

  step(dir) {
    if (this.input.disabled || this.input.readOnly) return;
    const before = this.input.value;
    if (before === '') this.input.value = String(Number.isFinite(this.min) ? this.min : 0);
    else if (dir > 0) this.input.stepUp(); else this.input.stepDown();
    if (this.input.value === before) return;
    this.nudge(dir);
    this.sync();
    this.input.dispatchEvent(new Event('input', { bubbles: true }));
    this.emit();
  }

  nudge(dir) {
    this.input.removeAttribute('data-nudge');
    void this.input.offsetWidth;
    this.input.dataset.nudge = dir > 0 ? 'up' : 'down';
  }

  sync() {
    const v = this.value;
    for (const b of this.buttons) {
      const atLimit = Number(b.dataset.step) < 0 ? v <= this.min : v >= this.max;
      if (atLimit) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
    }
  }

  emit() { this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: this.value } })); }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-number')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtNumber(el));
  }
}

export const get = (el) => instances.get(el);
