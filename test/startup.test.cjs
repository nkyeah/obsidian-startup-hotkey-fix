const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, '..', 'main.js'), 'utf8');
const tab = 'workspace:new-tab';
const palette = 'command-palette:open';

// Load the actual release file with only the host surfaces this plugin uses.
function host({ windows = true, ready = false, missing = false } = {}) {
  const state = { overlay: false, focused: true };
  const scopes = [];
  const previous = {};
  const commands = [];
  const custom = new Map();
  const cleanup = [];
  const timers = new Map();
  const win = {
    setTimeout(fn) { timers.set(1, fn); return 1; },
    clearTimeout(id) { timers.delete(id); },
  };
  const doc = {
    win,
    hasFocus: () => state.focused,
    querySelector: () => state.overlay ? {} : null,
  };
  let onReady;
  const workspace = {
    layoutReady: ready,
    onLayoutReady(fn) { onReady = fn; },
  };
  const defaults = new Map([
    [tab, [{ key: 'T', modifiers: ['Mod'] }]],
    [palette, [{ key: 'P', modifiers: ['Mod'] }]],
  ]);
  const app = {
    workspace,
    scope: {},
    keymap: {
      getWindowStack: () => ({ scope: previous }),
      pushScope(scope) { scopes.push(scope); },
      popScope(scope) { assert.equal(scopes.pop(), scope); },
    },
    hotkeyManager: {
      getHotkeys: id => custom.get(id),
      getDefaultHotkeys: id => defaults.get(id),
    },
    commands: missing ? undefined : {
      executeCommandById(id) { commands.push(id); return true; },
    },
  };
  class Plugin {
    constructor() { this.app = app; }
    register(fn) { cleanup.push(fn); }
  }
  class Scope {
    constructor(parent) { assert.equal(parent, previous); this.handlers = new Map(); }
    register(mods, key, handler) {
      assert.deepEqual([...mods], ['Mod']);
      this.handlers.set(key, handler);
    }
  }
  const box = {
    module: { exports: {} }, activeDocument: doc, window: win,
    require(name) {
      assert.equal(name, 'obsidian');
      return { Plugin, Scope, Platform: { isWin: windows } };
    },
  };
  runInNewContext(source, box, { filename: 'main.js' });
  const plugin = new box.module.exports();
  plugin.onload();
  return {
    state, custom, commands, scopes, app,
    press: (key, event = {}) => scopes[0]?.handlers.get(key)?.(event),
    ready() { workspace.layoutReady = true; onReady?.(); },
    flush() { for (const callback of timers.values()) callback(); timers.clear(); },
    unload() { while (cleanup.length) cleanup.pop()(); },
  };
}

test('release metadata is consistent', () => {
  const manifest = require('../manifest.json');
  assert.equal(manifest.version, require('../package.json').version);
  assert.equal(require('../versions.json')[manifest.version], manifest.minAppVersion);
  assert.equal(manifest.isDesktopOnly, true);
  assert.equal(manifest.id, 'startup-hotkey-fix');
});

for (const [key, id] of [['T', tab], ['P', palette]]) {
  test('delays Ctrl+' + key + ' until after the restored tab is active', () => {
    const h = host();
    assert.equal(h.press(key), false);
    assert.deepEqual(h.commands, []);
    h.ready();
    assert.equal(h.scopes.length, 0);
    assert.deepEqual(h.commands, []);
    h.flush();
    assert.deepEqual(h.commands, [id]);
    h.unload();
  });
}

test('deduplicates repeats and opens the tab before the palette', () => {
  const h = host();
  h.press('P');
  h.press('T');
  h.press('T');
  h.press('P', { repeat: true });
  h.ready();
  h.flush();
  assert.deepEqual(h.commands, [tab, palette]);
});

test('normal startup leaves the current view alone', () => {
  const h = host();
  assert.equal(h.press('O'), undefined);
  h.ready();
  assert.equal(h.press('T'), undefined);
  h.flush();
  assert.deepEqual(h.commands, []);
});

test('respects removed and reassigned shortcuts', () => {
  const h = host();
  h.custom.set(tab, []);
  h.custom.set(palette, [{ key: 'P', modifiers: ['Mod', 'Shift'] }]);
  assert.equal(h.press('T'), undefined);
  assert.equal(h.press('P'), undefined);
  h.ready();
  h.flush();
  assert.deepEqual(h.commands, []);
});

test('rechecks a binding changed while the workspace was loading', () => {
  const h = host();
  h.custom.set(tab, [{ key: 't', modifiers: ['Ctrl'] }]);
  assert.equal(h.press('T'), false);
  h.custom.set(tab, []);
  h.ready();
  h.flush();
  assert.deepEqual(h.commands, []);
});

test('leaves IME composition and dialog shortcuts alone', () => {
  const h = host();
  assert.equal(h.press('P', { isComposing: true }), undefined);
  h.state.overlay = true;
  assert.equal(h.press('T'), undefined);
  h.state.overlay = false;
  h.ready();
  h.flush();
  assert.deepEqual(h.commands, []);
});

test('drops pending actions if the window lost focus or an overlay opened', () => {
  for (const changed of [{ focused: false }, { overlay: true }]) {
    const h = host();
    h.press('T');
    h.ready();
    Object.assign(h.state, changed);
    h.flush();
    assert.deepEqual(h.commands, []);
  }
});

test('unloading before or after layout restoration cancels scheduled work', () => {
  for (const late of [false, true]) {
    const h = host();
    h.press('T');
    if (late) h.ready();
    h.unload();
    if (!late) h.ready();
    h.flush();
    assert.equal(h.scopes.length, 0);
    assert.deepEqual(h.commands, []);
  }
});

test('other platforms, a ready workspace and missing host APIs stay untouched', () => {
  for (const opts of [{ windows: false }, { ready: true }, { missing: true }]) {
    assert.equal(host(opts).scopes.length, 0);
  }
  const h = host();
  h.app.hotkeyManager = undefined;
  assert.equal(h.press('T'), undefined);
  h.ready();
  h.flush();
  assert.deepEqual(h.commands, []);
});
