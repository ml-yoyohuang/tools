// dt-tabs — APG tabs: Arrow keys / Home / End, automatic activation (data-activation="manual" for Enter/Space).
// Panels are optional (a tablist may drive any region through aria-controls).
// API: get(el).select(indexOrTab) · .index     Event: dt-change { index, tab, panel }

const instances = new WeakMap();
let uid = 0;

export class DtTabs {
  constructor(el) {
    this.el = el;
    this.list = el.querySelector('[role="tablist"]');
    this.tabs = [...this.list.querySelectorAll('[role="tab"]')];
    this.manual = el.dataset.activation === 'manual';

    for (const t of this.tabs) {
      t.id ||= `dt-tab-${++uid}`;
      if (!t.querySelector('.dt-tab-label')) {
        const label = document.createElement('span');
        label.className = 'dt-tab-label';
        label.append(...t.childNodes);
        t.append(label);
      }
      const panel = this.panelOf(t);
      if (panel && !panel.hasAttribute('aria-labelledby')) panel.setAttribute('aria-labelledby', t.id);
    }

    this.dot = document.createElement('span');
    this.dot.className = 'dt-tabs-dot';
    this.dot.setAttribute('aria-hidden', 'true');
    this.list.append(this.dot);

    this.list.addEventListener('click', (e) => {
      const t = e.target.closest('[role="tab"]');
      if (t && this.tabs.includes(t)) this.select(t);
    });
    this.list.addEventListener('keydown', (e) => this.onKey(e));
    new ResizeObserver(() => this.place()).observe(this.list);

    const initial = this.tabs.find((t) => t.getAttribute('aria-selected') === 'true') || this.tabs.find((t) => this.enabled(t));
    this.select(initial, { silent: true, animate: false });
    requestAnimationFrame(() => requestAnimationFrame(() => el.setAttribute('data-ready', '')));
  }

  panelOf(tab) {
    const id = tab.getAttribute('aria-controls');
    const p = id && document.getElementById(id);
    return p && p.classList.contains('dt-tabs-panel') ? p : null;
  }

  enabled(t) { return t && !t.disabled && t.getAttribute('aria-disabled') !== 'true'; }
  get index() { return this.tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'); }

  place() {
    const t = this.tabs[this.index];
    if (t) this.dot.style.setProperty('--_x', `${t.offsetLeft + t.offsetWidth / 2}px`);
  }

  reveal(t) {
    const l = this.list;
    if (t.offsetLeft < l.scrollLeft) l.scrollTo({ left: t.offsetLeft, behavior: 'smooth' });
    else if (t.offsetLeft + t.offsetWidth > l.scrollLeft + l.clientWidth) {
      l.scrollTo({ left: t.offsetLeft + t.offsetWidth - l.clientWidth, behavior: 'smooth' });
    }
  }

  select(target, { focus = false, silent = false, animate = true } = {}) {
    const tab = typeof target === 'number' ? this.tabs[target] : target;
    if (!this.enabled(tab)) return;
    const prev = this.index;
    const next = this.tabs.indexOf(tab);
    for (const t of this.tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = this.panelOf(t);
      if (p && p !== this.panelOf(tab)) p.hidden = true;
    }
    const panel = this.panelOf(tab);
    if (panel) {
      panel.hidden = false;
      if (animate && prev !== next && prev >= 0) {
        panel.removeAttribute('data-enter');
        void panel.offsetWidth;
        panel.setAttribute('data-enter', next > prev ? 'forward' : 'back');
        panel.addEventListener('animationend', () => panel.removeAttribute('data-enter'), { once: true });
      }
    }
    this.place();
    this.reveal(tab);
    if (focus) tab.focus({ preventScroll: true });
    if (!silent && prev !== next) {
      this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { index: next, tab, panel } }));
    }
  }

  onKey(e) {
    const cur = this.tabs.indexOf(document.activeElement);
    if (cur < 0) return;
    const rtl = getComputedStyle(this.list).direction === 'rtl';
    const n = this.tabs.length;
    const move = (from, dir) => {
      for (let k = 1; k <= n; k++) {
        const i = (from + dir * k + n) % n;
        if (this.enabled(this.tabs[i])) return i;
      }
      return from;
    };
    let to = null;
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) to = move(cur, 1);
    else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) to = move(cur, -1);
    else if (e.key === 'Home') to = move(-1, 1);
    else if (e.key === 'End') to = move(n, -1);
    else if (this.manual && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.select(this.tabs[cur]); return; }
    if (to === null) return;
    e.preventDefault();
    if (this.manual) { this.tabs[to].focus(); this.reveal(this.tabs[to]); }
    else this.select(to, { focus: true });
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-tabs')) {
    if (!instances.has(el) && el.querySelector('[role="tablist"]')) instances.set(el, new DtTabs(el));
  }
}

export const get = (el) => instances.get(el);
