// dt-password — show / hide toggle (keeps caret position), Caps Lock notice, optional strength meter.
// Markup: .dt-field.dt-password with a .dt-password-reveal button; add data-strength for the meter.
// API: get(el).visible · .level (0–4)     Event: dt-change { level, label }

const instances = new WeakMap();
const EYE = '<svg class="dt-password-show" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg class="dt-password-hide" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.8 3.4M6.5 7.6A16 16 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 3.9-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const ALERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>';
const LABELS = ['', '強度：弱', '強度：普通', '強度：強', '強度：很強'];

/** 0–4: length counts most; variety of character classes adds the rest */
export function score(pw) {
  if (!pw) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((r) => r.test(pw)).length;
  let s = pw.length >= 8 ? 1 : 0;
  if (pw.length >= 8 && kinds >= 2) s = 2;
  if (pw.length >= 10 && kinds >= 3) s = 3;
  if (pw.length >= 12 && kinds >= 4) s = 4;
  return Math.max(s, 1);
}

export class DtPassword {
  constructor(el) {
    this.el = el;
    this.input = el.querySelector('.dt-field-input');
    this.reveal = el.querySelector('.dt-password-reveal');
    if (this.reveal) {
      this.reveal.innerHTML = EYE + EYE_OFF;
      this.reveal.setAttribute('aria-pressed', 'false');
      this.reveal.setAttribute('aria-label', this.reveal.getAttribute('aria-label') || '顯示密碼');
      this.reveal.addEventListener('mousedown', (e) => e.preventDefault());
      this.reveal.addEventListener('click', () => { this.visible = !this.visible; });
    }

    const foot = el.querySelector('.dt-field-foot');
    if (foot) {
      const caps = document.createElement('span');
      caps.className = 'dt-password-caps';
      caps.innerHTML = `${ALERT}<span>大寫鎖定已開啟</span>`;
      foot.prepend(caps);
    }
    const capsCheck = (e) => { if (e.getModifierState) this.el.toggleAttribute('data-caps', e.getModifierState('CapsLock')); };
    this.input.addEventListener('keydown', capsCheck);
    this.input.addEventListener('keyup', capsCheck);
    this.input.addEventListener('blur', () => this.el.removeAttribute('data-caps'));

    if (el.hasAttribute('data-strength')) {
      this.meter = document.createElement('div');
      this.meter.className = 'dt-password-meter';
      this.meter.setAttribute('aria-hidden', 'true');
      this.meter.innerHTML = '<i></i><i></i><i></i><i></i>';
      el.querySelector('.dt-field-control').after(this.meter);
      this.levelText = document.createElement('span');
      this.levelText.className = 'dt-password-level';
      this.levelText.setAttribute('aria-live', 'polite');
      foot?.append(this.levelText);
      let t = 0;
      this.input.addEventListener('input', () => {
        this.meter.dataset.level = String(this.level);
        clearTimeout(t);                                   // announce once typing pauses
        t = setTimeout(() => this.announce(), 600);
        if (!this.input.value) this.announce();
      });
    }
  }

  get visible() { return this.input.type === 'text'; }
  set visible(on) {
    const { selectionStart: a, selectionEnd: b } = this.input;
    this.input.type = on ? 'text' : 'password';
    if (document.activeElement === this.input) this.input.setSelectionRange(a, b);
    this.reveal?.setAttribute('aria-pressed', String(on));
    this.reveal?.setAttribute('aria-label', on ? '隱藏密碼' : '顯示密碼');
  }

  get level() { return score(this.input.value); }

  announce() {
    const lv = this.level;
    this.levelText.textContent = LABELS[lv];
    this.el.dispatchEvent(new CustomEvent('dt-change', { bubbles: true, detail: { level: lv, label: LABELS[lv] } }));
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-password')) {
    if (!instances.has(el) && el.querySelector('.dt-field-input')) instances.set(el, new DtPassword(el));
  }
}

export const get = (el) => instances.get(el);
