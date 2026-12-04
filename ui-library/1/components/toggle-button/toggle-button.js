// dt-toggle-button — click flips aria-pressed; inside [role="radiogroup"] it behaves as one of an exclusive set
// (role="radio" + aria-checked, one always on). Text toggles get an ink-dot slot inserted before the label.
// API: get(el).pressed     Event: dt-change { pressed }

const instances = new WeakMap();

export class DtToggleButton {
  constructor(el) {
    this.el = el;
    this.group = el.closest('[role="radiogroup"]');
    if (this.group) {
      el.setAttribute('role', 'radio');
      if (!el.hasAttribute('aria-checked')) el.setAttribute('aria-checked', 'false');
      el.removeAttribute('aria-pressed');
    } else if (!el.hasAttribute('aria-pressed')) {
      el.setAttribute('aria-pressed', 'false');
    }
    if (!el.hasAttribute('data-icon-only') && !el.querySelector('.dt-toggle-dot')) {
      const dot = document.createElement('span');
      dot.className = 'dt-toggle-dot';
      dot.setAttribute('aria-hidden', 'true');
      el.prepend(dot);
    }
    el.addEventListener('click', () => {
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      this.pressed = this.group ? true : !this.pressed;
    });
  }

  get attr() { return this.group ? 'aria-checked' : 'aria-pressed'; }
  get pressed() { return this.el.getAttribute(this.attr) === 'true'; }
  set pressed(on) {
    if (on === this.pressed) return;
    if (this.group && on) {
      for (const other of this.group.querySelectorAll('.dt-toggle-button[aria-checked="true"]')) {
        if (other !== this.el) instances.get(other)?.setQuiet(false) ?? other.setAttribute('aria-checked', 'false');
      }
    }
    this.el.setAttribute(this.attr, String(on));
    this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { pressed: on } }));
  }

  setQuiet(on) { this.el.setAttribute(this.attr, String(on)); return true; }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-toggle-button')) {
    if (!instances.has(el)) instances.set(el, new DtToggleButton(el));
  }
}

export const get = (el) => instances.get(el);
