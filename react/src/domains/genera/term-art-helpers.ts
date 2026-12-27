import type { ActName } from '../../lib/actNames';
import type { ChatMsg, ArtifactItem } from '../../store/slices/term';
import { resolveAct } from '../../lib/events';
import { termNewChat, termSetEffort } from './term-ops';
import { extractArtifact } from './termmd';
import { modelDisplayNameData } from './ai-run';
import { modelSupportsEffort } from './iaview';

export function callTermPlus(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (f) f(...args);
  } catch {
    /* noop */
  }
}

export function termModelLabel(model?: string): string {
  try {

    const s = modelDisplayNameData(model);
    if (s) return String(s);
  } catch { /* noop */ }
  if (!model) return '—';
  return String(model);
}

export function termEffortOk(model?: string): boolean {
  try {
    return !!modelSupportsEffort(model || 'puter-auto');
  } catch { /* noop */ }
  return false;
}

export function tmHash(s: string): string {
  let h = 5381;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function termArtCode(m?: ChatMsg | null): string | null {
  try {

    if (!m || m.role !== 'assistant' || !m.content) return null;
    const art = extractArtifact(m.content as string) as { code?: unknown } | null | undefined;
    return art && art.code ? String(art.code) : null;
  } catch {
    return null;
  }
}

export function termArtIds(msgs: ChatMsg[], arts: ArtifactItem[]): (string | null)[] {
  const seen: Record<string, number> = {};
  return (msgs || []).map((m: ChatMsg) => {
    const code = termArtCode(m);
    if (!code) return null;
    const hit = (arts || []).find((x: ArtifactItem) => x && x.content === code);
    if (hit && hit.id) return String(hit.id);
    const h = 'tm' + tmHash(code);
    const k = (seen[h] = (seen[h] || 0) + 1);
    return k > 1 ? h + '-' + k : h;
  });
}

export function callTermNew(): void {

  try {
termNewChat();
  } catch {
    /* noop */
  }
}
export function callTermEffort(level: string): void {

  try {
termSetEffort(level);
  } catch {
    /* noop */
  }
}
