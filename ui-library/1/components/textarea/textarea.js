// dt-textarea — minimum lines from the rows attribute; auto-grow fallback where field-sizing is unsupported.
// API: get(el).fit()

const instances = new WeakMap();
const native = typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content');

export class DtTextarea {
  constructor(el) {
    this.el = el;
    el.style.setProperty('--_rows', String(Number(el.getAttribute('rows')) || 3));
    if (!native && !el.hasAttribute('data-resize')) {
      el.addEventListener('input', () => this.fit());
      this.fit();
    }
  }

  fit() {
    if (native) return;
    const el = this.el;
    el.style.blockSize = 'auto';
    el.style.blockSize = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-textarea')) {
    if (!instances.has(el)) instances.set(el, new DtTextarea(el));
  }
}

export const get = (el) => instances.get(el);
