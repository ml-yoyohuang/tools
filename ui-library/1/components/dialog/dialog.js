// dt-dialog — animated open/close on a native <dialog>, interruptible in both directions.
// Triggers: [data-dt-open="<dialog id>"]; inside the dialog: [data-dt-close="<returnValue>"].
// Modal by default (showModal: native focus trap, Esc, inert page).
// data-contained: shown inside its positioned parent only; focus is trapped and siblings are inert.
// API: get(el).open({ focus = true }) · .close(returnValue) · .isOpen
// Events: dt-open, dt-close { returnValue }

const instances = new WeakMap();
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function msToken(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtDialog {
  constructor(el) {
    this.el = el;
    this.contained = el.hasAttribute('data-contained');
    this.timer = 0;
    this.inerted = [];

    el.addEventListener('cancel', (e) => { e.preventDefault(); this.close('cancel'); });
    el.addEventListener('click', (e) => {
      const c = e.target.closest('[data-dt-close]');
      if (c && el.contains(c)) { this.close(c.dataset.dtClose || 'close'); return; }
      if (e.target === el && el.dataset.dismiss !== 'false') this.close('dismiss');
    });
    el.addEventListener('keydown', (e) => {
      if (!this.contained) return;
      if (e.key === 'Escape') { e.preventDefault(); this.close('cancel'); return; }
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  get isOpen() { return this.el.dataset.state === 'open'; }

  open({ focus = true } = {}) {
    const { el } = this;
    if (this.isOpen) return;
    clearTimeout(this.timer);
    if (!el.open) {
      this.opener = document.activeElement;
      if (this.contained) {
        el.setAttribute('open', '');                // no automatic focus move
        this.inerted = [...el.parentElement.children].filter((n) => n !== el && !n.inert);
        for (const n of this.inerted) n.inert = true;
      } else {
        el.showModal();
      }
      void el.offsetWidth;                          // commit the closed styles, then transition
    }
    el.dataset.state = 'open';
    if (focus) {
      const target = el.querySelector('[autofocus]') || el.querySelector('.dt-dialog-actions ' + FOCUSABLE) || el.querySelector(FOCUSABLE);
      target?.focus({ preventScroll: true });
    } else if (!this.contained && el.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    el.dispatchEvent(new CustomEvent('dt-open', { bubbles: true }));
  }

  close(returnValue = 'close') {
    const { el } = this;
    if (!el.open || el.dataset.state === 'closing') return;
    el.dataset.state = 'closing';
    this.returnValue = returnValue;
    const done = () => {
      if (el.dataset.state !== 'closing') return;   // re-opened meanwhile
      delete el.dataset.state;
      const hadFocus = el.contains(document.activeElement);
      if (this.contained) el.removeAttribute('open'); else el.close(returnValue);
      for (const n of this.inerted) n.inert = false;
      this.inerted = [];
      if (hadFocus && this.opener?.isConnected) this.opener.focus({ preventScroll: true });
      el.dispatchEvent(new CustomEvent('dt-close', { bubbles: true, detail: { returnValue } }));
    };
    this.timer = setTimeout(done, msToken(el, '--dt-move-base', 240) + 20);
  }
}

let delegated = false;

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('dialog.dt-dialog')) {
    if (!instances.has(el)) instances.set(el, new DtDialog(el));
  }
  if (!delegated) {
    delegated = true;
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-dt-open]');
      const d = t && document.getElementById(t.dataset.dtOpen);
      // Only a real user gesture moves focus into the dialog; scripted clicks leave focus alone.
      if (d && instances.has(d)) instances.get(d).open({ focus: e.isTrusted });
    });
  }
}

export const get = (el) => instances.get(el);
