import { Platform, Plugin, Scope, type App, type Hotkey, type Keymap } from 'obsidian';

// The fixed order lets Ctrl+T followed by Ctrl+P open the palette on the new tab.
const shortcuts = [
  ['T', 'workspace:new-tab'],
  ['P', 'command-palette:open'],
] as const;

// Obsidian does not expose command lookup and hotkey overrides in its public
// types. Keep that dependency small and leave the original shortcut alone
// when the host cannot tell us whether it is still assigned.
interface StartupHost extends App {
  hotkeyManager?: {
    getHotkeys?: (id: string) => Hotkey[] | null;
    getDefaultHotkeys?: (id: string) => Hotkey[] | null;
  };
  commands?: { executeCommandById?: (id: string) => boolean };
  keymap: Keymap & { getWindowStack?: (win: Window) => { scope?: Scope } };
}

function isAssigned(app: StartupHost, key: string, id: string): boolean {
  const manager = app.hotkeyManager;
  if (typeof manager?.getHotkeys !== 'function') return false;
  // An empty array means the user unbound the command. Only null/undefined
  // means the default binding should be used.
  const bindings = manager.getHotkeys(id) ?? manager.getDefaultHotkeys?.(id);
  return Array.isArray(bindings) && bindings.some(binding =>
    binding.key?.toUpperCase() === key &&
    binding.modifiers?.length === 1 &&
    (binding.modifiers[0] === 'Mod' || binding.modifiers[0] === 'Ctrl')
  );
}

function overlayOpen(doc: Document): boolean {
  return !!doc.querySelector('.modal, .prompt, .menu, .suggestion-container');
}

class StartupHotkeyFix extends Plugin {
  onload(): void {
    const app: StartupHost = this.app;
    const { workspace, keymap } = app;
    if (!Platform.isWin || workspace.layoutReady ||
        typeof app.commands?.executeCommandById !== 'function') return;

    const target = activeDocument;
    const scope = new Scope(keymap.getWindowStack?.(target.win)?.scope ?? app.scope);
    const pending = new Set<string>();
    let listening = true;
    let timer: number | undefined;
    const release = () => {
      if (!listening) return;
      listening = false;
      keymap.popScope(scope);
    };

    for (const [key, id] of shortcuts) {
      scope.register(['Mod'], key, event => {
        if (!listening || workspace.layoutReady || event.isComposing ||
            overlayOpen(target) || !isAssigned(app, key, id)) return;
        if (!event.repeat) pending.add(id);
        return false;
      });
    }
    keymap.pushScope(scope);
    this.register(() => {
      release();
      window.clearTimeout(timer);
      pending.clear();
    });

    workspace.onLayoutReady(() => {
      release();
      if (!pending.size) return;
      // Finish activating the restored tab before asking for a new one.
      timer = window.setTimeout(() => {
        if (target.hasFocus() && !overlayOpen(target)) {
          for (const [key, id] of shortcuts) {
            if (pending.has(id) && isAssigned(app, key, id)) {
              app.commands?.executeCommandById?.(id);
            }
          }
        }
        pending.clear();
      }, 0);
    });
  }
}

export = StartupHotkeyFix;
