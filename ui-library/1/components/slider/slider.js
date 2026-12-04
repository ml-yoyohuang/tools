// dt-slider — keeps the track fill, value text, bubble and aria-valuetext in step with a native range input.
// data-format="currency" → NT$ 12,000 · data-unit="%" → 40% · otherwise the number.
// API: get(el).value     Event: dt-change { value } (native input / change still fire)
// Exports format(input, n) for dt-range.

const instances = new WeakMap();
const nf = new Intl.NumberFormat('zh-TW');

export function format(input, n) {
  const f = input.dataset.format, unit = input.dataset.unit || '';
  if (f === 'currency') return `NT$ ${nf.format(n)}`;
  return `${nf.format(n)}${unit}`;
}

export class DtSlider {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-slider-input');
    this.output = el.querySelector('.dt-slider-value');
    this.bubble = el.querySelector('.dt-slider-bubble');
    if (!this.bubble) {
      this.bubble = document.createElement('span');
      this.bubble.className = 'dt-slider-bubble';
      this.bubble.setAttribute('aria-hidden', 'true');
      this.input.after(this.bubble);
    }
    this.input.addEventListener('input', () => { this.sync(); this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: this.value } })); });
    this.sync();
  }

  get value() { return Number(this.input.value); }
  set value(v) { this.input.value = String(v); this.sync(); }

  sync() {
    const { min, max } = this.input;
    const f = (this.value - Number(min || 0)) / ((Number(max || 100) - Number(min || 0)) || 1);
    this.el.style.setProperty('--_p', `${f * 100}%`);
    this.el.style.setProperty('--_f', String(f));
    const text = format(this.input, this.value);
    this.input.setAttribute('aria-valuetext', text);
    if (this.output) this.output.textContent = text;
    this.bubble.textContent = text;
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-slider')) {
    if (!instances.has(el) && el.querySelector('.dt-slider-input')) instances.set(el, new DtSlider(el));
  }
}

export const get = (el) => instances.get(el);
