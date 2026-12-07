// dt-select — enhances a native <select> into an APG select-only combobox.
// The native <select> stays in the DOM (hidden) and keeps the form value; 'change' fires on it.
// API: get(el).open() · .close() · .value · .select(index)    Events: dt-open, dt-close, dt-change { value, label }

const instances = new WeakMap();
let uid = 0;

function msToken(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtSelect {
  constructor(root) {
    this.root = root;
    this.native = root.querySelector('.dt-select-native');
    this.control = root.querySelector('.dt-select-control');
    this.label = root.querySelector('.dt-select-label');
    this.activeIndex = -1;
    this.typed = '';
    this.typeTimer = 0;
    this.closeTimer = 0;
    const id = `dt-select-${++uid}`;

    this.trigger = document.createElement('button');
    this.trigger.type = 'button';
    this.trigger.className = 'dt-select-trigger';
    this.trigger.id = `${id}-trigger`;
    this.trigger.setAttribute('role', 'combobox');
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.setAttribute('aria-controls', `${id}-listbox`);
    this.valueEl = document.createElement('span');
    this.valueEl.className = 'dt-select-value';
    this.trigger.append(this.valueEl);
    if (this.label) {
      this.label.id ||= `${id}-label`;
      this.label.htmlFor = this.trigger.id;
      this.trigger.setAttribute('aria-labelledby', this.label.id);
    }
    const help = root.querySelector('.dt-select-help');
    if (help) { help.id ||= `${id}-help`; this.trigger.setAttribute('aria-describedby', help.id); }

    this.popover = document.createElement('div');
    this.popover.className = 'dt-select-popover';
    this.popover.setAttribute('popover', 'manual');
    this.listbox = document.createElement('ul');
    this.listbox.className = 'dt-select-listbox';
    this.listbox.id = `${id}-listbox`;
    this.listbox.setAttribute('role', 'listbox');
    this.listbox.tabIndex = -1;
    if (this.label) this.listbox.setAttribute('aria-labelledby', this.label.id);
    this.popover.append(this.listbox);

    this.control.prepend(this.trigger);
    root.append(this.popover);
    root.dataset.enhanced = '';
    this.build();

    this.trigger.addEventListener('click', () => (this.isOpen ? this.close() : this.open()));
    this.trigger.addEventListener('keydown', (e) => this.onKey(e));
    this.trigger.addEventListener('blur', () => { if (this.isOpen && !this.popover.matches(':hover')) this.close(); });
    this.popover.addEventListener('mousedown', (e) => e.preventDefault());   // keep focus on the trigger
    this.listbox.addEventListener('pointermove', (e) => {
      const o = e.target.closest('.dt-select-option');
      if (o && o.getAttribute('aria-disabled') !== 'true') this.setActive(this.options.indexOf(o), false);
    });
    this.listbox.addEventListener('click', (e) => {
      const o = e.target.closest('.dt-select-option');
      if (!o || o.getAttribute('aria-disabled') === 'true') return;
      this.select(this.options.indexOf(o));
      this.close();
    });
    this.onOutside = (e) => {
      if (!this.root.contains(e.target) && !this.popover.contains(e.target)) this.close();
    };
    this.onReflow = () => {
      const r = this.control.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) this.close(); else this.place();
    };
    this.native.addEventListener('change', () => this.sync());          // value set by script
    this.native.form?.addEventListener('reset', () => setTimeout(() => this.sync()));
    new MutationObserver(() => this.sync()).observe(this.native, { attributes: true, attributeFilter: ['disabled', 'aria-invalid'] });
  }

  build() {
    this.listbox.textContent = '';
    this.options = [];
    let n = 0;
    for (const node of this.native.children) {
      const opts = node.tagName === 'OPTGROUP' ? [...node.children] : [node];
      if (node.tagName === 'OPTGROUP') {
        const g = document.createElement('li');
        g.className = 'dt-select-group';
        g.setAttribute('role', 'presentation');
        g.textContent = node.label;
        this.listbox.append(g);
      }
      for (const opt of opts) {
        const li = document.createElement('li');
        li.className = 'dt-select-option';
        li.id = `${this.listbox.id}-${n++}`;
        li.setAttribute('role', 'option');
        li.append(document.createTextNode(opt.textContent));
        if (opt.dataset.desc) {
          const d = document.createElement('span');
          d.className = 'dt-select-option-desc';
          d.textContent = opt.dataset.desc;
          li.append(d);
        }
        if (opt.disabled || opt.hidden) li.setAttribute('aria-disabled', 'true');
        if (opt.hidden) li.hidden = true;
        li._opt = opt;
        this.listbox.append(li);
        this.options.push(li);
      }
    }
    this.sync();
  }

  sync() {
    const i = this.native.selectedIndex;
    this.options.forEach((o, k) => o.setAttribute('aria-selected', String(k === i)));
    const opt = this.native.options[i];
    this.valueEl.textContent = opt ? opt.textContent : '';
    this.trigger.toggleAttribute('data-placeholder', !opt || opt.value === '');
    this.trigger.disabled = this.native.disabled;
    const inv = this.native.getAttribute('aria-invalid');
    if (inv) this.trigger.setAttribute('aria-invalid', inv); else this.trigger.removeAttribute('aria-invalid');
  }

  get isOpen() { return this.root.hasAttribute('data-open'); }
  get value() { return this.native.value; }
  set value(v) { this.native.value = v; this.sync(); }

  enabled(i) { return i >= 0 && i < this.options.length && this.options[i].getAttribute('aria-disabled') !== 'true'; }
  step(from, dir) {
    for (let i = from + dir; i >= 0 && i < this.options.length; i += dir) if (this.enabled(i)) return i;
    return from;
  }

  setActive(i, scroll = true) {
    if (!this.enabled(i)) return;
    this.options[this.activeIndex]?.removeAttribute('data-active');
    this.activeIndex = i;
    const o = this.options[i];
    o.setAttribute('data-active', '');
    this.trigger.setAttribute('aria-activedescendant', o.id);
    if (scroll) {
      const top = o.offsetTop, bottom = top + o.offsetHeight;
      if (top < this.popover.scrollTop) this.popover.scrollTop = top;
      else if (bottom > this.popover.scrollTop + this.popover.clientHeight) this.popover.scrollTop = bottom - this.popover.clientHeight;
    }
  }

  select(i) {
    if (!this.enabled(i)) return;
    const changed = this.native.selectedIndex !== i;
    this.native.selectedIndex = i;
    this.sync();
    if (!changed) return;
    this.native.dispatchEvent(new Event('input', { bubbles: true }));
    this.native.dispatchEvent(new Event('change', { bubbles: true }));
    this.root.dispatchEvent(new CustomEvent('dt-change', {
      bubbles: true, detail: { value: this.native.value, label: this.valueEl.textContent },
    }));
  }

  place() {
    const gap = msToken(this.root, '--dt-viewport-gap', 8);
    const off = msToken(this.root, '--dt-offset-popover', 8);
    const r = this.control.getBoundingClientRect();
    const below = innerHeight - r.bottom - off - gap;
    const above = r.top - off - gap;
    const p = this.popover;
    p.style.setProperty('--_w', `${r.width}px`);
    p.style.setProperty('--_avail', `${Math.max(below, above)}px`);
    const natural = p.offsetHeight;
    const top = below < natural && above > below;
    p.style.setProperty('--_avail', `${top ? above : below}px`);
    const h = p.offsetHeight, w = p.offsetWidth;
    const x = Math.min(Math.max(gap, r.left), innerWidth - w - gap);
    p.style.setProperty('--_x', `${x}px`);
    p.style.setProperty('--_y', `${top ? r.top - off - h : r.bottom + off}px`);
    p.dataset.placement = top ? 'top' : 'bottom';
  }

  open() {
    if (this.isOpen || this.trigger.disabled) return;
    clearTimeout(this.closeTimer);
    if (!this.popover.matches(':popover-open')) this.popover.showPopover();
    this.root.setAttribute('data-open', '');
    this.trigger.setAttribute('aria-expanded', 'true');
    this.place();
    this.setActive(this.enabled(this.native.selectedIndex) ? this.native.selectedIndex : this.step(-1, 1));
    requestAnimationFrame(() => { if (this.isOpen) this.popover.dataset.state = 'open'; });
    document.addEventListener('pointerdown', this.onOutside, true);
    addEventListener('scroll', this.onReflow, true);
    addEventListener('resize', this.onReflow);
    this.root.dispatchEvent(new CustomEvent('dt-open', { bubbles: true }));
  }

  close() {
    if (!this.isOpen) return;
    this.root.removeAttribute('data-open');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.removeAttribute('aria-activedescendant');
    this.options[this.activeIndex]?.removeAttribute('data-active');
    delete this.popover.dataset.state;
    document.removeEventListener('pointerdown', this.onOutside, true);
    removeEventListener('scroll', this.onReflow, true);
    removeEventListener('resize', this.onReflow);
    const ms = msToken(this.root, '--dt-move-base', 240);
    this.closeTimer = setTimeout(() => { if (!this.isOpen) this.popover.hidePopover(); }, ms);
    this.root.dispatchEvent(new CustomEvent('dt-close', { bubbles: true }));
  }

  onKey(e) {
    const { key } = e;
    const last = this.step(this.options.length, -1);
    const first = this.step(-1, 1);
    if (!this.isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) { e.preventDefault(); this.open(); return; }
      if (key === 'Home' || key === 'End') { e.preventDefault(); this.open(); this.setActive(key === 'Home' ? first : last); return; }
      if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { this.open(); this.typeahead(key); }
      return;
    }
    switch (key) {
      case 'ArrowDown': e.preventDefault(); if (e.altKey) { this.select(this.activeIndex); this.close(); } else this.setActive(this.step(this.activeIndex, 1)); break;
      case 'ArrowUp': e.preventDefault(); if (e.altKey) { this.select(this.activeIndex); this.close(); } else this.setActive(this.step(this.activeIndex, -1)); break;
      case 'Home': e.preventDefault(); this.setActive(first); break;
      case 'End': e.preventDefault(); this.setActive(last); break;
      case 'PageDown': e.preventDefault(); this.setActive(Math.min(last, this.step(this.activeIndex + 9, 1))); break;
      case 'PageUp': e.preventDefault(); this.setActive(Math.max(first, this.step(this.activeIndex - 9, -1))); break;
      case 'Enter': case ' ': e.preventDefault(); this.select(this.activeIndex); this.close(); break;
      case 'Escape': e.preventDefault(); this.close(); break;
      case 'Tab': this.select(this.activeIndex); this.close(); break;
      default:
        if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); this.typeahead(key); }
    }
  }

  typeahead(ch) {
    clearTimeout(this.typeTimer);
    this.typed += ch.toLowerCase();
    this.typeTimer = setTimeout(() => { this.typed = ''; }, 500);
    const n = this.options.length;
    const start = this.typed.length === 1 ? this.activeIndex + 1 : this.activeIndex;
    for (let k = 0; k < n; k++) {
      const i = (start + k + n) % n;
      if (this.enabled(i) && this.options[i].textContent.trim().toLowerCase().startsWith(this.typed)) { this.setActive(i); return; }
    }
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-select')) {
    if (!instances.has(el) && el.querySelector('.dt-select-native')) instances.set(el, new DtSelect(el));
  }
}

export const get = (el) => instances.get(el);
