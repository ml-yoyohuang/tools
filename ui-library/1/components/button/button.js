// dt-button — progressive enhancement for loading → success.
// API: get(el).load() · .succeed({ hold }) · .reset()   Event: dt-statechange { state }

const instances = new WeakMap();
const SVG = 'http://www.w3.org/2000/svg';

function msToken(el, name, fallback) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
}

export class DtButton {
  constructor(el) {
    this.el = el;
    this.timer = 0;
    this.labels = { loading: el.dataset.loadingLabel || '處理中', success: el.dataset.successLabel || '完成' };

    const label = document.createElement('span');
    label.className = 'dt-button-label';
    label.append(...el.childNodes);
    el.append(label);

    const status = document.createElement('span');
    status.className = 'dt-button-status';
    status.innerHTML = '<span class="dt-button-fill"></span><span class="dt-button-dots"><i></i><i></i><i></i></span>';
    const check = document.createElementNS(SVG, 'svg');
    check.setAttribute('viewBox', '0 0 24 24');
    check.setAttribute('class', 'dt-button-check');
    check.innerHTML = '<path d="M5 12.5l4.5 4.5L19 7"/>';
    status.append(check);
    status.setAttribute('aria-hidden', 'true');
    el.append(status);

    this.sr = document.createElement('span');
    this.sr.className = 'dt-button-sr';
    this.sr.setAttribute('role', 'status');
    el.append(this.sr);

    // Swallow clicks while busy, before any page handler runs.
    el.addEventListener('click', (e) => {
      if (this.state !== 'idle') { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }

  get state() { return this.el.dataset.state || 'idle'; }

  set(state) {
    clearTimeout(this.timer);
    if (state === 'idle') delete this.el.dataset.state;
    else this.el.dataset.state = state;
    this.el.toggleAttribute('aria-busy', state === 'loading');
    this.sr.textContent = state === 'idle' ? '' : this.labels[state];
    this.el.dispatchEvent(new CustomEvent('dt-statechange', { bubbles: true, detail: { state } }));
  }

  load() { this.set('loading'); }

  succeed({ hold } = {}) {
    this.set('success');
    const ms = hold ?? msToken(this.el, '--dt-hold-success', 1600);
    if (Number.isFinite(ms)) this.timer = setTimeout(() => this.reset(), ms);
  }

  reset() { this.set('idle'); }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-button:not(.dt-copy-button)')) {   // copy buttons manage their own content
    if (!instances.has(el)) instances.set(el, new DtButton(el));
  }
}

export const get = (el) => instances.get(el);
