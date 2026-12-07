// Milled public surface: render helpers, upgrade(root), get(element), ml-change events.
// Native inputs own their values. The specimen and product use these same controls.
export const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const e = escapeHTML;
const paths = {
  play: '<path d="m9 5 10 7-10 7Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  chevron: '<path d="m7 9 5 5 5-5"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  headphone: '<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 12H3v7h4v-7ZM20 12h1v7h-4v-7Z"/>',
  power: '<path d="M12 3v9M7 5.5a8 8 0 1 0 10 0"/>',
  heart: '<path d="M20 5c-2-2-6-1-8 2-2-3-6-4-8-2-4 4 1 9 8 15 7-6 12-11 8-15Z"/>',
  repeat: '<path d="M5 7h14l-3-3M19 17H5l3 3M19 7v5M5 17v-5"/>',
  save: '<path d="M5 3h12l4 4v14H3V3ZM7 3v6h10V3M7 21v-8h10v8"/>',
  reset: '<path d="M4 9a8 8 0 1 1 1 9M4 3v6h6"/>',
  alert: '<path d="m12 3 10 18H2ZM12 9v5M12 17v.1"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  tune: '<path d="M5 3v7M5 14v7M12 3v12M12 19v2M19 3v2M19 9v12M2 10h6M9 15h6M16 5h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
};
export const icon = (name, cls = '') => `<svg class="ml-icon ${e(cls)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.tune}</svg>`;
export function button(label, { variant = 'raised', glyph, disabled = false, attrs = '' } = {}) {
  return `<button class="ml-button" data-variant="${e(variant)}" type="button" ${disabled ? 'disabled' : ''} ${attrs}>${glyph ? icon(glyph) : ''}<span>${e(label)}</span></button>`;
}
export function iconButton(label, glyph, { pressed, disabled = false, attrs = '' } = {}) {
  return `<button class="ml-icon-button" type="button" aria-label="${e(label)}" title="${e(label)}" ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} ${disabled ? 'disabled' : ''} ${attrs}>${icon(glyph)}</button>`;
}
export function checkbox(id, label, { checked = false, mixed = false, disabled = false, name = '', attrs = '' } = {}) {
  return `<label class="ml-check" for="${e(id)}"><input id="${e(id)}" type="checkbox" ${name ? `name="${e(name)}"` : ''} ${checked ? 'checked' : ''} ${mixed ? 'data-indeterminate' : ''} ${disabled ? 'disabled' : ''} ${attrs}><span class="ml-check-mark" aria-hidden="true">${icon('check')}<span class="ml-mixed-mark"></span></span><span>${e(label)}</span></label>`;
}
export function radio(id, label, { name, value, checked = false, disabled = false } = {}) {
  return `<label class="ml-radio" for="${e(id)}"><input type="radio" id="${e(id)}" name="${e(name)}" value="${e(value)}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span class="ml-radio-mark" aria-hidden="true"></span><span>${e(label)}</span></label>`;
}
export function switchControl(id, label, { checked = false, disabled = false, name = '', sub = '' } = {}) {
  return `<label class="ml-switch" for="${e(id)}"><span class="ml-switch-label">${e(label)}${sub ? `<small>${e(sub)}</small>` : ''}</span><input type="checkbox" role="switch" id="${e(id)}" ${name ? `name="${e(name)}"` : ''} ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span class="ml-switch-track" aria-hidden="true"><span class="ml-switch-on">I</span><span class="ml-switch-off">O</span><span class="ml-switch-thumb"><i></i><i></i></span></span></label>`;
}
export function slider(id, label, { value = 64, min = 0, max = 100, step = 1, unit = '%', name = '', disabled = false } = {}) {
  return `<div class="ml-slider"><div class="ml-control-heading"><label for="${e(id)}">${e(label)}</label><output aria-live="off" for="${e(id)}">${e(value)}<span>${e(unit)}</span></output></div><div class="ml-slider-well"><input type="range" id="${e(id)}" ${name ? `name="${e(name)}"` : ''} min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${e(unit)}" ${disabled ? 'disabled' : ''} style="--ml-fill:${(value - min) / (max - min) * 100}%"></div><div class="ml-slider-scale" aria-hidden="true"><span>${min}</span><span>${Math.round((max + min) / 2)}</span><span>${max}</span></div></div>`;
}
export function field(id, label, { value = '', placeholder = '', type = 'text', name = '', help = '', error = '', required = false, disabled = false, attrs = '' } = {}) {
  return `<div class="ml-field" ${error ? 'data-invalid' : ''}><label for="${e(id)}">${e(label)}${required ? '<span aria-hidden="true"> *</span>' : ''}</label><div class="ml-field-well"><input id="${e(id)}" type="${e(type)}" name="${e(name || id)}" value="${e(value)}" placeholder="${e(placeholder)}" ${required ? 'required' : ''} ${disabled ? 'disabled' : ''} ${error ? 'aria-invalid="true"' : ''} aria-describedby="${e(id)}-help" ${attrs}><span class="ml-field-alert" aria-hidden="true">${icon('alert')}</span></div><p id="${e(id)}-help" class="ml-field-help">${error ? icon('alert') : ''}${e(error || help)}</p></div>`;
}
export function selectControl(id, label, options, { name = '', value = '', disabled = false } = {}) {
  return `<div class="ml-select"><label id="${e(id)}-label" for="${e(id)}">${e(label)}</label><div class="ml-select-well"><select id="${e(id)}" name="${e(name || id)}" ${disabled ? 'disabled' : ''}>${options.map(o => `<option value="${e(o.value)}" ${o.value === value ? 'selected' : ''} ${o.disabled ? 'disabled' : ''}>${e(o.label)}</option>`).join('')}</select>${icon('chevron', 'ml-select-chevron')}</div></div>`;
}
export function segments(id, label, items) {
  return `<div class="ml-segments" id="${e(id)}"><div class="ml-segments-track" role="tablist" aria-label="${e(label)}"><span class="ml-segment-shuttle" aria-hidden="true"></span>${items.map((item, i) => `<button type="button" role="tab" id="${e(id)}-tab-${i}" aria-selected="${i === 0}" aria-controls="${e(id)}-panel-${i}" tabindex="${i === 0 ? '0' : '-1'}">${e(item.label)}</button>`).join('')}</div>${items.map((item, i) => `<div class="ml-segment-panel" id="${e(id)}-panel-${i}" role="tabpanel" aria-labelledby="${e(id)}-tab-${i}" tabindex="0" ${i ? 'hidden' : ''}>${item.content}</div>`).join('')}</div>`;
}
export function progress(id, label, { value = 38 } = {}) {
  return `<div class="ml-progress" id="${e(id)}"><div class="ml-control-heading"><span id="${e(id)}-label">${e(label)}</span><output aria-live="off">${value}%</output></div><div class="ml-progress-track" role="progressbar" aria-labelledby="${e(id)}-label" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><span style="width:${value}%"></span></div></div>`;
}
export function card(id, { title = '專注時刻', description = '柔和的音場，留一點空間給思考。', selected = false } = {}) {
  return `<article class="ml-card" id="${e(id)}"><div class="ml-card-art" aria-hidden="true"><div class="ml-card-orbit"><span></span></div><div class="ml-card-bars">${'<i></i>'.repeat(9)}</div></div><div class="ml-card-body"><div class="ml-card-heading"><h3>${e(title)}</h3>${iconButton('收藏此情境', 'heart', { pressed: false })}</div><p>${e(description)}</p>${button(selected ? '已套用情境' : '套用情境', { glyph: selected ? 'check' : 'plus', attrs: `data-card-apply aria-pressed="${selected}"` })}</div></article>`;
}
export function dial(id, label, { value = 64 } = {}) {
  return `<div class="ml-dial" id="${e(id)}"><div class="ml-dial-assembly"><svg class="ml-dial-scale" viewBox="0 0 220 220" aria-hidden="true">${Array.from({ length: 31 }, (_, i) => {
    const angle = (-225 + i * 9) * Math.PI / 180;
    const r = i % 5 === 0 ? 94 : 99;
    return `<path d="M${110 + Math.cos(angle) * r} ${110 + Math.sin(angle) * r} L${110 + Math.cos(angle) * 104} ${110 + Math.sin(angle) * 104}" class="${i % 5 === 0 ? 'major' : ''}"/>`;
  }).join('')}</svg><div class="ml-dial-socket"><div class="ml-dial-cap"><span class="ml-dial-indicator"><i></i></span><span class="ml-dial-center"><output aria-live="off">${value}</output><small>%</small></span></div></div><input class="ml-dial-input" type="range" min="0" max="100" step="1" value="${value}" aria-label="${e(label)}" data-unit="%"></div><div class="ml-dial-label">${e(label)}<small>拖曳旋轉 · 方向鍵微調</small></div></div>`;
}

const instances = new WeakMap();
const emit = (el, detail) => el.dispatchEvent(new CustomEvent('ml-change', { bubbles: true, detail }));

class Slider {
  constructor(root) {
    this.root = root;
    this.input = root.querySelector('input');
    this.output = root.querySelector('output');
    this.input.addEventListener('input', () => { this.sync(); emit(root, { value: this.value }); });
    this.input.addEventListener('change', () => this.sync());
    this.input.form?.addEventListener('reset', () => requestAnimationFrame(() => this.sync()));
    this.sync();
  }
  get value() { return Number(this.input.value); }
  set value(value) { this.input.value = String(value); this.sync(); }
  sync() {
    const unit = this.input.dataset.unit || '';
    this.input.style.setProperty('--ml-fill', `${(this.value - Number(this.input.min)) / (Number(this.input.max) - Number(this.input.min) || 1) * 100}%`);
    this.input.setAttribute('aria-valuetext', `${this.value}${unit}`);
    this.output.replaceChildren(document.createTextNode(this.value), Object.assign(document.createElement('span'), { textContent: unit }));
  }
}

class Dial extends Slider {
  constructor(root) {
    super(root);
    this.input.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      this.input.focus({ preventScroll: true });
      this.input.setPointerCapture(event.pointerId);
      this.dragging = true;
      this.root.dataset.dragging = '';
      this.rotate(event);
    });
    this.input.addEventListener('pointermove', event => { if (this.dragging) this.rotate(event); });
    const release = () => { this.dragging = false; delete root.dataset.dragging; };
    this.input.addEventListener('pointerup', release);
    this.input.addEventListener('lostpointercapture', release);
    this.input.addEventListener('pointercancel', release);
  }
  sync() {
    this.root.style.setProperty('--ml-angle', `${-135 + this.value * 2.7}deg`);
    this.output.textContent = this.value;
    this.input.setAttribute('aria-valuetext', `${this.value}%`);
  }
  rotate(event) {
    const r = this.input.getBoundingClientRect();
    const x = event.clientX - r.left - r.width / 2, y = event.clientY - r.top - r.height / 2;
    // Zero is top; the lower 90° is a deliberate dead zone between end stops.
    let angle = Math.atan2(x, -y) * 180 / Math.PI;
    if (Math.abs(angle) > 135) angle = this.value < 50 ? -135 : 135;
    this.value = Math.round((angle + 135) / 2.7);
    this.input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

class Select {
  constructor(root) {
    this.root = root;
    this.native = root.querySelector('select');
    this.label = root.querySelector('label');
    this.trigger = document.createElement('button');
    this.trigger.type = 'button';
    this.trigger.className = 'ml-select-trigger';
    this.trigger.id = `${this.native.id}-trigger`;
    this.trigger.setAttribute('role', 'combobox');
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.setAttribute('aria-labelledby', `${this.label.id} ${this.trigger.id}-value`);
    this.valueEl = document.createElement('span');
    this.valueEl.id = `${this.trigger.id}-value`;
    this.trigger.append(this.valueEl);
    this.list = document.createElement('div');
    this.list.id = `${this.native.id}-list`;
    this.list.className = 'ml-select-menu';
    this.list.setAttribute('role', 'listbox');
    this.list.setAttribute('aria-labelledby', this.label.id);
    this.list.setAttribute('popover', 'manual');
    this.trigger.setAttribute('aria-controls', this.list.id);
    this.options = [...this.native.options].map((option, i) => {
      const item = document.createElement('div');
      item.className = 'ml-select-option';
      item.id = `${this.list.id}-${i}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-disabled', String(option.disabled));
      item.innerHTML = `<span>${e(option.textContent)}</span>${icon('check')}`;
      this.list.append(item);
      item.addEventListener('pointerdown', event => event.preventDefault());
      item.addEventListener('pointermove', () => { if (!option.disabled) this.setActive(i); });
      item.addEventListener('click', () => { if (!option.disabled) { this.select(i); this.close(); this.trigger.focus({ preventScroll: true }); } });
      return item;
    });
    root.querySelector('.ml-select-well').prepend(this.trigger);
    root.append(this.list);
    root.dataset.enhanced = '';
    this.label.htmlFor = this.trigger.id;
    this.trigger.addEventListener('click', () => this.isOpen ? this.close() : this.open());
    this.trigger.addEventListener('keydown', event => this.onKey(event));
    this.trigger.addEventListener('blur', () => this.close());
    this.native.addEventListener('change', () => this.sync());
    this.native.form?.addEventListener('reset', () => requestAnimationFrame(() => this.sync()));
    this.outside = event => { if (!root.contains(event.target)) this.close(); };
    this.reflow = () => this.place();
    new MutationObserver(() => { this.sync(); if (this.native.disabled) this.close(); }).observe(this.native, { attributes: true, attributeFilter: ['disabled'] });
    this.sync();
  }
  get isOpen() { return this.trigger.getAttribute('aria-expanded') === 'true'; }
  get value() { return this.native.value; }
  set value(value) { this.native.value = value; this.sync(); }
  sync() {
    this.trigger.disabled = this.native.disabled;
    this.valueEl.textContent = this.native.selectedOptions[0]?.textContent || '';
    this.options.forEach((item, i) => item.setAttribute('aria-selected', String(i === this.native.selectedIndex)));
  }
  setActive(i) {
    if (i < 0 || i >= this.options.length || this.native.options[i].disabled) return;
    this.activeIndex = i;
    this.options.forEach((item, n) => item.toggleAttribute('data-active', n === i));
    this.trigger.setAttribute('aria-activedescendant', this.options[i].id);
    const item = this.options[i];
    if (item.offsetTop < this.list.scrollTop) this.list.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > this.list.scrollTop + this.list.clientHeight) this.list.scrollTop = item.offsetTop + item.offsetHeight - this.list.clientHeight;
  }
  select(i) {
    if (!this.native.options[i] || this.native.options[i].disabled) return;
    this.native.selectedIndex = i;
    this.sync();
    this.native.dispatchEvent(new Event('input', { bubbles: true }));
    this.native.dispatchEvent(new Event('change', { bubbles: true }));
    emit(this.root, { value: this.value });
  }
  place() {
    const r = this.trigger.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { this.close(); return; }
    const below = innerHeight - r.bottom - 16, above = r.top - 16;
    const up = below < 180 && above > below;
    this.list.style.width = `${Math.min(r.width, innerWidth - 24)}px`;
    this.list.style.maxHeight = `${Math.max(44, Math.min(264, up ? above : below))}px`;
    this.list.style.left = `${Math.max(12, Math.min(r.left, innerWidth - r.width - 12))}px`;
    this.list.style.top = up ? `${r.top - this.list.offsetHeight - 7}px` : `${r.bottom + 7}px`;
  }
  open() {
    if (this.trigger.disabled || this.isOpen) return;
    // Only one listbox occupies the floating material layer at once.
    document.querySelectorAll('.ml-select[data-open]').forEach(el => { if (el !== this.root) get(el)?.close(); });
    this.list.showPopover();
    this.trigger.setAttribute('aria-expanded', 'true');
    this.root.dataset.open = '';
    this.place();
    this.setActive(this.native.selectedIndex);
    document.addEventListener('pointerdown', this.outside);
    window.addEventListener('resize', this.reflow);
    window.addEventListener('scroll', this.reflow, true);
  }
  close() {
    if (!this.isOpen) return;
    this.list.hidePopover();
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.removeAttribute('aria-activedescendant');
    delete this.root.dataset.open;
    document.removeEventListener('pointerdown', this.outside);
    window.removeEventListener('resize', this.reflow);
    window.removeEventListener('scroll', this.reflow, true);
  }
  onKey(event) {
    const { key } = event;
    if (key === 'Tab') { this.close(); return; }
    if (key === 'Escape') { if (this.isOpen) event.preventDefault(); this.close(); return; }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (this.isOpen) { this.select(this.activeIndex); this.close(); } else this.open();
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      if (!this.isOpen) { this.open(); return; }
      const enabled = this.options.map((_, i) => i).filter(i => !this.native.options[i].disabled);
      let n = enabled.indexOf(this.activeIndex);
      n = key === 'Home' ? 0 : key === 'End' ? enabled.length - 1 : Math.max(0, Math.min(enabled.length - 1, n + (key === 'ArrowDown' ? 1 : -1)));
      this.setActive(enabled[n]);
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      clearTimeout(this.typeTimer);
      this.typed = (this.typed || '') + key.toLocaleLowerCase();
      const i = [...this.native.options].findIndex(o => !o.disabled && o.textContent.toLocaleLowerCase().startsWith(this.typed));
      if (i >= 0) { if (this.isOpen) this.setActive(i); else this.select(i); }
      this.typeTimer = setTimeout(() => { this.typed = ''; }, 650);
    }
  }
}

class Segments {
  constructor(root) {
    this.root = root;
    this.tabs = [...root.querySelectorAll('[role="tab"]')];
    this.panels = [...root.querySelectorAll('[role="tabpanel"]')];
    root.querySelector('.ml-segments-track').style.setProperty('--ml-count', this.tabs.length);
    this.tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => this.select(i));
      tab.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const n = event.key === 'Home' ? 0 : event.key === 'End' ? this.tabs.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + this.tabs.length) % this.tabs.length;
        this.select(n); this.tabs[n].focus();
      });
    });
    this.select(0, false);
  }
  select(i, announce = true) {
    this.index = i;
    this.root.style.setProperty('--ml-index', i);
    this.tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', String(n === i)); tab.tabIndex = n === i ? 0 : -1; });
    this.panels.forEach((panel, n) => { panel.hidden = n !== i; });
    if (announce) emit(this.root, { index: i });
  }
}

class Progress {
  constructor(root) { this.root = root; this.bar = root.querySelector('[role="progressbar"]'); this.output = root.querySelector('output'); }
  get value() { return Number(this.bar.getAttribute('aria-valuenow')); }
  set value(value) {
    value = Math.max(0, Math.min(100, Math.round(value)));
    this.bar.setAttribute('aria-valuenow', value);
    this.bar.firstElementChild.style.width = `${value}%`;
    this.output.textContent = `${value}%`;
  }
}

export function setFieldError(root, message = '') {
  const input = root.querySelector('input');
  const help = root.querySelector('.ml-field-help');
  root.toggleAttribute('data-invalid', Boolean(message));
  input.setAttribute('aria-invalid', String(Boolean(message)));
  help.replaceChildren();
  if (message) help.insertAdjacentHTML('beforeend', icon('alert'));
  help.append(document.createTextNode(message || root.dataset.help || ''));
}

export function upgrade(root = document) {
  for (const [selector, Constructor] of [['.ml-slider', Slider], ['.ml-dial', Dial], ['.ml-select', Select], ['.ml-segments', Segments], ['.ml-progress', Progress]]) {
    for (const el of root.querySelectorAll(selector)) if (!instances.has(el)) instances.set(el, new Constructor(el));
  }
  for (const input of root.querySelectorAll('[data-indeterminate]')) input.indeterminate = true;
  for (const field of root.querySelectorAll('.ml-field:not([data-upgraded])')) {
    field.dataset.upgraded = '';
    field.dataset.help = field.hasAttribute('data-invalid') ? '' : field.querySelector('.ml-field-help').textContent;
    field.querySelector('input').addEventListener('input', () => { if (field.hasAttribute('data-invalid')) setFieldError(field); });
  }
  for (const control of root.querySelectorAll('.ml-icon-button[aria-pressed]:not([data-upgraded])')) {
    control.dataset.upgraded = '';
    control.addEventListener('click', () => { control.setAttribute('aria-pressed', String(control.getAttribute('aria-pressed') !== 'true')); emit(control, { pressed: control.getAttribute('aria-pressed') === 'true' }); });
  }
  for (const control of root.querySelectorAll('[data-card-apply]:not([data-upgraded])')) {
    control.dataset.upgraded = '';
    control.addEventListener('click', () => {
      const selected = control.getAttribute('aria-pressed') !== 'true';
      control.setAttribute('aria-pressed', String(selected));
      control.innerHTML = `${icon(selected ? 'check' : 'plus')}<span>${selected ? '已套用情境' : '套用情境'}</span>`;
      emit(control, { selected });
    });
  }
}

export const get = el => instances.get(el);
