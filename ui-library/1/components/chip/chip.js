// dt-chip — filter chips toggle aria-pressed (an ink-dot slot is inserted); input chips remove themselves.
// Remove: click the × or press Backspace / Delete on it. A cancelable `dt-remove` { value } is dispatched first;
// the chip then fades out and focus moves to the next chip's ×, else the previous one, else data-focus-after.
// API: get(el).pressed · .remove()     Events: dt-change { pressed }, dt-remove { value } (cancelable)
// Also exports makeInputChip(label, value) for components that build chips (dt-tag-input).

const instances = new WeakMap();
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';

function ms(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export function makeInputChip(label, value = label) {
  const chip = document.createElement('span');
  chip.className = 'dt-chip';
  chip.dataset.variant = 'input';
  chip.dataset.value = value;
  const text = document.createElement('span');
  text.className = 'dt-chip-label';
  text.textContent = label;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dt-chip-remove';
  btn.setAttribute('aria-label', `移除「${label}」`);
  btn.innerHTML = X;
  chip.append(text, btn);
  return chip;
}

export class DtChip {
  constructor(el) {
    this.el = el;
    if (el.hasAttribute('aria-pressed') && !el.querySelector('.dt-chip-dot')) {
      const dot = document.createElement('span');
      dot.className = 'dt-chip-dot';
      dot.setAttribute('aria-hidden', 'true');
      el.prepend(dot);
      el.addEventListener('click', () => { if (!el.disabled) this.pressed = !this.pressed; });
    }
    this.removeBtn = el.querySelector('.dt-chip-remove');
    if (this.removeBtn) {
      if (!this.removeBtn.querySelector('svg')) this.removeBtn.innerHTML = X;
      const label = el.querySelector('.dt-chip-label')?.textContent.trim() || '';
      if (!this.removeBtn.hasAttribute('aria-label')) this.removeBtn.setAttribute('aria-label', `移除「${label}」`);
      this.removeBtn.addEventListener('click', () => this.remove());
      this.removeBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); this.remove(); }
      });
    }
  }

  get pressed() { return this.el.getAttribute('aria-pressed') === 'true'; }
  set pressed(on) {
    if (on === this.pressed) return;
    this.el.setAttribute('aria-pressed', String(on));
    this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { pressed: on } }));
  }

  remove() {
    const el = this.el;
    if (el.hasAttribute('data-leaving')) return;
    const value = el.dataset.value ?? el.querySelector('.dt-chip-label')?.textContent.trim();
    if (!el.dispatchEvent(new CustomEvent('dt-remove', { bubbles: true, cancelable: true, detail: { value } }))) return;
    const hadFocus = el.contains(document.activeElement);
    // where focus goes next
    const scope = el.parentElement;
    const chips = [...scope.querySelectorAll(':scope > .dt-chip[data-variant="input"]:not([data-leaving])')];
    const i = chips.indexOf(el);
    const next = chips[i + 1] || chips[i - 1];
    el.setAttribute('data-leaving', '');
    el.inert = true;                                   // out of the tab order while it fades
    if (hadFocus) {
      const target = next?.querySelector('.dt-chip-remove') || document.querySelector(el.closest('[data-focus-after]')?.dataset.focusAfter || '');
      target?.focus({ preventScroll: true });
    }
    setTimeout(() => el.remove(), ms(el, '--dt-move-base', 240));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-chip')) {
    if (!instances.has(el)) instances.set(el, new DtChip(el));
  }
}

export const get = (el) => instances.get(el);
