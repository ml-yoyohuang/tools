// Showcase autoplay — drives the real components through the same paths a person uses:
// click() on real controls, dispatched keyboard / input events, and each component's public API.
// Hover can't be produced by script, so hover-only feedback is shown through the components' own data-force="hover".
//
// Scheduling rules
// - one round per cell = 4–8 s, then a 1.6–3.2 s rest
// - any two round starts are ≥ 400 ms apart (so neighbours never start together)
// - at most ⅓ of the cells currently on screen play at once (min 1)
// - a cell pauses while hovered, focused or touched, and resumes 3 s after it is left
// - off-screen cells pause (IntersectionObserver); prefers-reduced-motion disables autoplay
// - the 「自動播放」 switch in the top bar stops / restarts the whole wall

import * as button from '../components/button/button.js';
import * as field from '../components/text-field/text-field.js';
import * as checkbox from '../components/checkbox/checkbox.js';
import * as select from '../components/select/select.js';
import * as tabs from '../components/tabs/tabs.js';
import * as dialog from '../components/dialog/dialog.js';
import * as tooltip from '../components/tooltip/tooltip.js';
import * as progress from '../components/progress/progress.js';
import * as toggleButton from '../components/toggle-button/toggle-button.js';
import * as splitButton from '../components/split-button/split-button.js';
import * as fab from '../components/fab/fab.js';
import * as fabMenu from '../components/fab-menu/fab-menu.js';
import * as password from '../components/password/password.js';
import * as number from '../components/number/number.js';
import * as combobox from '../components/combobox/combobox.js';
import * as tagInput from '../components/tag-input/tag-input.js';
import * as chip from '../components/chip/chip.js';
import * as slider from '../components/slider/slider.js';
import * as rangeSlider from '../components/range-slider/range-slider.js';
import * as rating from '../components/rating/rating.js';
import * as otp from '../components/otp/otp.js';
import * as calendar from '../components/calendar/calendar.js';
import * as datePicker from '../components/date-picker/date-picker.js';
import * as dateRange from '../components/date-range/date-range.js';
import * as timePicker from '../components/time-picker/time-picker.js';
import * as colorPicker from '../components/color-picker/color-picker.js';
import * as upload from '../components/upload/upload.js';

const START_GAP = 400;
const toggle = document.getElementById('autoplay-switch');   // WCAG 2.2.2: one switch pauses the whole wall
const RESUME_AFTER = 3000;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/* ── helpers ── */
const wait = (ms, signal) => new Promise((resolve, reject) => {
  if (signal.aborted) return reject(signal.reason);
  const t = setTimeout(resolve, ms);
  signal.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason); }, { once: true });
});

function tapMark(cell, target) {
  const c = cell.getBoundingClientRect();
  const r = target.getBoundingClientRect();
  const m = document.createElement('span');
  m.className = 'sc-tap';
  m.setAttribute('aria-hidden', 'true');
  m.style.left = `${r.left - c.left + r.width / 2}px`;
  m.style.top = `${r.top - c.top + r.height / 2}px`;
  cell.append(m);
  m.addEventListener('animationend', () => m.remove(), { once: true });
}

async function press(cell, target, signal, { mark = target } = {}) {
  tapMark(cell, mark);
  await wait(140, signal);
  target.click();
}

function key(target, k) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
}

async function type(input, text, signal) {
  for (const ch of text) {
    input.value += ch;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(55 + Math.random() * 45, signal);
  }
}

async function hover(el, signal, ms = 800) {
  el.dataset.force = 'hover';
  try { await wait(ms, signal); } finally { el.removeAttribute('data-force'); }
}

/* ── scenes: one round each ── */
const scenes = {
  async button(cell, s) {
    const b = cell.querySelector('[data-demo="save"]');
    button.get(b).reset();
    await wait(300, s);
    await press(cell, b, s);            // page handler: load → 1.4 s → succeed (holds 1.6 s)
    await wait(3400, s);
    const exportBtn = cell.querySelector('[data-variant="outline"]');
    tapMark(cell, exportBtn);
    await wait(900, s);
  },

  async field(cell, s) {
    const [nameEl, mailEl] = cell.querySelectorAll('.dt-field');
    const name = field.get(nameEl), mail = field.get(mailEl);
    name.value = ''; mail.value = ''; mail.clearError();
    try {
      nameEl.dataset.force = 'focus';
      await wait(300, s);
      await type(name.input, '春季選物 Spring Drop', s);
      nameEl.removeAttribute('data-force');
      mailEl.dataset.force = 'focus';
      await wait(400, s);
      await type(mail.input, 'hello@dadaocheng', s);
      await wait(300, s);
      mail.setError('缺少網域結尾，例如 .tw');
      await wait(1100, s);
      await type(mail.input, '.tw', s);
      mail.clearError();
      mailEl.removeAttribute('data-force');
      await wait(900, s);
      await press(cell, nameEl.querySelector('.dt-field-clear'), s);
      await wait(600, s);
    } finally {
      nameEl.removeAttribute('data-force');
      mailEl.removeAttribute('data-force');
    }
  },

  async checkbox(cell, s) {
    const parent = cell.querySelector('[data-controls]');
    const kids = [...cell.querySelectorAll('.dt-checkbox-group .dt-checkbox-group .dt-checkbox-input')];
    for (const k of kids) k.checked = false;
    checkbox.get(parent.closest('.dt-checkbox')).syncParent();
    await wait(300, s);
    for (const k of kids.slice(0, 2)) {
      await press(cell, k, s, { mark: k.closest('.dt-checkbox').querySelector('.dt-checkbox-box') });
      await wait(700, s);
    }
    await press(cell, parent, s, { mark: parent.closest('.dt-checkbox').querySelector('.dt-checkbox-box') });
    await wait(1200, s);
    await press(cell, parent, s, { mark: parent.closest('.dt-checkbox').querySelector('.dt-checkbox-box') });
    await wait(800, s);
  },

  async radio(cell, s) {
    const radios = [...cell.querySelectorAll('.dt-radio-input')];
    for (const i of [1, 2, 0]) {
      await wait(500, s);
      await press(cell, radios[i], s, { mark: radios[i].closest('.dt-radio').querySelector('.dt-radio-mark') });
      await wait(700, s);
    }
  },

  async switch(cell, s) {
    const sw = [...cell.querySelectorAll('.dt-switch-input:not(:disabled)')];
    const mark = (i) => sw[i].closest('.dt-switch').querySelector('.dt-switch-track');
    for (const i of [0, 1, 0, 1]) {
      await wait(450, s);
      await press(cell, sw[i], s, { mark: mark(i) });
      await wait(650, s);
    }
  },

  async select(cell, s) {
    const api = select.get(cell.querySelector('.dt-select'));
    api.close();
    await wait(300, s);
    await press(cell, api.trigger, s);
    await wait(600, s);
    const steps = api.native.selectedIndex >= 2 ? ['ArrowUp', 'ArrowUp'] : ['ArrowDown', 'ArrowDown'];
    for (const k of steps) { key(api.trigger, k); await wait(420, s); }
    key(api.trigger, 'Enter');
    await wait(1800, s);
  },

  async tabs(cell, s) {
    const el = cell.querySelector('.dt-tabs');
    const list = [...el.querySelectorAll('[role="tab"]')];
    for (const i of [1, 2, 3, 0]) {
      await wait(350, s);
      await press(cell, list[i], s);
      await wait(900, s);
    }
  },

  async card(cell, s) {
    const inputs = [...cell.querySelectorAll('.dt-card-head .dt-checkbox-input')];
    const box = (i) => inputs[i].closest('.dt-checkbox').querySelector('.dt-checkbox-box');
    for (const i of inputs) i.checked = false;
    for (const i of [0, 1, 0, 1]) {
      await wait(500, s);
      await press(cell, inputs[i], s, { mark: box(i) });
      await wait(800, s);
    }
  },

  async dialog(cell, s) {
    const dlg = cell.querySelector('.dt-dialog');
    const api = dialog.get(dlg);
    if (dlg.open) { api.close(); await wait(400, s); }
    await wait(300, s);
    await press(cell, cell.querySelector('[data-dt-open]'), s);   // scripted click → no focus move
    await wait(2000, s);
    await press(cell, dlg.querySelector('[data-dt-close="delete"]'), s);
    await wait(1400, s);
  },

  async tooltip(cell, s) {
    const triggers = [...cell.querySelectorAll('[aria-describedby]')];
    try {
      for (const t of triggers) {
        const tip = tooltip.get(document.getElementById(t.getAttribute('aria-describedby')));
        await wait(400, s);
        tip.show(t);
        await wait(1300, s);
        tip.hide();
      }
      await wait(500, s);
    } finally {
      for (const t of triggers) tooltip.get(document.getElementById(t.getAttribute('aria-describedby'))).hide();
    }
  },

  async snackbar(cell, s) {
    await wait(300, s);
    await press(cell, cell.querySelector('[data-demo="archive"]'), s);
    await wait(1900, s);
    const action = cell.querySelector('.dt-snackbar-action');
    if (action) await press(cell, action, s);
    await wait(2600, s);
  },

  async progress(cell, s) {
    const api = progress.get(cell.querySelector('.dt-progress'));
    api.reset();
    await wait(500, s);
    for (const v of [9, 22, 38, 51, 67, 80, 93, 100]) {
      api.value = v;
      await wait(420, s);
    }
    await wait(1800, s);
  },

  async 'icon-button'(cell, s) {
    const refresh = cell.querySelector('[data-demo="refresh"]');
    await wait(300, s);
    await press(cell, refresh, s);              // spins while the stock refresh runs
    await wait(1900, s);
    for (const b of cell.querySelectorAll('.dt-icon-button:not(:disabled):not([data-demo])')) await hover(b, s, 650);
    await wait(400, s);
  },

  async 'toggle-button'(cell, s) {
    const btns = [...cell.querySelectorAll('.dt-toggle-button')];
    for (const i of [1, 2, 0, 1, 0, 2]) {
      await wait(350, s);
      await press(cell, btns[i], s);
      await wait(550, s);
    }
  },

  async 'button-group'(cell, s) {
    const next = cell.querySelector('[data-demo="next"]'), prev = cell.querySelector('[data-demo="prev"]');
    for (const b of [next, next, prev, prev]) {
      await wait(400, s);
      await press(cell, b, s);
      await wait(700, s);
    }
  },

  async 'split-button'(cell, s) {
    const el = cell.querySelector('.dt-split-button');
    const api = splitButton.get(el);
    api.close({ focus: false });
    await wait(300, s);
    await press(cell, el.querySelector('.dt-split-toggle'), s);
    await wait(900, s);
    await press(cell, el.querySelector('[data-value="draft"]'), s);
    await wait(1300, s);
    await press(cell, el.querySelector('.dt-split-main'), s);   // load → success
    await wait(2900, s);
  },

  async segmented(cell, s) {
    const radios = [...cell.querySelectorAll('.dt-segment-input')];
    for (const i of [2, 3, 0, 1]) {
      await wait(450, s);
      await press(cell, radios[i], s, { mark: radios[i].closest('.dt-segment') });
      await wait(700, s);
    }
  },

  async fab(cell, s) {
    const el = cell.querySelector('.dt-fab');
    const api = fab.get(el);
    api.hidden = false;
    await wait(400, s);
    await press(cell, el, s);
    await wait(1100, s);
    api.hidden = true;                          // pops out …
    await wait(1100, s);
    api.hidden = false;                         // … and back
    await wait(900, s);
    await press(cell, el, s);
    await wait(900, s);
  },

  async 'fab-extended'(cell, s) {
    const scroller = cell.querySelector('.sc-scroll');
    await wait(400, s);
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });   // scrolling down collapses it
    await wait(1800, s);
    scroller.scrollTo({ top: 0, behavior: 'smooth' });                      // scrolling up brings the label back
    await wait(1800, s);
  },

  async 'fab-menu'(cell, s) {
    const el = cell.querySelector('.dt-fab-menu');
    const api = fabMenu.get(el);
    api.close();
    await wait(400, s);
    await press(cell, el.querySelector(':scope > .dt-fab'), s);
    await wait(1300, s);
    await press(cell, el.querySelector('[data-value="order"]'), s, { mark: el.querySelector('[data-value="order"] .dt-fab-menu-icon') });
    await wait(1400, s);
  },

  async 'copy-button'(cell, s) {
    const [a, b] = cell.querySelectorAll('.dt-copy-button');
    await wait(400, s);
    await press(cell, a, s);                    // scripted click: the page cancels dt-copy, so the clipboard is untouched
    await wait(2100, s);
    await press(cell, b, s);
    await wait(2100, s);
  },

  async link(cell, s) {
    for (const a of cell.querySelectorAll('.dt-link')) {
      await wait(300, s);
      await hover(a, s, 1100);
    }
    await wait(400, s);
  },

  async toolbar(cell, s) {
    const q = (sel) => cell.querySelector(sel);
    for (const t of cell.querySelectorAll('[data-format]')) toggleButton.get(t).pressed = false;
    toggleButton.get(q('[data-align="start"]')).pressed = true;
    for (const sel of ['[data-format="bold"]', '[data-format="italic"]', '[data-align="center"]', '[data-align="end"]', '[data-align="start"]', '[data-format="italic"]']) {
      await wait(400, s);
      await press(cell, q(sel), s);
      await wait(550, s);
    }
    await wait(500, s);
  },

  async textarea(cell, s) {
    const f = cell.querySelector('.dt-field');
    const api = field.get(f);
    api.value = '';
    try {
      f.dataset.force = 'focus';
      await wait(300, s);
      await type(api.input, '請放一樓管理室，', s);
      await type(api.input, '\n週六下午 2 點後再送，謝謝！', s);   // the box grows a line
      await wait(1600, s);
    } finally { f.removeAttribute('data-force'); }
    api.value = '';
    await wait(500, s);
  },

  async password(cell, s) {
    const f = cell.querySelector('.dt-password');
    const input = f.querySelector('.dt-field-input');
    const reveal = f.querySelector('.dt-password-reveal');
    password.get(f).visible = false;
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    try {
      f.dataset.force = 'focus';
      await wait(300, s);
      await type(input, 'spring', s);          // weak
      await wait(900, s);
      await type(input, 'Time2026!', s);       // very strong
      await wait(900, s);
      await press(cell, reveal, s);
      await wait(1300, s);
      await press(cell, reveal, s);
      await wait(500, s);
    } finally { f.removeAttribute('data-force'); }
  },

  async number(cell, s) {
    const f = cell.querySelector('.dt-number');
    number.get(f).value = 2;
    const [minus, plus] = f.querySelectorAll('.dt-number-step');
    for (const b of [plus, plus, plus, minus]) {
      await wait(450, s);
      await press(cell, b, s);
      await wait(400, s);
    }
    await wait(600, s);
  },

  async search(cell, s) {
    const form = cell.querySelector('.dt-search');
    const input = form.querySelector('.dt-field-input');
    field.get(form).value = '';
    await wait(300, s);
    await type(input, '布', s);                  // suggestions open, the match is marked
    await wait(900, s);
    for (const k of ['ArrowDown', 'ArrowDown']) { key(input, k); await wait(450, s); }
    key(input, 'Enter');
    await wait(1600, s);
  },

  async combobox(cell, s) {
    const el = cell.querySelector('.dt-combobox');
    const api = combobox.get(el);
    api.input.value = ''; api.selected = null; api.hidden.value = ''; api.syncField();
    await wait(300, s);
    await type(api.input, '台', s);
    await wait(800, s);
    for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown']) { key(api.input, k); await wait(380, s); }
    key(api.input, 'Enter');
    await wait(1500, s);
  },

  async 'tag-input'(cell, s) {
    const el = cell.querySelector('.dt-tag-input');
    const api = tagInput.get(el);
    for (const c of api.chips) if (!['handmade', 'eco'].includes(c.dataset.value)) c.remove();
    for (const v of ['handmade', 'eco']) api.add(v);
    api.input.value = '';
    await wait(400, s);
    await type(api.input, '送', s);
    await wait(700, s);
    for (const k of ['ArrowDown', 'ArrowDown']) { key(api.input, k); await wait(400, s); }
    key(api.input, 'Enter');                       // 送禮推薦 joins as a chip
    await wait(1100, s);
    const first = api.chips[0]?.querySelector('.dt-chip-remove');
    if (first) await press(cell, first, s);         // and one leaves
    await wait(1200, s);
  },

  async chip(cell, s) {
    const chips = [...cell.querySelectorAll('.dt-chip[aria-pressed]')];
    chips.forEach((c, i) => { chip.get(c).pressed = i === 0; });
    for (const i of [1, 2, 0, 1]) {
      await wait(450, s);
      await press(cell, chips[i], s);
      await wait(450, s);
    }
    await wait(500, s);
  },

  async slider(cell, s) {
    const el = cell.querySelector('.dt-slider');
    const api = slider.get(el);
    api.value = 12000;
    const drag = async (to) => {
      while (api.value !== to) {
        api.input.value = String(api.value + (to > api.value ? 1000 : -1000));
        api.input.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(80, s);
      }
    };
    try {
      el.dataset.force = 'pressed';                 // the bubble shows while "dragging"
      await wait(300, s);
      await drag(24000);
      await wait(500, s);
      await drag(9000);
      await wait(600, s);
    } finally { el.removeAttribute('data-force'); }
    await wait(500, s);
  },

  async 'range-slider'(cell, s) {
    const el = cell.querySelector('.dt-range');
    const api = rangeSlider.get(el);
    api.low = 800; api.high = 3200;
    const move = async (input, to) => {
      while (Number(input.value) !== to) {
        input.value = String(Number(input.value) + (to > Number(input.value) ? 100 : -100));
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(55, s);
      }
    };
    await wait(300, s);
    await move(api.lo, 1600);
    await wait(400, s);
    await move(api.hi, 4300);
    await wait(500, s);
    await move(api.lo, 800);
    await move(api.hi, 3200);
    await wait(500, s);
  },

  async rating(cell, s) {
    const el = cell.querySelector('fieldset.dt-rating');
    rating.get(el).value = 0;
    const inputs = [...el.querySelectorAll('.dt-rating-input')];
    for (const i of [3, 4, 2]) {
      await wait(500, s);
      await press(cell, inputs[i], s, { mark: inputs[i].closest('.dt-rating-star') });
      await wait(700, s);
    }
  },

  async otp(cell, s) {
    const el = cell.querySelector('.dt-otp');
    const api = otp.get(el);
    api.clear();
    try {
      el.setAttribute('data-focus', '');               // shows the active cell and caret without taking focus
      await wait(400, s);
      await type(api.input, '135790', s);             // wrong code → shake + message
      await wait(1700, s);
      api.clear();
      await wait(300, s);
      await type(api.input, '246810', s);             // right code → success
      await wait(1700, s);
    } finally { el.removeAttribute('data-focus'); }
  },

  async calendar(cell, s) {
    const el = cell.querySelector('.dt-calendar');
    const api = calendar.get(el);
    api.show(api.today);
    const day = (d) => el.querySelector(`[data-date="${calendar.iso(d)}"]`);
    await wait(400, s);
    const soon = calendar.addDays(api.today, 2);
    if (!day(soon)) { await press(cell, el.querySelector('[data-nav="1"]'), s); await wait(600, s); }
    await press(cell, day(soon), s);
    await wait(1000, s);
    await press(cell, el.querySelector('[data-nav="1"]'), s);   // next month slides in
    await wait(900, s);
    await press(cell, el.querySelector('[data-nav="-1"]'), s);
    await wait(900, s);
  },

  async 'date-picker'(cell, s) {
    const el = cell.querySelector('.dt-date-picker');
    const api = datePicker.get(el);
    api.popover.close({ focus: false });
    await wait(400, s);
    await press(cell, el.querySelector('.dt-picker-toggle'), s);   // scripted click: opens without taking focus
    await wait(900, s);
    const target = calendar.addDays(api.calendar.today, 4);
    if (!api.popover.el.querySelector(`[data-date="${calendar.iso(target)}"]`)) { await press(cell, api.popover.el.querySelector('[data-nav="1"]'), s); await wait(600, s); }
    await press(cell, api.popover.el.querySelector(`[data-date="${calendar.iso(target)}"]`), s);
    await wait(1600, s);
  },

  async 'date-range'(cell, s) {
    const el = cell.querySelector('.dt-date-range');
    const api = dateRange.get(el);
    api.popover.close({ focus: false });
    await wait(400, s);
    await press(cell, el.querySelector('.dt-picker-toggle'), s);
    await wait(900, s);
    await press(cell, api.popover.el.querySelector('[data-preset="7"]'), s);   // band fills in
    await wait(1400, s);
    await press(cell, api.popover.el.querySelector('[data-act="done"]'), s);
    await wait(1200, s);
  },

  async 'time-picker'(cell, s) {
    const el = cell.querySelector('.dt-time-picker');
    const api = timePicker.get(el);
    api.pick('14:30', { silent: true });
    api.input.value = '';
    await wait(400, s);
    await type(api.input, '16', s);
    await wait(700, s);
    for (const k of ['ArrowDown', 'ArrowDown']) { key(api.input, k); await wait(400, s); }
    key(api.input, 'Enter');
    await wait(1500, s);
  },

  async 'color-picker'(cell, s) {
    const el = cell.querySelector('.dt-color');
    const api = colorPicker.get(el);
    api.value = '#2B4BFF';
    const radios = [...el.querySelectorAll('.dt-color-input')];
    for (const i of [2, 3]) {
      await wait(500, s);
      await press(cell, radios[i], s, { mark: radios[i].closest('.dt-color-swatch') });
      await wait(600, s);
    }
    const hex = el.querySelector('.dt-color-hex .dt-field-input');
    hex.value = '';
    await wait(300, s);
    await type(hex, '7A5CFF', s);                      // a custom colour → the custom swatch takes it
    hex.dispatchEvent(new Event('change', { bubbles: true }));
    await wait(1500, s);
  },

  async upload(cell, s) {
    const el = cell.querySelector('.dt-upload');
    const api = upload.get(el);
    for (const f of api.files) api.remove(f.id);
    await wait(500, s);
    const dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array(2_400_000)], 'IMG_2041.jpg', { type: 'image/jpeg' }));
    dt.items.add(new File([new Uint8Array(820_000)], '出貨單掃描.pdf', { type: 'application/pdf' }));
    dt.items.add(new File([new Uint8Array(150_000)], '包裝說明.zip', { type: 'application/zip' }));
    const zone = el.querySelector('.dt-upload-zone');
    zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: dt }));
    await wait(700, s);                                // the zone lights up while "dragging"
    zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    await wait(3200, s);
    const retry = el.querySelector('[data-act="retry"]');
    if (retry) await press(cell, retry, s);
    await wait(2400, s);
  },

  async form(cell, s) {
    const f = cell.querySelector('.dt-form');
    f.reset();
    for (const fe of f.querySelectorAll('.dt-field')) field.get(fe)?.clearError();
    f.querySelector('.dt-form-summary').hidden = true;
    const submit = f.querySelector('[type="submit"]');
    const input = (n) => f.querySelector(`[name="${n}"]`);
    await wait(400, s);
    await press(cell, submit, s);                     // empty → errors on fields + summary
    await wait(1600, s);
    await type(input('name'), '林小青', s);
    await type(input('phone'), '0912345678', s);
    await wait(500, s);
    await press(cell, submit, s);                     // only the address is left
    await wait(1200, s);
    await type(input('address'), '台北市大同區迪化街一段 32 號', s);
    await press(cell, submit, s);                     // valid → load → success
    await wait(2600, s);
  },
};

/* ── players ── */
const players = [...document.querySelectorAll('[data-scene]')]
  .filter((cell) => scenes[cell.dataset.scene])
  .map((cell, i) => ({ cell, scene: scenes[cell.dataset.scene], visible: false, held: false, resumed: false, running: null, startedAt: 0, readyAt: i * 150, resumeTimer: 0 }));

let lastStart = -Infinity;

function stop(p) {
  p.running?.abort(new DOMException('paused', 'AbortError'));
  p.running = null;
}

function start(p) {
  const ctrl = new AbortController();
  p.running = ctrl;
  p.cell.dataset.playing = '';
  p.scene(p.cell, ctrl.signal)
    .catch((e) => { if (e?.name !== 'AbortError') console.error(e); })
    .finally(() => {
      if (p.running === ctrl) p.running = null;
      delete p.cell.dataset.playing;
      p.readyAt = performance.now() + 1600 + Math.random() * 1600;
    });
}

function tick() {
  if (reduce.matches || document.hidden || !toggle?.checked) { players.forEach(stop); return; }
  const now = performance.now();
  const onScreen = players.filter((p) => p.visible && !p.cell.closest('[hidden]'));
  const max = Math.max(1, Math.floor(onScreen.length / 3));
  if (now - lastStart < START_GAP) return;
  const ready = onScreen
    .filter((p) => !p.running && !p.held && now >= p.readyAt)
    .sort((a, b) => (b.resumed - a.resumed) || (a.readyAt - b.readyAt));
  const next = ready[0];
  if (!next) return;
  const running = players.filter((p) => p.running).sort((a, b) => a.startedAt - b.startedAt);
  if (running.length >= max) {
    if (!next.resumed) return;
    stop(running[0]);                 // a cell the person just left resumes on time; the oldest round yields
  }
  next.resumed = false;
  next.startedAt = now;
  lastStart = now;
  start(next);
}

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const p = players.find((x) => x.cell === e.target);
    p.visible = e.isIntersecting;
    if (!p.visible) stop(p);
  }
}, { threshold: 0.35 });

for (const p of players) {
  io.observe(p.cell);
  const hold = () => { clearTimeout(p.resumeTimer); p.held = true; stop(p); };
  const release = () => {
    clearTimeout(p.resumeTimer);
    p.resumeTimer = setTimeout(() => {
      if (p.cell.matches(':hover') || p.cell.contains(document.activeElement)) return;
      p.held = false;
      p.resumed = true;
      p.readyAt = performance.now();
    }, RESUME_AFTER);
  };
  p.cell.addEventListener('pointerenter', hold);
  p.cell.addEventListener('pointerdown', hold);
  p.cell.addEventListener('focusin', hold);
  p.cell.addEventListener('pointerleave', release);
  p.cell.addEventListener('focusout', (e) => { if (!p.cell.contains(e.relatedTarget)) release(); });
}

setInterval(tick, 100);
reduce.addEventListener('change', () => { if (reduce.matches) players.forEach(stop); });
toggle?.addEventListener('change', () => { if (!toggle.checked) players.forEach(stop); });
