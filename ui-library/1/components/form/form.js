// dt-form — validation that people can follow:
// · required fields get 「必填」 in their label (optional ones 「選填」 with data-mark-optional on the form)
// · on submit, every problem is shown on its field (text-field setError) and listed in .dt-form-summary,
//   which takes focus; each entry links to its field. Fixing a field clears its error as you type.
// · a valid submit dispatches dt-submit { data: FormData } (the native submit is prevented; the host sends it)
// Messages come from data-error-required / data-error-type / data-error-pattern on the input, else defaults.
// API: get(el).validate() → boolean     Events: dt-submit { data }, dt-invalid { count }

import { get as getField } from '../text-field/text-field.js';

const instances = new WeakMap();
const ALERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>';

const labelOf = (input) => (input.labels?.[0]?.childNodes[0]?.textContent || input.getAttribute('aria-label') || '這個欄位').trim();

function message(input) {
  const v = input.validity, name = labelOf(input), d = input.dataset;
  if (v.valueMissing) return d.errorRequired || `請填寫${name}`;
  if (v.typeMismatch) return d.errorType || (input.type === 'email' ? `${name}格式不正確，例如 name@example.com` : `${name}格式不正確`);
  if (v.patternMismatch) return d.errorPattern || `${name}格式不正確`;
  if (v.tooShort) return `${name}至少 ${input.minLength} 個字`;
  if (v.tooLong) return `${name}最多 ${input.maxLength} 個字`;
  if (v.rangeUnderflow) return `${name}不能小於 ${input.min}`;
  if (v.rangeOverflow) return `${name}不能大於 ${input.max}`;
  return input.validationMessage;
}

export class DtForm {
  constructor(el) {
    this.el = el;
    el.noValidate = true;
    this.summary = el.querySelector('.dt-form-summary');
    if (this.summary) { this.summary.tabIndex = -1; this.summary.setAttribute('role', 'alert'); }
    for (const input of this.controls) {
      const lab = input.labels?.[0];
      if (!lab || lab.querySelector('.dt-field-required, .dt-field-optional')) continue;
      if (input.required) lab.insertAdjacentHTML('beforeend', '<span class="dt-field-required" aria-hidden="true">必填</span>');
      else if (el.hasAttribute('data-mark-optional')) lab.insertAdjacentHTML('beforeend', '<span class="dt-field-optional">（選填）</span>');
    }
    // focus moves to the summary only after a real person submitted (scripted demos never steal focus)
    this.byPerson = false;
    const note = (e) => { this.byPerson = e.isTrusted; };
    el.addEventListener('click', note, true);
    el.addEventListener('keydown', note, true);
    el.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.validate({ focus: this.byPerson })) this.el.dispatchEvent(new CustomEvent('dt-submit', { bubbles: true, detail: { data: new FormData(this.el) } }));
      this.byPerson = false;
    });
    el.addEventListener('input', (e) => {
      const input = e.target;
      if (input.getAttribute('aria-invalid') === 'true' && input.checkValidity()) { getField(input.closest('.dt-field'))?.clearError(); this.refreshSummary(); }
    });
    this.summary?.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      const target = document.getElementById(a.hash.slice(1));
      target?.focus();
      target?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  }

  get controls() { return [...this.el.querySelectorAll('input:not([type="hidden"]), select, textarea')].filter((c) => !c.disabled); }

  validate({ focus = true } = {}) {
    const bad = [];
    for (const input of this.controls) {
      const field = getField(input.closest('.dt-field'));
      if (input.checkValidity()) { if (input.getAttribute('aria-invalid') === 'true') field?.clearError(); continue; }
      const msg = message(input);
      bad.push({ input, msg });
      if (field) field.setError(msg); else input.setAttribute('aria-invalid', 'true');
    }
    this.renderSummary(bad);
    if (bad.length) {
      if (focus) (this.summary || bad[0].input).focus();
      this.el.dispatchEvent(new CustomEvent('dt-invalid', { bubbles: true, detail: { count: bad.length } }));
    }
    return !bad.length;
  }

  renderSummary(bad) {
    if (!this.summary) return;
    if (!bad.length) { this.summary.hidden = true; return; }
    this.summary.hidden = false;
    this.summary.innerHTML = `<p class="dt-form-summary-title">${ALERT}<span>有 ${bad.length} 個欄位需要修正</span></p><ul></ul>`;
    const ul = this.summary.querySelector('ul');
    for (const { input, msg } of bad) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'dt-link';
      a.href = `#${input.id}`;
      a.textContent = msg;
      li.append(a);
      ul.append(li);
    }
  }

  refreshSummary() {
    if (!this.summary || this.summary.hidden) return;
    const still = this.controls.filter((c) => c.getAttribute('aria-invalid') === 'true').map((input) => ({ input, msg: message(input) }));
    this.renderSummary(still);
  }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('form.dt-form')) {
    if (!instances.has(el)) instances.set(el, new DtForm(el));
  }
}

export const get = (el) => instances.get(el);
