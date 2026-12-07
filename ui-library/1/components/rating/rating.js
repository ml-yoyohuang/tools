// dt-rating — writes "4 / 5・很好" into .dt-rating-value from the checked star's label (text after "：").
// Read-only (data-readonly + --_value): builds the outline and fill rows and the role="img" label.
// API: get(el).value     Event: dt-change { value, label }

const instances = new WeakMap();
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>';

export class DtRating {
  constructor(el) {
    this.el = el;
    if (el.hasAttribute('data-readonly')) {
      const v = parseFloat(getComputedStyle(el).getPropertyValue('--_value')) || 0;
      const stars = el.querySelector('.dt-rating-stars') || el.appendChild(Object.assign(document.createElement('span'), { className: 'dt-rating-stars' }));
      stars.innerHTML = STAR.repeat(5) + `<span class="dt-rating-fill">${STAR.repeat(5)}</span>`;
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', `${v} / 5 顆星`);
      return;
    }
    for (const star of el.querySelectorAll('.dt-rating-star')) if (!star.querySelector('svg')) star.insertAdjacentHTML('beforeend', STAR);
    this.output = el.querySelector('.dt-rating-value');
    this.empty = this.output?.textContent.trim() || '尚未評分';
    el.addEventListener('change', () => {
      this.sync();
      this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: this.value, label: this.label } }));
    });
    this.sync();
  }

  get checked() { return this.el.querySelector('.dt-rating-input:checked'); }
  get value() { return this.checked ? Number(this.checked.value) : 0; }
  set value(v) {
    const r = this.el.querySelector(`.dt-rating-input[value="${v}"]`);
    if (r) r.checked = true; else this.el.querySelectorAll('.dt-rating-input').forEach((i) => { i.checked = false; });
    this.sync();
  }
  get label() { return (this.checked?.getAttribute('aria-label') || '').split('：')[1] || ''; }

  sync() {
    if (!this.output) return;
    this.output.textContent = this.value ? `${this.value} / 5${this.label ? `・${this.label}` : ''}` : this.empty;
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-rating')) {
    if (!instances.has(el)) instances.set(el, new DtRating(el));
  }
}

export const get = (el) => instances.get(el);
