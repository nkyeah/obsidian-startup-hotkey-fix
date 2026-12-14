# Startup Hotkey Fix

Press **Ctrl+T** or **Ctrl+P** while Obsidian is still opening on Windows. Once your saved tabs are back, the plugin opens the new tab or command palette you asked for.

[Add to Obsidian](https://community.obsidian.md/plugins/startup-hotkey-fix) · [中文说明](./README.zh-CN.md) · [Download](https://github.com/nkyeah/obsidian-startup-hotkey-fix/releases/latest) · [Report a problem](https://github.com/nkyeah/obsidian-startup-hotkey-fix/issues)

## When it helps

In Obsidian 1.15.1, the window can appear before the workspace is ready. In a Windows test vault with community plugins disabled, an early Ctrl+T was handled but left no new tab after startup. Waiting for the layout to finish made the first press work. The plugin also supports Ctrl+P as a precaution. We could not reproduce a missed Ctrl+P in that clean vault.

| During startup | After your workspace loads |
| --- | --- |
| Press Ctrl+T once or repeatedly | One new tab opens. |
| Press Ctrl+P | The command palette opens. |
| Press both | A new tab opens first, then the palette. |
| Press neither | Your saved workspace stays as it was. |

## Install

Requires **Windows** and **Obsidian 1.15.1 or newer**. This is an independent community plugin.

Open [Startup Hotkey Fix in the community directory](https://community.obsidian.md/plugins/startup-hotkey-fix) and select **Add to Obsidian**, or search for **Startup Hotkey Fix** under **Settings → Community plugins → Browse**. Install and enable the plugin, then reopen your vault. There are no settings to configure.

### Manual installation

1. Download `main.js` and `manifest.json` from the [latest release](https://github.com/nkyeah/obsidian-startup-hotkey-fix/releases/latest).
2. Put both files in `.obsidian/plugins/startup-hotkey-fix/` inside your vault.
3. Reload Obsidian, then enable **Startup Hotkey Fix** under **Settings → Community plugins**.
4. Reopen the vault and try Ctrl+T while it is loading. There are no settings to configure.

If you already installed a development copy, disable it before enabling this one. To remove the plugin, disable it and delete its folder.

## Scope and privacy

- The plugin can catch keys **from the moment it loads until the workspace is ready**. Presses before the plugin starts are outside its reach. Once the layout is ready, it removes its temporary keyboard scope.
- It checks your bindings before queueing and again before running each command. If you removed or changed either shortcut, it respects that choice.
- It leaves IME composition and open dialogs alone. It discards queued commands if a menu or dialog is open, the window has lost focus, or the plugin is disabled before execution.
- It keeps only the two possible command IDs in memory. It collects no telemetry, makes no network requests, and does not read or modify your notes.

## Development

Use Node.js 22 and npm. The TypeScript compiler produces the release file `main.js` directly from [src/main.ts](./src/main.ts).

```sh
npm ci
npm run lint
npm test
npm run build
```

The tests exercise the compiled plugin against a small mock host. For a manual check, restart with a note open, press Ctrl+T while the workspace loads, and confirm the original note and one new tab are present. Repeat after removing the Ctrl+T binding and confirm no new tab appears.

The plugin uses Obsidian's public `Scope` and `onLayoutReady` APIs. Binding lookup and command execution rely on internal host methods that may change in future releases. If those methods are unavailable, the plugin leaves the shortcuts alone.

[MIT license](./LICENSE)
