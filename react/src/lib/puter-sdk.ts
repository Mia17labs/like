const PUTER_SDK_SRC = 'assets/puter.js';
const PUTER_SDK_SRI = 'sha384-y7Oiy0kcPiUVFCMARRX7tBonuFjV6IZ0qZ2Z1EMj09QESwK5NJzWK41Bnozpt3Oe';

interface _PuterSdkAuth { isSignedIn?: (...a: unknown[]) => unknown; signIn?: (...a: unknown[]) => unknown; user?: unknown }
interface _PuterSdkUi { authenticateWithPuter?: (...a: unknown[]) => unknown }
interface _PuterSdkAi {
chat?: (...a: unknown[]) => unknown;
txt2img?: (...a: unknown[]) => unknown;
listModels?: (...a: unknown[]) => unknown;
}
export interface PuterSdk { ai?: _PuterSdkAi; auth?: _PuterSdkAuth; ui?: _PuterSdkUi }

export function getPuter(): PuterSdk | undefined {
  try {
    return (globalThis as unknown as Record<string, unknown>).puter as PuterSdk | undefined;
  } catch {
    return undefined;
  }
}
function puterSdkReady(): boolean {
  try {
    const p = getPuter();
    return typeof p !== 'undefined' && !!(p && p.ai && typeof p.ai.chat === 'function');
  } catch {  return false; }
}
let _puterSdkPromise: Promise<boolean> | null = null;
export function ensurePuterSdkData(timeoutMs?: number): Promise<boolean> {
  try {
    if (puterSdkReady()) return Promise.resolve(true);
  } catch { /* */ }
  if (_puterSdkPromise) return _puterSdkPromise;
_puterSdkPromise = new Promise<boolean>(function (resolve) {
    let done = false;
    const finish = function (ok: boolean) {
      if (done) return;
done = true;
      try {
        if (ok) resolve(true);
        else resolve(false);
      } catch {  resolve(false); }
    };
    try {
      const doc = (typeof document !== 'undefined') ? document : null;
      if (!doc || !doc.createElement) { finish(false); return; }
      const waitMs = (typeof timeoutMs === 'number' && timeoutMs > 0) ? timeoutMs : 30000;
      const t0 = Date.now();
      const poll = function () {
        let ok = false;
        try {
ok = puterSdkReady();
        } catch {  ok = false; }
        if (ok) { finish(true); return; }
        if (Date.now() - t0 > waitMs) { finish(false); return; }
setTimeout(poll, 250);
      };
      const existing = doc.querySelector ? doc.querySelector('script[data-puter-sdk]') : null;
      if (existing) { poll(); return; }
      const el = doc.createElement('script');
el.setAttribute('src', PUTER_SDK_SRC);
el.setAttribute('integrity', PUTER_SDK_SRI);
el.setAttribute('crossorigin', 'anonymous');
el.setAttribute('defer', '');
el.setAttribute('data-puter-sdk', '1');
el.onerror = function () { finish(false); };
      (doc.head || doc.documentElement).appendChild(el);
poll();
    } catch {

finish(false);
    }
  }).then(function (ok) {
    if (!ok) _puterSdkPromise = null; 
    return ok;
  });
  return _puterSdkPromise;
}
