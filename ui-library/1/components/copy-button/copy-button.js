// dt-copy-button — copies data-copy-text, or the value / text of the element named by data-copy-target.
// Before writing, a cancelable `dt-copy` { text, trusted } is dispatched: a host that calls preventDefault()
// handles the copy itself (e.g. a native bridge, or a demo that must not touch the real clipboard);
// the button then shows the copied state without writing.
// API: get(el).copy()     Events: dt-copy (cancelable), dt-copied { text }, dt-copy-error

const instances = new WeakMap();
const SVG = {
  idle: '<svg class="dt-copy-idle" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h11v11H8z"/><path d="M5 16V5h11"/></svg>',
  done: '<svg class="dt-copy-done" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  error: '<svg class="dt-copy-error" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>',
};

function ms(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtCopyButton {
  constructor(el) {
    this.el = el;
    this.timer = 0;
    this.words = { done: el.dataset.copiedLabel || '已複製', error: el.dataset.errorLabel || '無法複製' };
    const iconOnly = el.classList.contains('dt-icon-button');
    const existing = el.querySelector('svg');
    const label = [...el.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && n.tagName !== 'svg')).map((n) => n.textContent).join('').trim();
    existing?.remove();
    el.textContent = '';
    el.insertAdjacentHTML('beforeend', `<span class="dt-copy-icons">${SVG.idle}${SVG.done}${SVG.error}</span>`);
    if (!iconOnly && label) {
      const labels = document.createElement('span');
      labels.className = 'dt-copy-labels';
      for (const [cls, text] of [['idle', label], ['done', this.words.done], ['error', this.words.error]]) {
        const s = document.createElement('span');
        s.className = `dt-copy-label-${cls}`;
        s.textContent = text;
        if (cls !== 'idle') s.setAttribute('aria-hidden', 'true');
        labels.append(s);
      }
      el.append(labels);
    }
    this.sr = document.createElement('span');
    this.sr.className = 'dt-copy-sr';
    this.sr.setAttribute('role', 'status');
    el.append(this.sr);
    el.addEventListener('click', (e) => this.copy(e.isTrusted));
  }

  get text() {
    if (this.el.dataset.copyText != null) return this.el.dataset.copyText;
    const t = this.el.dataset.copyTarget && document.querySelector(this.el.dataset.copyTarget);
    return t ? ('value' in t && t.value !== undefined ? t.value : t.textContent) : '';
  }

  async copy(trusted = false) {
    const text = this.text;
    const ev = new CustomEvent('dt-copy', { bubbles: true, cancelable: true, detail: { text, trusted } });
    const write = this.el.dispatchEvent(ev);
    try {
      if (write) {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          const ta = Object.assign(document.createElement('textarea'), { value: text });
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;opacity:0';
          document.body.append(ta);
          ta.select();
          const ok = document.execCommand('copy');
          ta.remove();
          if (!ok) throw new Error('copy failed');
        }
      }
      this.show('copied');
      this.el.dispatchEvent(new CustomEvent('dt-copied', { bubbles: true, detail: { text } }));
    } catch {
      this.show('error');
      this.el.dispatchEvent(new CustomEvent('dt-copy-error', { bubbles: true }));
    }
  }

  show(state) {
    clearTimeout(this.timer);
    this.el.dataset.copyState = state;
    this.sr.textContent = state === 'copied' ? this.words.done : this.words.error;
    this.timer = setTimeout(() => { delete this.el.dataset.copyState; this.sr.textContent = ''; }, ms(this.el, '--dt-hold-success', 1600));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-copy-button')) {
    if (!instances.has(el)) instances.set(el, new DtCopyButton(el));
  }
}

export const get = (el) => instances.get(el);
