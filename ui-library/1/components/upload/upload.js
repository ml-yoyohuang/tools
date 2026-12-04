// dt-upload — collects files from click, keyboard (Enter / Space on the zone), drag-and-drop and paste,
// checks accept / data-max-size (MB) / data-max-files, and lists them. Uploading is the host's job:
// listen for `dt-files` { files: [{ id, file }] } and report back with setProgress / done / fail.
// A failed file gets a retry button (dt-retry { id }); a listed file can be removed (dt-remove { id }).
// API: get(el).setProgress(id, %) · .done(id) · .fail(id, message) · .remove(id) · .files
// Depends on: icon-button, progress.

import { DtProgress } from '../progress/progress.js';

const instances = new WeakMap();
let uid = 0;
const FILE = '<svg class="dt-upload-file" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>';
const IMAGE = '<svg class="dt-upload-file" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="M4 16l5-5 4 4 2-2 5 5"/><circle cx="15.5" cy="9" r="1.5"/></svg>';
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
const RETRY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L20 9.5"/><path d="M20 4v5.5h-5.5"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const ALERT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17v.5"/></svg>';

export const formatSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

function ms(el, name, fallback) {
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

export class DtUpload {
  constructor(el) {
    this.el = el;
    this.zone = el.querySelector('.dt-upload-zone');
    this.input = el.querySelector('.dt-upload-input');
    this.list = el.querySelector('.dt-upload-list') || el.appendChild(Object.assign(document.createElement('ul'), { className: 'dt-upload-list' }));
    this.list.setAttribute('aria-label', '已選檔案');
    this.items = new Map();
    this.maxSize = Number(el.dataset.maxSize) || Infinity;
    this.maxFiles = Number(el.dataset.maxFiles) || Infinity;
    this.sr = document.createElement('span');
    this.sr.className = 'dt-upload-input';
    this.sr.setAttribute('aria-live', 'polite');
    el.append(this.sr);

    this.input.addEventListener('change', () => { this.add([...this.input.files]); this.input.value = ''; });
    let depth = 0;
    this.zone.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; this.zone.setAttribute('data-drag', ''); });
    this.zone.addEventListener('dragover', (e) => { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; });
    this.zone.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; this.zone.removeAttribute('data-drag'); } });
    this.zone.addEventListener('drop', (e) => {
      e.preventDefault();
      depth = 0;
      this.zone.removeAttribute('data-drag');
      if (!this.input.disabled) this.add([...(e.dataTransfer?.files || [])]);
    });
    this.zone.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); this.add(f); } });
    this.list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const id = b.closest('.dt-upload-item').dataset.id;
      if (b.dataset.act === 'remove') this.remove(id);
      if (b.dataset.act === 'retry') { this.reset(id); this.el.dispatchEvent(new CustomEvent('dt-retry', { bubbles: true, detail: { id } })); }
    });
  }

  get files() { return [...this.items.values()].map((it) => ({ id: it.id, file: it.file, state: it.el.dataset.state })); }

  accepts(file) {
    const accept = (this.input.accept || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!accept.length) return true;
    const name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
    return accept.some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
  }

  add(files) {
    const added = [];
    for (const file of files) {
      if (this.items.size >= this.maxFiles) { this.say(`最多 ${this.maxFiles} 個檔案，「${file.name}」沒有加入`); break; }
      const id = `f${++uid}`;
      const li = document.createElement('li');
      li.className = 'dt-upload-item';
      li.dataset.id = id;
      li.setAttribute('data-entering', '');
      li.addEventListener('animationend', () => li.removeAttribute('data-entering'), { once: true });
      li.innerHTML = `${(file.type || '').startsWith('image/') ? IMAGE : FILE}
        <div class="dt-upload-meta"><span class="dt-upload-name"></span><span class="dt-upload-status"></span></div>
        <div class="dt-upload-actions"><button class="dt-icon-button" data-size="sm" type="button" data-act="remove">${X}</button></div>
        <div class="dt-progress" data-size="sm" data-value="0"><div class="dt-progress-track"></div></div>`;
      li.querySelector('.dt-upload-name').textContent = file.name;
      li.querySelector('[data-act]').setAttribute('aria-label', `移除「${file.name}」`);
      const track = li.querySelector('.dt-progress-track');
      track.setAttribute('aria-label', `「${file.name}」上傳進度`);
      this.list.append(li);
      const item = { id, file, el: li, progress: new DtProgress(li.querySelector('.dt-progress')) };
      this.items.set(id, item);
      const problem = !this.accepts(file) ? '檔案類型不支援' : (file.size > this.maxSize * 1024 * 1024 ? `超過 ${this.maxSize} MB` : '');
      if (problem) this.fail(id, problem, { retry: false });
      else { this.status(id, `${formatSize(file.size)}・等待上傳`); li.dataset.state = 'waiting'; added.push({ id, file }); }
    }
    if (added.length) {
      this.say(`已加入 ${added.length} 個檔案`);
      this.el.dispatchEvent(new CustomEvent('dt-files', { bubbles: true, detail: { files: added } }));
    }
  }

  status(id, html) { const s = this.items.get(id)?.el.querySelector('.dt-upload-status'); if (s) s.innerHTML = html; }

  setProgress(id, pct) {
    const it = this.items.get(id);
    if (!it) return;
    it.el.dataset.state = 'uploading';
    it.progress.value = Math.min(99, pct);
    this.status(id, `${formatSize(it.file.size)}・${Math.round(Math.min(99, pct))}%`);
  }

  done(id) {
    const it = this.items.get(id);
    if (!it) return;
    it.el.dataset.state = 'done';
    it.progress.value = 100;
    this.status(id, `${CHECK}<span>已上傳</span>`);
    this.say(`「${it.file.name}」上傳完成`);
  }

  fail(id, message, { retry = true } = {}) {
    const it = this.items.get(id);
    if (!it) return;
    it.el.dataset.state = 'error';
    it.progress.error();
    this.status(id, `${ALERT}<span></span>`);
    it.el.querySelector('.dt-upload-status span').textContent = message;
    if (retry && !it.el.querySelector('[data-act="retry"]')) {
      it.el.querySelector('[data-act="remove"]').insertAdjacentHTML('beforebegin', `<button class="dt-icon-button" data-size="sm" type="button" data-act="retry" aria-label="重新上傳「${it.file.name.replace(/"/g, '')}」">${RETRY}</button>`);
    }
    this.say(`「${it.file.name}」${message}`);
  }

  reset(id) {
    const it = this.items.get(id);
    if (!it) return;
    const retry = it.el.querySelector('[data-act="retry"]');
    if (retry && retry === document.activeElement) it.el.querySelector('[data-act="remove"]')?.focus({ preventScroll: true });   // keep focus on this file
    retry?.remove();
    it.progress.reset();
    it.el.dataset.state = 'waiting';
    this.status(id, `${formatSize(it.file.size)}・等待上傳`);
  }

  remove(id) {
    const it = this.items.get(id);
    if (!it) return;
    const hadFocus = it.el.contains(document.activeElement);
    const next = it.el.nextElementSibling || it.el.previousElementSibling;
    it.el.setAttribute('data-leaving', '');
    it.el.inert = true;
    this.items.delete(id);
    if (hadFocus) (next?.querySelector('[data-act="remove"]') || this.input).focus({ preventScroll: true });
    setTimeout(() => it.el.remove(), ms(this.el, '--dt-move-base', 240));
    this.say(`已移除「${it.file.name}」`);
    this.el.dispatchEvent(new CustomEvent('dt-remove', { bubbles: true, detail: { id } }));
  }

  say(text) { this.sr.textContent = text; }
}

export function upgrade(root = document) {
  for (const el of root.querySelectorAll('.dt-upload')) {
    if (!instances.has(el) && el.querySelector('.dt-upload-input')) instances.set(el, new DtUpload(el));
  }
}

export const get = (el) => instances.get(el);
