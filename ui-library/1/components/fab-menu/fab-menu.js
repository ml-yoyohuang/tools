// dt-fab-menu — the FAB is a menu button for .dt-fab-menu-list (role="menu").
// Enter / Space / ↑ on the FAB opens on the item nearest the FAB; ↑ ↓ move (wrap), Home / End, Esc closes back
// to the FAB, Tab closes. Pointer outside closes. Focus moves into the list only on a trusted gesture.
// API: get(el).open() · .close() · .isOpen     Events: dt-open, dt-close, dt-select { value, label }

const instances = new WeakMap();
let uid = 0;

export class DtFabMenu {
  constructor(el) {
    this.el = el;
    this.fab = el.querySelector(':scope > .dt-fab');
    this.list = el.querySelector('.dt-fab-menu-list');
    this.list.id ||= `dt-fab-menu-${++uid}`;
    this.list.setAttribute('role', 'menu');
    this.fab.setAttribute('aria-haspopup', 'menu');
    this.fab.setAttribute('aria-expanded', 'false');
    this.fab.setAttribute('aria-controls', this.list.id);
    // stagger: the item nearest the FAB (last in the list) rises first
    const items = this.items;
    items.forEach((item, i) => {
      item.setAttribute('role', 'menuitem');
      item.tabIndex = -1;
      item.style.setProperty('--_i', String(items.length - 1 - i));
    });

    this.fab.addEventListener('click', (e) => (this.isOpen ? this.close() : this.open({ focus: e.isTrusted })));
    this.fab.addEventListener('keydown', (e) => {
      if (e.isTrusted && e.key === 'ArrowUp') { e.preventDefault(); this.open({ focus: true }); }
    });
    this.list.addEventListener('keydown', (e) => this.onKey(e));
    this.list.addEventListener('click', (e) => {
      const item = e.target.closest('.dt-fab-menu-item');
      if (!item || item.disabled) return;
      this.el.dispatchEvent(new CustomEvent('dt-select', {
        bubbles: true, detail: { value: item.dataset.value ?? item.textContent.trim(), label: item.textContent.trim() },
      }));
      this.close();
    });
    this.onOutside = (e) => { if (!this.el.contains(e.target)) this.close(); };
  }

  get items() { return [...this.list.querySelectorAll('.dt-fab-menu-item')].filter((i) => !i.disabled); }
  get isOpen() { return this.el.hasAttribute('data-open'); }

  open({ focus = false } = {}) {
    if (this.isOpen) return;
    this.el.setAttribute('data-open', '');
    this.fab.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', this.onOutside, true);
    if (focus) this.items.at(-1)?.focus({ preventScroll: true });
    this.el.dispatchEvent(new CustomEvent('dt-open', { bubbles: true }));
  }

  close({ returnFocus = true } = {}) {
    if (!this.isOpen) return;
    const hadFocus = returnFocus && this.list.contains(document.activeElement);
    this.el.removeAttribute('data-open');
    this.fab.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', this.onOutside, true);
    if (hadFocus) this.fab.focus({ preventScroll: true });
    this.el.dispatchEvent(new CustomEvent('dt-close', { bubbles: true }));
  }

  onKey(e) {
    const list = this.items;
    const i = list.indexOf(document.activeElement);
    const go = (n) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus({ preventScroll: true }); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(list.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); this.close(); }
    else if (e.key === 'Tab') this.close({ returnFocus: false });   // let Tab move on naturally
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-fab-menu')) {
    if (!instances.has(el) && el.querySelector('.dt-fab-menu-list')) instances.set(el, new DtFabMenu(el));
  }
}

export const get = (el) => instances.get(el);
