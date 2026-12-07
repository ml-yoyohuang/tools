// dt-snackbar — show(region, { message, action, tone, duration, closable }) → handle { close(reason), el }
// Without an action it hides after --dt-snackbar-duration; with an action it stays until used or closed (WCAG 2.2.1).
// A new message replaces the current one. The timer pauses on hover / focus, resumes on leave.
// Touch / mouse: drag sideways to dismiss.
// Events on the region: dt-open, dt-close { reason }, dt-action

const regions = new WeakMap();
const ICONS = {
  success: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  danger: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/>',
};

function token(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

class Region {
  constructor(el) { this.el = el; this.current = null; }

  show({ message, action, tone = 'default', duration, closable = true } = {}) {
    this.current?.close('replaced');
    const el = document.createElement('div');
    el.className = 'dt-snackbar';
    el.dataset.tone = tone;
    el.setAttribute('role', tone === 'danger' ? 'alert' : 'status');
    const icon = ICONS[tone] ? `<svg class="dt-snackbar-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[tone]}</svg>` : '';
    el.innerHTML = `<span class="dt-snackbar-dot" aria-hidden="true"></span>${icon}<p class="dt-snackbar-message"></p>`;
    el.querySelector('.dt-snackbar-message').textContent = message;
    if (action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dt-snackbar-action';
      b.textContent = action;
      b.addEventListener('click', () => {
        this.el.dispatchEvent(new CustomEvent('dt-action', { bubbles: true, detail: { action, message } }));
        handle.close('action');
      });
      el.append(b);
    }
    if (closable) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'dt-snackbar-close';
      c.setAttribute('aria-label', '關閉通知');
      c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      c.addEventListener('click', () => handle.close('close'));
      el.append(c);
    }
    // WCAG 2.2.1: a message that offers an action stays until the person acts or closes it.
    const ms = duration ?? (action ? Infinity : token(this.el, '--dt-snackbar-duration', 5000));
    if (Number.isFinite(ms)) {
      const timer = document.createElement('span');
      timer.className = 'dt-snackbar-timer';
      timer.style.setProperty('--_dur', `${ms}ms`);
      el.append(timer);
    }
    this.el.append(el);

    let remaining = ms, started = performance.now(), t = 0, closed = false;
    const run = () => { started = performance.now(); if (Number.isFinite(remaining)) t = setTimeout(() => handle.close('timeout'), remaining); };
    const pause = () => { if (el.hasAttribute('data-paused') || closed) return; clearTimeout(t); remaining -= performance.now() - started; el.setAttribute('data-paused', ''); };
    const resume = () => { if (!el.hasAttribute('data-paused') || closed || el.matches(':hover, :focus-within')) return; el.removeAttribute('data-paused'); run(); };

    const handle = {
      el,
      close: (reason = 'close') => {
        if (closed) return;
        closed = true;
        clearTimeout(t);
        if (this.current === handle) this.current = null;
        el.dataset.state = 'leaving';
        if (el.contains(document.activeElement) && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
        setTimeout(() => el.remove(), token(this.el, '--dt-move-base', 240) + 40);
        this.el.dispatchEvent(new CustomEvent('dt-close', { bubbles: true, detail: { reason, message } }));
      },
    };

    el.addEventListener('pointerenter', pause);
    el.addEventListener('pointerleave', () => setTimeout(resume));
    let returnFocus = null;     // where keyboard focus came from, restored if the snackbar closes under it
    el.addEventListener('focusin', (e) => {
      if (e.relatedTarget && !el.contains(e.relatedTarget)) returnFocus = e.relatedTarget;
      pause();
    });
    el.addEventListener('focusout', () => setTimeout(resume));

    // swipe to dismiss
    let sx = null, dx = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      sx = e.clientX; dx = 0;
      el.setPointerCapture(e.pointerId);
      el.setAttribute('data-swiping', '');
      pause();
    });
    el.addEventListener('pointermove', (e) => {
      if (sx === null) return;
      dx = e.clientX - sx;
      el.style.setProperty('--_dx', `${dx}px`);
    });
    const release = () => {
      if (sx === null) return;
      sx = null;
      el.removeAttribute('data-swiping');
      if (Math.abs(dx) > el.offsetWidth * 0.3) {
        el.style.setProperty('--_dx', `${Math.sign(dx) * el.offsetWidth}px`);
        el.setAttribute('data-swiped', '');
        handle.close('swipe');
      } else {
        el.style.setProperty('--_dx', '0px');
        el.removeAttribute('data-paused');
        if (!el.matches(':hover')) run(); else el.setAttribute('data-paused', '');
      }
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    void el.offsetWidth;
    el.dataset.state = 'open';
    run();
    this.current = handle;
    this.el.dispatchEvent(new CustomEvent('dt-open', { bubbles: true, detail: { message } }));
    return handle;
  }
}

export function region(el) {
  if (!regions.has(el)) regions.set(el, new Region(el));
  return regions.get(el);
}

export function show(regionEl, options) { return region(regionEl).show(options); }

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-snackbar-region')) region(el);
}

export const get = (el) => regions.get(el);
