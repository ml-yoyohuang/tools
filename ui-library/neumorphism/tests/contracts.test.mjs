import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { button, field, radio, checkbox, selectControl, segments, card, escapeHTML } from '../components.js';
import { createAutoplay } from '../autoplay.js';

let passed = 0;
async function test(name, run) {
  try { await run(); passed++; console.log(`PASS ${name}`); }
  catch (error) { console.error(`FAIL ${name}`); throw error; }
}

await test('Saved user text cannot create markup or break out of input values', () => {
  const hostile = '\"><img src=x onerror=alert(1)>';
  assert(!field('test', 'Name', { value: hostile }).includes('<img'));
  assert(!card('test', { title: hostile, description: hostile }).includes('<img'));
  assert.equal(escapeHTML('<&\"\''), '&lt;&amp;&quot;&#39;');
});

await test('Interactive renderers preserve native form and keyboard semantics', () => {
  assert.match(button('Disabled', { disabled: true }), /\sdisabled/);
  assert.match(checkbox('parent', 'All', { mixed: true }), /type="checkbox".*data-indeterminate/);
  assert.match(radio('r', 'One', { name: 'group', value: 'one' }), /type="radio".*name="group"/);
  assert.match(selectControl('s', 'Output', [{ value: 'x', label: 'One' }]), /<select id="s" name="s"/);
  assert.match(segments('t', 'Modes', [{ label: 'One', content: 'Content' }]), /aria-controls="t-panel-0"/);
});

// Narrow fake environment: exercise cancellation and motion preferences without a DOM library.
function schedulerEnvironment({ reduced = false, sceneCount = 4 } = {}) {
  const original = Object.fromEntries(['document', 'matchMedia', 'IntersectionObserver', 'setInterval', 'performance', 'DOMException'].map(key => [key, globalThis[key]]));
  let now = 0, tick;
  const listeners = new Map();
  const element = () => ({
    dataset: {}, attributes: new Map(), listeners: new Map(),
    addEventListener(type, listener) { this.listeners.set(type, listener); },
    setAttribute(key, value) { this.attributes.set(key, value); },
    removeAttribute(key) { this.attributes.delete(key); if (key === 'data-demo-state') delete this.dataset.demoState; },
    toggleAttribute(key, value) { if (value) this.attributes.set(key, ''); else this.attributes.delete(key); },
  });
  const toggle = element(), status = element(), body = element();
  const cells = Array.from({ length: sceneCount }, () => {
    const control = element();
    const cell = element();
    cell.dataset.scene = 'button';
    cell.querySelector = () => control;
    cell.control = control;
    cell.contains = () => false;
    return cell;
  });
  const media = { matches: reduced, addEventListener(type, listener) { listeners.set(`media-${type}`, listener); } };
  const doc = {
    hidden: false, body,
    querySelector(selector) { return selector === '#autoplay' ? toggle : selector === '#play-status' ? status : null; },
    querySelectorAll() { return cells; },
    addEventListener(type, listener) { listeners.set(type, listener); },
  };
  globalThis.document = doc;
  globalThis.matchMedia = () => media;
  globalThis.IntersectionObserver = class { constructor(callback) { this.callback = callback; } observe(target) { this.callback([{ target, isIntersecting: true }]); } };
  globalThis.setInterval = callback => { tick = callback; };
  globalThis.performance = { now: () => now };
  globalThis.DOMException ||= class extends Error { constructor(message, name) { super(message); this.name = name; } };
  const controller = createAutoplay({ syncCheckbox() {}, setProgressStatus() {} });
  return {
    cells, toggle, status, doc, media, listeners, controller,
    advance(ms) { now += ms; tick(); },
    async cleanup() {
      controller.stopAll();
      await Promise.resolve(); await Promise.resolve();
      for (const [key, value] of Object.entries(original)) {
        if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
      }
    },
  };
}

await test('A manual pointer gesture cancels a scene and restores before the click', async () => {
  const env = schedulerEnvironment();
  try {
    env.advance(5000);
    assert.equal(env.controller.players.filter(p => p.controller).length, 1);
    assert.equal(env.cells[0].control.dataset.demoState, 'hover');
    env.cells[0].listeners.get('pointerdown')();
    assert.equal(env.cells[0].control.dataset.demoState, undefined);
    assert.equal(env.controller.players[0].controller, null);
    assert(env.controller.players[0].touchedUntil > 5000);
  } finally { await env.cleanup(); }
});

await test('Global pause restores scenes synchronously and enforces concurrency limits', async () => {
  const env = schedulerEnvironment({ sceneCount: 6 });
  try {
    env.advance(5000); env.advance(900); env.advance(900);
    assert.equal(env.controller.players.filter(p => p.controller).length, 2);
    env.toggle.listeners.get('click')();
    assert.equal(env.controller.players.filter(p => p.controller).length, 0);
    assert.equal(env.toggle.attributes.get('aria-pressed'), 'false');
    env.advance(10000);
    assert.equal(env.controller.players.filter(p => p.controller).length, 0);
  } finally { await env.cleanup(); }
});

await test('Reduced motion prevents autoplay; becoming reduced cancels active work', async () => {
  let env = schedulerEnvironment({ reduced: true });
  try {
    env.advance(5000);
    assert.equal(env.toggle.disabled, true);
    assert.equal(env.controller.players.filter(p => p.controller).length, 0);
    assert.match(env.status.textContent, /減少動態/);
  } finally { await env.cleanup(); }
  env = schedulerEnvironment();
  try {
    env.advance(5000);
    env.media.matches = true;
    env.listeners.get('media-change')();
    assert.equal(env.controller.players.filter(p => p.controller).length, 0);
    assert.equal(env.toggle.disabled, true);
  } finally { await env.cleanup(); }
  const css = await readFile(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(css, /prefers-reduced-motion: reduce/);
});

await test('Background documents cancel all active scenes', async () => {
  const env = schedulerEnvironment();
  try {
    env.advance(5000);
    env.doc.hidden = true;
    env.listeners.get('visibilitychange')();
    assert.equal(env.controller.players.filter(p => p.controller).length, 0);
  } finally { await env.cleanup(); }
});

console.log(`\n${passed} checks passed.`);
