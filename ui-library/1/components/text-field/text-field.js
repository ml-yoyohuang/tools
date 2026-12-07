// dt-field — counter, clear button, error helper.
// API: get(el).value · .clear() · .setError(message) · .clearError()
// Events: dt-clear, dt-change { value }   (native input/change still fire on the <input>)

const instances = new WeakMap();
const ALERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>';

export class DtField {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.count = el.querySelector('.dt-field-count');
    this.help = el.querySelector('.dt-field-help');
    this.clearBtn = el.querySelector('.dt-field-clear');
    this.helpText = this.help?.innerHTML ?? '';
    this.max = this.input.maxLength > 0 ? this.input.maxLength : Number(el.dataset.max) || 0;

    if (this.help) {
      this.help.id ||= `${this.input.id || 'dt-field'}-help-${Math.random().toString(36).slice(2, 7)}`;
      const ids = new Set((this.input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
      ids.add(this.help.id);
      this.input.setAttribute('aria-describedby', [...ids].join(' '));
    }

    this.input.addEventListener('input', () => {
      this.sync();
      this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: this.input.value } }));
    });
    this.clearBtn?.addEventListener('click', (e) => this.clear({ focus: e.isTrusted }));
    this.el.addEventListener('animationend', () => this.el.removeAttribute('data-shake'));
    this.sync();
  }

  get value() { return this.input.value; }
  set value(v) { this.input.value = v; this.sync(); }

  sync() {
    const len = [...this.input.value].length;
    this.el.toggleAttribute('data-filled', len > 0);
    if (this.clearBtn) this.clearBtn.tabIndex = len > 0 ? 0 : -1;
    if (this.count) {
      this.count.textContent = this.max ? `${len} / ${this.max}` : String(len);
      this.el.toggleAttribute('data-near-limit', this.max > 0 && len >= this.max * 0.9);
    }
  }

  clear({ focus = true } = {}) {
    this.input.value = '';
    this.input.dispatchEvent(new Event('input', { bubbles: true }));
    if (focus) this.input.focus({ preventScroll: true });
    this.el.dispatchEvent(new CustomEvent('dt-clear', { bubbles: true }));
  }

  setError(message) {
    this.input.setAttribute('aria-invalid', 'true');
    if (this.help) this.help.innerHTML = `${ALERT}<span></span>`;
    if (this.help) this.help.lastElementChild.textContent = message;
    this.el.removeAttribute('data-shake');
    void this.el.offsetWidth;          // restart the shake
    this.el.setAttribute('data-shake', '');
  }

  clearError() {
    this.input.removeAttribute('aria-invalid');
    if (this.help) this.help.innerHTML = this.helpText;
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-field')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtField(el));
  }
}

export const get = (el) => instances.get(el);
