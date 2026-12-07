// dt-toolbar — APG toolbar: a single Tab stop; ← → (↑ ↓ when aria-orientation="vertical") move focus,
// Home / End jump to the ends (wrapping). The last focused control is remembered.
// Also keeps the faded-edge hints (data-overflow="start end") in step with horizontal scrolling.
// API: get(el).focusItem(index)

const instances = new WeakMap();
const ITEMS = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export class DtToolbar {
  constructor(el) {
    this.el = el;
    el.setAttribute('role', 'toolbar');
    for (const d of el.querySelectorAll('.dt-toolbar-divider')) {
      d.setAttribute('role', 'separator');
      d.setAttribute('aria-orientation', this.vertical ? 'horizontal' : 'vertical');
    }
    this.active = 0;
    this.sync();
    el.addEventListener('keydown', (e) => this.onKey(e));
    el.addEventListener('focusin', (e) => {
      const i = this.items.indexOf(e.target);
      if (i >= 0) { this.active = i; this.sync(); this.reveal(e.target); }
    });
    el.addEventListener('scroll', () => this.overflow(), { passive: true });
    new ResizeObserver(() => this.overflow()).observe(el);
  }

  get vertical() { return this.el.getAttribute('aria-orientation') === 'vertical'; }
  get items() { return [...this.el.querySelectorAll('.dt-icon-button, .dt-toggle-button, .dt-button, .dt-copy-button, a.dt-link')].filter((n) => n.matches(ITEMS) || n.tabIndex === -1).filter((n) => !n.disabled); }

  sync() {
    const items = this.items;
    this.active = Math.min(this.active, items.length - 1);
    items.forEach((n, i) => { n.tabIndex = i === this.active ? 0 : -1; });
  }

  focusItem(i) {
    const items = this.items;
    this.active = (i + items.length) % items.length;
    this.sync();
    items[this.active].focus({ preventScroll: true });
  }

  reveal(n) {
    const t = this.el;
    if (n.offsetLeft < t.scrollLeft) t.scrollTo({ left: n.offsetLeft - 8, behavior: 'smooth' });
    else if (n.offsetLeft + n.offsetWidth > t.scrollLeft + t.clientWidth) t.scrollTo({ left: n.offsetLeft + n.offsetWidth - t.clientWidth + 8, behavior: 'smooth' });
  }

  overflow() {
    const t = this.el;
    const rtl = getComputedStyle(t).direction === 'rtl';
    const max = t.scrollWidth - t.clientWidth;
    const pos = Math.abs(t.scrollLeft);
    const start = pos > 1, end = pos < max - 1;
    const flags = [rtl ? (end && 'start') : (start && 'start'), rtl ? (start && 'end') : (end && 'end')].filter(Boolean);
    if (flags.length) t.dataset.overflow = flags.join(' '); else delete t.dataset.overflow;
  }

  onKey(e) {
    const items = this.items;
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    const rtl = getComputedStyle(this.el).direction === 'rtl';
    const next = this.vertical ? 'ArrowDown' : (rtl ? 'ArrowLeft' : 'ArrowRight');
    const prev = this.vertical ? 'ArrowUp' : (rtl ? 'ArrowRight' : 'ArrowLeft');
    let to = null;
    if (e.key === next) to = i + 1;
    else if (e.key === prev) to = i - 1;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = items.length - 1;
    if (to === null) return;
    e.preventDefault();
    this.focusItem(to);
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-toolbar')) {
    if (!instances.has(el)) instances.set(el, new DtToolbar(el));
  }
}

export const get = (el) => instances.get(el);
