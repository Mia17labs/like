import { useSyncExternalStore } from 'react';

export const BODY_FLAG_CONTRACT: Record<string, string> = {
'locked': 'auth.showLoginGate/doLogout',
'hub-open': 'hub.showHubGate/enterHub',
'hub-mode-marketing': 'hub.applyHubNav',
'hub-mode-chat': 'hub.applyHubNav',
'hub-mode-smm': 'hub.applyHubNav',
'hub-mode-blockchain': 'hub.applyHubNav',
'chat-mode': 'hub.showView/enterHub/openHub',
'chat-mode-agency': 'views-misc.setHubChatPick',
'chat-mode-normal': 'views-misc.setHubChatPick',
'view-connect-on': 'hub.showView',
'hub-chat-pick-open': 'hub.showHubChatPick/closeHubChatPick',
'sidebar-collapsed': 'hub.toggleSidebar/restoreSidebarPref',
'sell-mode': 'workmode.toggleWorkMode/applyWorkMode',
'topbar-compact': 'workmode.toggleTopbarCompact',
'mpick-open': 'models.openMpick/closeMpick + hub.openHub',
'mpick-win98': 'models.setMpickStyle',
'zone-fan-open': 'radar/zonefan pickers',
'term-files-open': 'term.toggleFilesPanel',
'term-files-wide': 'term.toggleFilesWide',
'preview-open': 'preview.openPreview/closePreview',
'prov-win-expanded': 'booking/shops prov workspace',
'sesion-caducada': 'ai-edge 401/sesión inválida → banner topbar «Volver a entrar»; limpia enterAfterLogin/doLogout',
};

let value: Record<string, boolean> = {};
const listeners = new Set<() => void>();

function dom(): Document | null {
  try {
    return typeof document !== 'undefined' ? document : null;
  } catch {
    return null;
  }
}

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function readDom(cls: string): boolean {
  const d = dom();
  try {
    return !!d && !!d.body && d.body.classList.contains(cls);
  } catch {
    return false;
  }
}

export function setBodyFlag(cls: string, on: unknown): boolean {
  const next = on === true || (typeof on === 'string' ? on !== '' && on !== 'false' : !!on);
  const d = dom();
  try {
    if (d && d.body) {
      if (next) d.body.classList.add(cls);
      else d.body.classList.remove(cls);
    }
  } catch {
    /* noop: sin DOM solo vive el espejo */
  }
  if (value[cls] !== next) {
value = { ...value, [cls]: next };
notify();
  }
  return next;
}

export function hasBodyFlag(cls: string): boolean {
  if (Object.prototype.hasOwnProperty.call(value, cls)) return value[cls];
  return readDom(cls);
}

export function toggleBodyFlag(cls: string, force?: unknown): boolean {
  if (typeof force === 'boolean') return setBodyFlag(cls, force);
  return setBodyFlag(cls, !hasBodyFlag(cls));
}

export function subscribeBodyFlags(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

const snapCache = new Map<string, boolean>();
export function getBodyFlagSnapshot(cls: string): boolean {
  const cur = hasBodyFlag(cls);
  if (snapCache.get(cls) !== cur) snapCache.set(cls, cur);
  return snapCache.get(cls) as boolean;
}

export function useBodyFlag(cls: string): boolean {
  return useSyncExternalStore(subscribeBodyFlags, () => getBodyFlagSnapshot(cls), () => getBodyFlagSnapshot(cls));
}

export function __resetBodyFlagsForTests(seed?: Record<string, boolean>): void {
value = { ...(seed || {}) };
snapCache.clear();
notify();
}
