// dt-fab — show / hide (pop) and, for data-extended, collapse to icon-only.
// The width change of collapse is animated FLIP-style on the ::before fill with transform only.
// Opt-in scroll behaviour on data-scroll-target="<selector>", else the nearest [data-scroll-root], else the window:
//   data-hide-on-scroll     → hides while scrolling down, returns on scroll up
//   data-collapse-on-scroll → extended FAB collapses while scrolling down, expands on scroll up
// API: get(el).hidden · .collapsed     Event: dt-change { hidden, collapsed }

const instances = new WeakMap();

function ms(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtFab {
  constructor(el) {
    this.el = el;
    const hide = el.hasAttribute('data-hide-on-scroll');
    const collapse = el.hasAttribute('data-collapse-on-scroll') && el.hasAttribute('data-extended');
    if (hide || collapse) {
      const root = (el.dataset.scrollTarget && document.querySelector(el.dataset.scrollTarget)) || el.closest('[data-scroll-root]');
      const target = root || window;
      const pos = () => (root ? root.scrollTop : scrollY);
      let last = pos();
      target.addEventListener('scroll', () => {
        const y = pos();
        if (y <= 0) { last = 0; if (hide) this.hidden = false; if (collapse) this.collapsed = false; return; }   // back at the top: always full
        if (Math.abs(y - last) < 8) return;
        const down = y > last;
        last = y;
        if (hide) this.hidden = down && y > 0;
        if (collapse) this.collapsed = down && y > 0;
      }, { passive: true });
    }
  }

  get hidden() { return this.el.hasAttribute('data-hidden'); }
  set hidden(on) {
    if (on === this.hidden) return;
    this.el.toggleAttribute('data-hidden', on);
    this.emit();
  }

  get collapsed() { return this.el.hasAttribute('data-collapsed'); }
  set collapsed(on) {
    if (on === this.collapsed) return;
    const icon = this.el.querySelector('svg');
    const a = this.el.getBoundingClientRect(), ia = icon?.getBoundingClientRect();
    this.el.toggleAttribute('data-collapsed', on);
    const b = this.el.getBoundingClientRect(), ib = icon?.getBoundingClientRect();
    if (a.width && b.width && this.el.animate) {
      // shrink / grow from whichever edge stayed put (an end-anchored FAB keeps its right edge)
      const origin = Math.abs(a.right - b.right) < Math.abs(a.left - b.left) ? 'right center' : 'left center';
      const timing = { duration: ms(this.el, '--dt-move-slow', 320), easing: getComputedStyle(this.el).getPropertyValue('--dt-ease-bouncy').trim() || 'ease-out' };
      this.el.animate(
        [{ transform: `scaleX(${a.width / b.width})`, transformOrigin: origin }, { transform: 'scaleX(1)', transformOrigin: origin }],
        { ...timing, pseudoElement: '::before' },
      );
      if (icon && ia && ib) icon.animate([{ transform: `translateX(${ia.left - ib.left}px)` }, { transform: 'none' }], timing);
    }
    this.emit();
  }

  emit() {
    this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { hidden: this.hidden, collapsed: this.collapsed } }));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-fab')) {
    if (!instances.has(el)) instances.set(el, new DtFab(el));
  }
}

export const get = (el) => instances.get(el);
