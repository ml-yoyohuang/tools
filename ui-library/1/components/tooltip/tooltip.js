// dt-tooltip — <div class="dt-tooltip" role="tooltip" id="x" popover="manual">…</div>
// Trigger: any element with aria-describedby="x" (or data-dt-tooltip="x").
// Mouse: hover (delay token; instant while another tooltip was just shown). Keyboard: focus-visible. Touch: long-press.
// API: get(tooltipEl).show(trigger?) · .hide()     Events: dt-open, dt-close

const instances = new WeakMap();
let lastHidden = 0;
let current = null;

function token(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtTooltip {
  constructor(el) {
    this.el = el;
    this.showTimer = 0;
    this.hideTimer = 0;
    this.closeTimer = 0;
    this.triggers = [...document.querySelectorAll(`[aria-describedby~="${el.id}"], [data-dt-tooltip="${el.id}"]`)];
    for (const t of this.triggers) this.bind(t);
    el.addEventListener('pointerenter', () => clearTimeout(this.hideTimer));
    el.addEventListener('pointerleave', () => this.scheduleHide());
  }

  bind(t) {
    t.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(this.hideTimer);
      const warm = performance.now() - lastHidden < 300;
      this.showTimer = setTimeout(() => this.show(t), warm ? 0 : token(this.el, '--dt-delay-tooltip', 400));
    });
    t.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.scheduleHide(); });
    t.addEventListener('focus', () => { if (t.matches(':focus-visible')) this.show(t); });
    t.addEventListener('blur', () => this.hide());
    // touch: long-press shows, and the click that follows the press is swallowed
    let press = 0, shownByPress = false, sx = 0, sy = 0;
    t.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      sx = e.clientX; sy = e.clientY; shownByPress = false;
      press = setTimeout(() => { shownByPress = true; this.show(t); }, token(this.el, '--dt-delay-longpress', 500));
    });
    t.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(press);
    });
    const end = (e) => {
      if (e.pointerType !== 'touch') return;
      clearTimeout(press);
      if (shownByPress) this.hideTimer = setTimeout(() => this.hide(), 1500);
    };
    t.addEventListener('pointerup', end);
    t.addEventListener('pointercancel', end);
    t.addEventListener('contextmenu', (e) => { if (shownByPress) e.preventDefault(); });
    t.addEventListener('click', (e) => {
      if (shownByPress) { e.preventDefault(); e.stopImmediatePropagation(); shownByPress = false; }
    }, true);
  }

  scheduleHide() {
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.hide(), token(this.el, '--dt-delay-tooltip-hide', 120));
  }

  place(t) {
    const gap = token(this.el, '--dt-viewport-gap', 8);
    const off = token(this.el, '--dt-offset-popover', 8);
    const r = t.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = this.el;
    const below = r.top - off - h < gap;
    const cx = r.left + r.width / 2;
    const x = Math.min(Math.max(gap, cx - w / 2), innerWidth - w - gap);
    this.el.style.setProperty('--_x', `${x}px`);
    this.el.style.setProperty('--_y', `${below ? r.bottom + off : r.top - off - h}px`);
    this.el.style.setProperty('--_ox', `${cx - x}px`);
    this.el.dataset.placement = below ? 'bottom' : 'top';
  }

  show(t = this.triggers[0]) {
    if (!t) return;
    clearTimeout(this.hideTimer);
    clearTimeout(this.closeTimer);
    if (current && current !== this) current.hide(true);
    current = this;
    if (!this.el.matches(':popover-open')) this.el.showPopover();
    this.place(t);
    void this.el.offsetWidth;
    if (this.el.dataset.state !== 'open') {
      this.el.dataset.state = 'open';
      this.el.dispatchEvent(new CustomEvent('dt-open', { bubbles: true }));
    }
    if (!this.onKey) {
      this.onKey = (e) => { if (e.key === 'Escape') this.hide(); };
      this.onAway = (e) => { if (!this.triggers.some((x) => x.contains(e.target)) && !this.el.contains(e.target)) this.hide(); };
      document.addEventListener('keydown', this.onKey);
      document.addEventListener('pointerdown', this.onAway, true);
      addEventListener('scroll', this.onAway, true);
    }
  }

  hide(immediate = false) {
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
    if (this.el.dataset.state !== 'open') return;
    delete this.el.dataset.state;
    lastHidden = performance.now();
    if (current === this) current = null;
    document.removeEventListener('keydown', this.onKey);
    document.removeEventListener('pointerdown', this.onAway, true);
    removeEventListener('scroll', this.onAway, true);
    this.onKey = null;
    const finish = () => { if (this.el.dataset.state !== 'open' && this.el.matches(':popover-open')) this.el.hidePopover(); };
    if (immediate) finish();
    else this.closeTimer = setTimeout(finish, token(this.el, '--dt-move-fast', 160));
    this.el.dispatchEvent(new CustomEvent('dt-close', { bubbles: true }));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-tooltip[id]')) {
    if (!instances.has(el)) instances.set(el, new DtTooltip(el));
  }
}

export const get = (el) => instances.get(el);
