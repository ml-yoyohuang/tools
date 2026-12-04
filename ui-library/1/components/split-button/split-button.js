// dt-split-button — APG menu button for the secondary half.
// Toggle: Enter / Space / ↓ opens on the first item, ↑ opens on the last. Menu: ↑ ↓ (wrap), Home / End,
// letter keys jump, Enter / Space choose, Esc closes back to the toggle, Tab closes.
// Focus moves into the menu only on a real (trusted) key or pointer gesture, so scripted demos never steal focus.
// API: get(el).open() · .close()     Events: dt-open, dt-close, dt-select { value, label }

const instances = new WeakMap();
let uid = 0;

function px(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtSplitButton {
  constructor(el) {
    this.el = el;
    this.toggle = el.querySelector('.dt-split-toggle');
    this.menu = el.querySelector('.dt-split-menu');
    this.timer = 0;
    this.menu.id ||= `dt-split-menu-${++uid}`;
    this.menu.setAttribute('popover', 'manual');
    this.menu.setAttribute('role', 'menu');
    this.toggle.setAttribute('aria-haspopup', 'menu');
    this.toggle.setAttribute('aria-expanded', 'false');
    this.toggle.setAttribute('aria-controls', this.menu.id);
    for (const item of this.items) { item.setAttribute('role', 'menuitem'); item.tabIndex = -1; }

    this.toggle.addEventListener('click', (e) => (this.isOpen ? this.close({ focus: false }) : this.open({ focus: e.isTrusted ? 0 : null })));
    this.toggle.addEventListener('keydown', (e) => {
      if (!e.isTrusted) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.open({ focus: e.key === 'ArrowDown' ? 0 : this.items.length - 1 });
      }
    });
    this.menu.addEventListener('keydown', (e) => this.onKey(e));
    this.menu.addEventListener('click', (e) => {
      const item = e.target.closest('.dt-split-item');
      if (!item || item.disabled || item.getAttribute('aria-disabled') === 'true') return;
      const hadFocus = this.menu.contains(document.activeElement);
      this.el.dispatchEvent(new CustomEvent('dt-select', {
        bubbles: true, detail: { value: item.dataset.value ?? item.textContent.trim(), label: item.textContent.trim() },
      }));
      this.close({ focus: hadFocus });
    });
    this.onOutside = (e) => { if (!this.el.contains(e.target)) this.close({ focus: false }); };
    this.onReflow = () => this.place();
  }

  get items() { return [...this.menu.querySelectorAll('.dt-split-item')]; }
  get enabledItems() { return this.items.filter((i) => !i.disabled && i.getAttribute('aria-disabled') !== 'true'); }
  get isOpen() { return this.el.hasAttribute('data-open'); }

  place() {
    const gap = px(this.el, '--dt-viewport-gap', 8), off = px(this.el, '--dt-offset-popover', 8);
    const r = this.el.getBoundingClientRect();
    const m = this.menu;
    m.style.setProperty('--_w', `${r.width}px`);
    const below = innerHeight - r.bottom - off - gap, above = r.top - off - gap;
    m.style.setProperty('--_avail', `${Math.max(below, above)}px`);
    const top = below < m.offsetHeight && above > below;
    m.style.setProperty('--_avail', `${top ? above : below}px`);
    const x = Math.min(Math.max(gap, r.right - m.offsetWidth), innerWidth - m.offsetWidth - gap);
    m.style.setProperty('--_x', `${x}px`);
    m.style.setProperty('--_y', `${top ? r.top - off - m.offsetHeight : r.bottom + off}px`);
    m.dataset.placement = top ? 'top' : 'bottom';
  }

  open({ focus = null } = {}) {
    clearTimeout(this.timer);
    if (!this.isOpen) {
      if (!this.menu.matches(':popover-open')) this.menu.showPopover();
      this.el.setAttribute('data-open', '');
      this.toggle.setAttribute('aria-expanded', 'true');
      this.place();
      void this.menu.offsetWidth;
      this.menu.dataset.state = 'open';
      document.addEventListener('pointerdown', this.onOutside, true);
      addEventListener('scroll', this.onReflow, true);
      addEventListener('resize', this.onReflow);
      this.el.dispatchEvent(new CustomEvent('dt-open', { bubbles: true }));
    }
    if (focus !== null) this.enabledItems.at(focus)?.focus({ preventScroll: true });
  }

  close({ focus = true } = {}) {
    if (!this.isOpen) return;
    const hadFocus = this.menu.contains(document.activeElement);
    this.el.removeAttribute('data-open');
    this.toggle.setAttribute('aria-expanded', 'false');
    delete this.menu.dataset.state;
    document.removeEventListener('pointerdown', this.onOutside, true);
    removeEventListener('scroll', this.onReflow, true);
    removeEventListener('resize', this.onReflow);
    if (focus && hadFocus) this.toggle.focus({ preventScroll: true });
    this.timer = setTimeout(() => { if (!this.isOpen && this.menu.matches(':popover-open')) this.menu.hidePopover(); }, px(this.el, '--dt-move-base', 240));
    this.el.dispatchEvent(new CustomEvent('dt-close', { bubbles: true }));
  }

  onKey(e) {
    const list = this.enabledItems;
    const i = list.indexOf(document.activeElement);
    const go = (n) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus({ preventScroll: true }); };
    switch (e.key) {
      case 'ArrowDown': go(i + 1); break;
      case 'ArrowUp': go(i - 1); break;
      case 'Home': go(0); break;
      case 'End': go(list.length - 1); break;
      case 'Escape': e.preventDefault(); this.close({ focus: true }); break;
      case 'Tab': this.close({ focus: false }); break;
      case 'Enter': case ' ': e.preventDefault(); document.activeElement?.click(); break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const k = e.key.toLowerCase();
          const n = list.length;
          for (let s = 1; s <= n; s++) {
            const it = list[(i + s) % n];
            if (it.textContent.trim().toLowerCase().startsWith(k)) { it.focus({ preventScroll: true }); break; }
          }
        }
    }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-split-button')) {
    if (!instances.has(el) && el.querySelector('.dt-split-menu')) instances.set(el, new DtSplitButton(el));
  }
}

export const get = (el) => instances.get(el);
