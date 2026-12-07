// dt-otp — keeps the drawn cells in step with the real input; digits only; caret always at the end.
// When all cells are filled a `dt-complete` { code } fires; the host answers with .success() or .error(msg).
// API: get(el).value · .clear() · .error(message) · .success(message)     Events: dt-change { value }, dt-complete { code }

const instances = new WeakMap();
const ALERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

export class DtOtp {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-otp-input');
    this.length = Number(el.dataset.length || this.input.maxLength) || 6;
    this.input.maxLength = this.length;
    el.querySelector('.dt-otp-control')?.style.setProperty('--_n', String(this.length));
    this.input.setAttribute('inputmode', 'numeric');
    this.input.setAttribute('autocomplete', 'one-time-code');
    this.help = el.querySelector('.dt-otp-help');
    if (this.help) {
      this.help.id ||= `${this.input.id}-help`;
      this.input.setAttribute('aria-describedby', this.help.id);
      this.helpHTML = this.help.innerHTML;
    }
    this.cells = document.createElement('div');
    this.cells.className = 'dt-otp-cells';
    this.cells.setAttribute('aria-hidden', 'true');
    this.cells.innerHTML = '<span class="dt-otp-cell"></span>'.repeat(this.length);
    this.input.after(this.cells);

    const end = () => { const n = this.input.value.length; this.input.setSelectionRange(n, n); };
    this.input.addEventListener('input', () => {
      const clean = this.input.value.replace(/\D/g, '').slice(0, this.length);
      if (clean !== this.input.value) this.input.value = clean;
      if (this.el.dataset.state) this.reset();
      this.sync(true);
      this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: clean } }));
      if (clean.length === this.length) this.el.dispatchEvent(new CustomEvent('dt-complete', { bubbles: true, detail: { code: clean } }));
    });
    this.input.addEventListener('focus', () => { this.el.setAttribute('data-focus', ''); requestAnimationFrame(end); });
    this.input.addEventListener('blur', () => this.el.removeAttribute('data-focus'));
    this.input.addEventListener('click', end);
    this.input.addEventListener('keyup', end);
    this.el.addEventListener('animationend', (e) => { if (e.target.closest('.dt-otp-cell')) e.target.closest('.dt-otp-cell').removeAttribute('data-pop'); });
    this.sync(false);
  }

  get value() { return this.input.value; }
  set value(v) { this.input.value = String(v).replace(/\D/g, '').slice(0, this.length); this.sync(false); }

  sync(animate) {
    const v = this.input.value;
    [...this.cells.children].forEach((cell, i) => {
      const ch = v[i] || '';
      const had = cell.textContent;
      if (had !== ch) {
        cell.innerHTML = ch ? `<span>${ch}</span>` : '';
        if (ch && animate) cell.setAttribute('data-pop', '');
      }
      cell.toggleAttribute('data-active', i === Math.min(v.length, this.length - 1));
    });
  }

  clear() { this.input.value = ''; this.reset(); this.sync(false); }

  reset() {
    delete this.el.dataset.state;
    this.input.removeAttribute('aria-invalid');
    if (this.help) this.help.innerHTML = this.helpHTML;
  }

  error(message) {
    this.el.dataset.state = '';
    void this.el.offsetWidth;
    this.el.dataset.state = 'error';
    this.input.setAttribute('aria-invalid', 'true');
    if (this.help && message) { this.help.innerHTML = `${ALERT}<span></span>`; this.help.lastElementChild.textContent = message; }
  }

  success(message) {
    this.el.dataset.state = 'success';
    this.input.removeAttribute('aria-invalid');
    if (this.help && message) { this.help.innerHTML = `${CHECK}<span></span>`; this.help.lastElementChild.textContent = message; }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-otp')) {
    if (!instances.has(el) && el.querySelector('.dt-otp-input')) instances.set(el, new DtOtp(el));
  }
}

export const get = (el) => instances.get(el);
