// dt-color — keeps swatches, the custom colour and the hex field in step. Arrow keys between swatches are native.
// API: get(el).value ("#2B4BFF")     Event: dt-change { value, name }

const instances = new WeakMap();
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const PLUS = '<svg class="dt-color-plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
const norm = (v) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((v || '').trim()); if (!m) return null; let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join(''); return `#${h.toUpperCase()}`; };

export class DtColor {
  constructor(el) {
    this.el = el;
    for (const sw of el.querySelectorAll('.dt-color-swatch:not([data-custom]) .dt-color-chip')) if (!sw.querySelector('svg')) sw.innerHTML = CHECK;
    this.custom = el.querySelector('.dt-color-swatch[data-custom]');
    this.native = el.querySelector('.dt-color-native');
    if (this.custom) this.custom.querySelector('.dt-color-chip').innerHTML = PLUS + CHECK;
    this.hex = el.querySelector('.dt-color-hex .dt-field-input');
    this.preview = el.querySelector('.dt-color-preview');

    el.addEventListener('change', (e) => {
      if (e.target.matches('.dt-color-input')) this.apply(e.target.value, { from: 'swatch' });
      if (e.target === this.native) this.apply(this.native.value, { from: 'custom' });
    });
    this.native?.addEventListener('input', () => this.apply(this.native.value, { from: 'custom', quiet: true }));
    this.hex?.addEventListener('change', () => {
      const v = norm(this.hex.value);
      const field = this.hex.closest('.dt-field');
      if (!v) { field?.querySelector('.dt-field-help') && this.setHexError(true); return; }
      this.setHexError(false);
      this.apply(v, { from: 'hex' });
    });
    const checked = el.querySelector('.dt-color-input:checked');
    this.apply(checked ? checked.value : (this.hex?.value || ''), { quiet: true });
  }

  setHexError(on) {
    const help = this.hex.closest('.dt-field')?.querySelector('.dt-field-help');
    if (on) { this.hex.setAttribute('aria-invalid', 'true'); if (help) { help.dataset.text ??= help.textContent; help.textContent = '色碼格式：2B4BFF 或 #2B4BFF'; } }
    else { this.hex.removeAttribute('aria-invalid'); if (help?.dataset.text) help.textContent = help.dataset.text; }
  }

  get value() { return this._v || ''; }
  set value(v) { this.apply(v, { quiet: true }); }

  apply(raw, { from = '', quiet = false } = {}) {
    const v = norm(raw);
    if (!v) return;
    this._v = v;
    const match = [...this.el.querySelectorAll('.dt-color-input')].find((r) => norm(r.value) === v);
    if (match) { match.checked = true; this.custom?.removeAttribute('data-selected'); }
    else {
      for (const r of this.el.querySelectorAll('.dt-color-input')) r.checked = false;
      if (this.custom) {
        this.custom.style.setProperty('--_swatch', v);
        this.custom.setAttribute('data-set', '');
        this.custom.setAttribute('data-selected', '');
        if (this.native) this.native.value = v.toLowerCase();
      }
    }
    if (this.hex && from !== 'hex') this.hex.value = v.slice(1);
    this.preview?.style.setProperty('--_swatch', v);
    if (!quiet) {
      const name = match?.getAttribute('aria-label') || '自訂顏色';
      this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: v, name } }));
    }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-color')) {
    if (!instances.has(el)) instances.set(el, new DtColor(el));
  }
}

export const get = (el) => instances.get(el);
