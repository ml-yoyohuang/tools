import { get } from './components.js';

// The base wall's visibility / stagger / hold model, with a new abort-safe scheduler.
// A scene has synchronous snapshot / restore functions: manual input never inherits demo values.
export function createAutoplay({ syncCheckbox, setProgressStatus }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('#autoplay');
  const status = document.querySelector('#play-status');
  let enabled = !reduce.matches;
  let lastStart = -Infinity;
  const wait = (ms, signal) => new Promise((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const done = () => { signal.removeEventListener('abort', abort); resolve(); };
    const timer = setTimeout(done, ms);
    const abort = () => { clearTimeout(timer); reject(signal.reason); };
    signal.addEventListener('abort', abort, { once: true });
  });
  const pause = () => new DOMException('Scene paused', 'AbortError');
  const q = (cell, selector) => cell.querySelector(selector);
  const qa = (cell, selector) => [...cell.querySelectorAll(selector)];
  const change = input => input.dispatchEvent(new Event('change', { bubbles: true }));
  const inputValues = cell => qa(cell, 'input').map(input => ({ input, checked: input.checked, indeterminate: input.indeterminate, value: input.value }));
  const restoreValues = values => values.forEach(({ input, checked, indeterminate, value }) => {
    input.checked = checked; input.indeterminate = indeterminate; input.value = value;
    const api = get(input.closest('.ml-slider, .ml-dial'));
    api?.sync();
  });
  const scenes = {
    button: { async run(cell, signal) {
      const button = q(cell, '[data-save-specimen]');
      button.dataset.demoState = 'hover'; await wait(700, signal);
      button.dataset.demoState = 'pressed'; await wait(180, signal);
      delete button.dataset.demoState; await wait(800, signal);
    }, restore(cell) { q(cell, '[data-save-specimen]').removeAttribute('data-demo-state'); } },
    icon: { snapshot(cell) { return qa(cell, '.ml-icon-button[aria-pressed]').map(el => [el, el.getAttribute('aria-pressed')]); }, async run(cell, signal) {
      const controls = qa(cell, '.ml-icon-button[aria-pressed]:not([data-play-control])');
      for (const control of controls.slice(0, 2)) { control.click(); await wait(900, signal); }
    }, restore(cell, values) { values.forEach(([el, value]) => el.setAttribute('aria-pressed', value)); } },
    checkbox: { snapshot: inputValues, async run(cell, signal) {
      q(cell, '#check-devices').click(); await wait(1000, signal);
      q(cell, '#check-presets').click(); await wait(1100, signal);
    }, restore(cell, values) { restoreValues(values); syncCheckbox(); } },
    radio: { snapshot: inputValues, async run(cell, signal) {
      q(cell, '#radio-detail').click(); await wait(1000, signal);
      q(cell, '#radio-economy').click(); await wait(1000, signal);
    }, restore(cell, values) { restoreValues(values); } },
    switch: { snapshot: inputValues, async run(cell, signal) {
      const input = q(cell, '#switch-normal'); input.click(); await wait(1200, signal); input.click(); await wait(650, signal);
    }, restore(cell, values) { restoreValues(values); } },
    slider: { snapshot: inputValues, async run(cell, signal) {
      const api = get(q(cell, '.ml-slider'));
      for (const value of [68, 73, 78, 83, 87, 91]) { api.value = value; await wait(140, signal); }
      await wait(950, signal);
      for (const value of [86, 80, 73, 64]) { api.value = value; await wait(140, signal); }
      await wait(700, signal);
    }, restore(cell, values) { restoreValues(values); } },
    dial: { snapshot: inputValues, async run(cell, signal) {
      const api = get(q(cell, '.ml-dial'));
      for (const value of [68, 74, 80, 85]) { api.value = value; await wait(180, signal); }
      await wait(950, signal); api.value = 64; await wait(850, signal);
    }, restore(cell, values) { restoreValues(values); } },
    field: { snapshot(cell) { return q(cell, '#field-name').closest('.ml-field').hasAttribute('data-preview-focus'); }, async run(cell, signal) {
      q(cell, '#field-name').closest('.ml-field').setAttribute('data-preview-focus', ''); await wait(1400, signal);
    }, restore(cell, hadFocus) { q(cell, '#field-name').closest('.ml-field').toggleAttribute('data-preview-focus', hadFocus); } },
    select: { snapshot(cell) { return get(q(cell, '.ml-select')).value; }, async run(cell, signal) {
      const api = get(q(cell, '.ml-select')); api.open(); await wait(800, signal); api.setActive(1); await wait(750, signal); api.select(1); api.close(); await wait(1000, signal);
    }, restore(cell, value) { const api = get(q(cell, '.ml-select')); api.close(); api.value = value; } },
    tabs: { snapshot(cell) { return get(q(cell, '.ml-segments')).index; }, async run(cell, signal) {
      const api = get(q(cell, '.ml-segments')); api.select(1); await wait(1200, signal); api.select(2); await wait(1200, signal);
    }, restore(cell, index) { get(q(cell, '.ml-segments')).select(index, false); } },
    progress: { snapshot(cell) { return { value: get(q(cell, '.ml-progress')).value, text: q(cell, '[data-progress-status]').textContent }; }, async run(cell, signal) {
      const api = get(q(cell, '.ml-progress')); setProgressStatus('校準中');
      for (const value of [46, 54, 63, 71, 80, 89, 100]) { api.value = value; await wait(210, signal); }
      setProgressStatus('校準完成'); await wait(1200, signal);
    }, restore(cell, state) { get(q(cell, '.ml-progress')).value = state.value; setProgressStatus(state.text); } },
    dialog: { async run(cell, signal) {
      const dialog = q(cell, '#specimen-dialog');
      dialog.removeAttribute('open'); await wait(650, signal);
      dialog.setAttribute('open', ''); await wait(1600, signal);
    }, restore(cell) { const dialog = q(cell, '#specimen-dialog'); if (dialog.hasAttribute('data-preview')) dialog.setAttribute('open', ''); } },
    card: { snapshot(cell) { return qa(cell, '[data-card-apply]').map(el => [el, el.getAttribute('aria-pressed'), el.innerHTML]); }, async run(cell, signal) {
      q(cell, '[data-card-apply]').click(); await wait(1500, signal);
    }, restore(cell, values) { values.forEach(([el, pressed, html]) => { el.setAttribute('aria-pressed', pressed); el.innerHTML = html; }); } },
  };
  const players = qa(document, '[data-scene]').map((cell, i) => ({ cell, scene: scenes[cell.dataset.scene], visible: false, hover: false, focused: false, touchedUntil: 0, readyAt: performance.now() + 900 + i * 370, controller: null }));
  const stop = player => {
    if (!player.controller) return;
    const controller = player.controller;
    player.controller = null;
    controller.abort(pause());
    player.scene.restore?.(player.cell, player.snapshot);
    delete player.cell.dataset.playing;
    player.readyAt = performance.now() + 4000;
  };
  const stopAll = () => players.forEach(stop);
  const start = player => {
    const controller = new AbortController();
    player.snapshot = player.scene.snapshot?.(player.cell);
    player.controller = controller;
    player.cell.dataset.playing = '';
    player.scene.run(player.cell, controller.signal).catch(error => { if (error.name !== 'AbortError') console.error(error); }).finally(() => {
      if (player.controller !== controller) return;
      player.scene.restore?.(player.cell, player.snapshot);
      player.controller = null;
      delete player.cell.dataset.playing;
      player.readyAt = performance.now() + 3600 + Math.random() * 1800;
    });
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const player = players.find(player => player.cell === entry.target);
      player.visible = entry.isIntersecting;
      if (!player.visible) stop(player);
    }
  }, { threshold: .3 });
  for (const player of players) {
    observer.observe(player.cell);
    player.cell.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') { player.hover = true; stop(player); } });
    player.cell.addEventListener('pointerleave', () => { player.hover = false; player.readyAt = performance.now() + 4000; });
    // Capture phase restores the pre-scene value before the user's default click runs.
    player.cell.addEventListener('pointerdown', () => { stop(player); player.touchedUntil = performance.now() + 4000; }, true);
    player.cell.addEventListener('focusin', event => { if (event.isTrusted) { stop(player); player.focused = true; } });
    player.cell.addEventListener('focusout', event => { if (!player.cell.contains(event.relatedTarget)) { player.focused = false; player.readyAt = performance.now() + 4000; } });
  }
  function updateControl() {
    toggle.disabled = reduce.matches;
    toggle.setAttribute('aria-pressed', String(enabled && !reduce.matches));
    toggle.innerHTML = `${enabled && !reduce.matches ? '<svg class="ml-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><span>暫停播放</span>' : '<svg class="ml-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m9 5 10 7-10 7Z"/></svg><span>恢復播放</span>'}`;
    status.textContent = reduce.matches ? '依系統設定減少動態' : enabled ? '微互動自動播放中' : '已暫停 · 可以手動操作';
    document.body.toggleAttribute('data-autoplay-paused', !enabled || reduce.matches);
  }
  toggle.addEventListener('click', () => { enabled = !enabled; if (!enabled) stopAll(); updateControl(); });
  reduce.addEventListener('change', () => { if (reduce.matches) { enabled = false; stopAll(); } updateControl(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });
  setInterval(() => {
    if (!enabled || reduce.matches || document.hidden || document.querySelector('dialog:modal')) { stopAll(); return; }
    const now = performance.now();
    const visible = players.filter(player => player.visible);
    if (now - lastStart < 800 || players.filter(player => player.controller).length >= Math.max(1, Math.floor(visible.length / 3))) return;
    const next = visible.filter(player => !player.controller && !player.hover && !player.focused && now > player.touchedUntil && now >= player.readyAt).sort((a, b) => a.readyAt - b.readyAt)[0];
    if (next) { lastStart = now; start(next); }
  }, 150);
  updateControl();
  return { stopAll, players };
}
