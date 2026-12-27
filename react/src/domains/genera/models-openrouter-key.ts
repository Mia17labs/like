import { keys, safe, toast } from './models-base';

export async function resolveOpenRouterKeyData(explicit?: string): Promise<string> {
  const direct = String(explicit || '').trim();
  if (direct) return direct;
  try {
    const { ai, conn } = keys();
    const local = String((ai && ai.openrouter) || (conn && conn.openrouter) || '').trim();
    if (local) return local;
  } catch (e) {
safe(e, 'models-key');
  }
  return '';
}

let lastNoKeyWarn = 0;
const NO_KEY_WARN_MS = 60000;

export function warnNoOpenRouterKey(silent?: boolean): void {
  if (silent) return;
  try {
    const now = Date.now();
    if (now - lastNoKeyWarn < NO_KEY_WARN_MS) return;
    lastNoKeyWarn = now;
  } catch { /* sin reloj: avisa igual */ }
  toast('OpenRouter: añade la API key (o fíjala en Servidor)', 'warn');
}
