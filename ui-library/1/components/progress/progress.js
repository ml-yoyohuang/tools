// dt-progress — keeps aria-valuenow, the visual value and the % text in sync.
// Markup: <div class="dt-progress" data-value="40"> … <div class="dt-progress-track" role="progressbar"> … </div></div>
// Omit data-value (or set .indeterminate = true) for indeterminate.
// API: get(el).value · .indeterminate · .error(message) · .pause() · .resume()
// Events: dt-change { value }, dt-complete

const instances = new WeakMap();
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const ALERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>';

export class DtProgress {
  constructor(el) {
    this.el = el;
    this.track = el.querySelector('.dt-progress-track');
    this.valueText = el.querySelector('.dt-progress-value');
    this.help = el.querySelector('.dt-progress-help');
    this.helpHTML = this.help?.innerHTML ?? '';
    this.track.setAttribute('role', 'progressbar');
    this.track.setAttribute('aria-valuemin', '0');
    this.track.setAttribute('aria-valuemax', '100');
    const label = el.querySelector('.dt-progress-label');
    if (label && !this.track.hasAttribute('aria-labelledby')) {
      label.id ||= `dt-progress-${Math.random().toString(36).slice(2, 8)}`;
      this.track.setAttribute('aria-labelledby', label.id);
    }
    if (!this.track.querySelector('.dt-progress-clip')) {
      this.track.innerHTML = '<span class="dt-progress-clip"><span class="dt-progress-fill"></span></span><span class="dt-progress-rail"></span>';
    }
    if (el.hasAttribute('data-value')) this.value = Number(el.dataset.value);
    else this.indeterminate = true;
  }

  get value() { return this._v ?? 0; }
  set value(v) {
    const n = Math.round(Math.min(100, Math.max(0, Number(v) || 0)));
    const prev = this._v;
    this._v = n;
    this.el.removeAttribute('data-indeterminate');
    this.el.dataset.value = String(n);
    this.el.style.setProperty('--_v', String(n / 100));
    this.track.setAttribute('aria-valuenow', String(n));
    if (this.el.dataset.state === 'error') return;
    if (n === 100) {
      this.el.dataset.state = 'complete';
      if (this.valueText) this.valueText.innerHTML = `${CHECK}<span>${this.el.dataset.completeLabel || '完成'}</span>`;
      if (prev !== 100) this.el.dispatchEvent(new CustomEvent('dt-complete', { bubbles: true }));
    } else {
      if (this.el.dataset.state === 'complete') delete this.el.dataset.state;
      if (this.valueText) this.valueText.textContent = `${n}%`;
    }
    if (prev !== n) this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { value: n } }));
  }

  get indeterminate() { return this.el.hasAttribute('data-indeterminate'); }
  set indeterminate(on) {
    if (!on) { this.value = this.value; return; }
    this.el.setAttribute('data-indeterminate', '');
    this.el.removeAttribute('data-value');
    this.track.removeAttribute('aria-valuenow');
    if (this.valueText) this.valueText.textContent = '';
  }

  error(message) {
    this.el.dataset.state = 'error';
    if (this.valueText) this.valueText.innerHTML = `${ALERT}<span>${this.el.dataset.errorLabel || '失敗'}</span>`;
    if (this.help && message) { this.help.innerHTML = `${ALERT}<span></span>`; this.help.lastElementChild.textContent = message; }
  }

  pause() { this.el.dataset.state = 'paused'; if (this.valueText) this.valueText.textContent = `已暫停 ${this.value}%`; }

  resume() { delete this.el.dataset.state; if (this.help) this.help.innerHTML = this.helpHTML; this.value = this.value; }

  reset() { delete this.el.dataset.state; if (this.help) this.help.innerHTML = this.helpHTML; this.value = 0; }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-progress')) {
    if (!instances.has(el) && el.querySelector('.dt-progress-track')) instances.set(el, new DtProgress(el));
  }
}

export const get = (el) => instances.get(el);
