import type { ActName } from '../../lib/actNames';
import { getTerm, setTermSlice, syncTermFromS, type TermState, type FileRef, type ArtifactItem } from '../../store/slices/term';
import { TERM_PROJECTS } from './termprojects';
import { termMsgTitle, extractArtifact } from './termmd';
import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { isProviderReadyData as isProviderReadyDirect, modelDisplayNameData as modelDisplayNameDirect } from './ai-run';
import type { AipRow } from '../../store/types';
import { isMediaModel as isMediaModelDirect } from './models';
import { wc } from './webs-run';
import { resolveAct } from '../../lib/events';
import { AIP as AIP_CATALOG } from '../../core/catalog';
import { applyTermChatMode as applyTermChatModeDirect } from '../sistema/misc';

function tvFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista: noop */ }
  return null;
}
function termSetStatusDirect(...a: unknown[]): void {
  const f = tvFn('termSetStatus');
  if (f) f(...a);
}
function termSyncEffortUIDirect(...a: unknown[]): void {
  const f = tvFn('termSyncEffortUI');
  if (f) f(...a);
}
function termRenderAttachBarDirect(...a: unknown[]): void {
  const f = tvFn('termRenderAttachBar');
  if (f) f(...a);
}
function renderTermSideDirect(...a: unknown[]): void {
  const f = tvFn('renderTermSide');
  if (f) f(...a);
}



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function termNow(): TermState {
  try {
syncTermFromS();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
    return getTerm() || {};
  } catch (e) {
safeCatchDirect(e, 'term');
    return {};
  }
}

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
function aipList(): AipRow[] {
  return AIP;
}

function modelDisplayNameGuard(id?: string | number): string {
  try {
    return modelDisplayNameDirect(id);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  return String(id || '');
}

const chatArtsCache: Record<string, string> = {};
export function getChatArtData(id: string): string | undefined {
  return chatArtsCache[id];
}
export function setChatArtData(id: string, code: string): void {
chatArtsCache[id] = code;
}
function chatArts() {
  return chatArtsCache;
}

export function termUidData(): string {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function pruneChatArtsData(): void {
  const arts = chatArts();
  const keep: Record<string, number> = {};
  (termNow().artifacts || []).forEach((a: ArtifactItem) => {
    if (a && a.id) keep[a.id] = 1;
  });
  ((termNow() && termNow().msgs) || []).forEach((m) => {
    const c= String((m && m.content) || '');
    const re = /(?:copyChatArt|termDownloadArtifact|openArtifactPreview|termOpenArtifact)" data-arg="([^"]+)"/g;
    let mm;
    while ((mm = re.exec(c))) keep[mm[1]] = 1;
  });
Object.keys(arts).forEach((k: string) => {
    if (!keep[k]) delete arts[k];
  });
}

export function termSaveCurrentChatData(): void {
  const t = termNow();
  if (!t.msgs || !t.msgs.length) return;
  const id = t.chatId || termUidData();
setTermSlice({ chatId: id });
  const t2 = termNow();
  const firstUser = (t2.msgs || []).find((m) => m.role === 'user');
  const title = termMsgTitle(firstUser && firstUser.content);
  const entry = {
id,
title,
msgs: (t2.msgs || []).slice(-60),
updated: Date.now(),
project: t2.project || 'ventas' };
setTermSlice({
chats: [{ ...entry }, ...(termNow().chats || []).filter((c) => String(c.id) !== String(id))].slice(0, 40) });
  try {
persistNow();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
}

export function termNewChatData(): string {
termSaveCurrentChatData();
  const nid = termUidData();
setTermSlice({ chatId: nid });
setTermSlice({ msgs: [] });
setTermSlice({ pendingFiles: [] });

setTermSlice({ titleHint: 'mode' });
setTermSlice({ _filesSel: null });

setTermSlice({
chats: [
      {
id: nid,
title: 'Nuevo chat',
msgs: [],
updated: Date.now(),
project: termNow().project || 'ventas' },
      ...(termNow().chats || []).filter((c) => String(c.id) !== String(nid)),
    ].slice(0, 40) });

  try {
applyTermChatModeDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
renderTermSideDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termRenderAttachBarDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSyncEffortUIDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSetStatusDirect('listo', modelDisplayNameGuard(termNow().model));
  } catch (e) {
safeCatchDirect(e, 'term');
  }

persistNow();
toastDirect('Nuevo chat');
  return nid;
}

export function termLoadChatData(id?: unknown): { ok: boolean } {
  if (!id) return { ok: false };
termSaveCurrentChatData();
  const c = (termNow().chats || []).find((x) => String(x.id) === String(id));
  if (!c) {
toastDirect('Chat no encontrado', 'warn');
    return { ok: false };
  }
setTermSlice({ chatId: c.id });
setTermSlice({ msgs: (c.msgs || []).slice() });
setTermSlice({ project: c.project || termNow().project || 'ventas' });
setTermSlice({ artifacts: [] });

setTermSlice({ titleHint: null });
setTermSlice({ _filesSel: null });
chatArts();
  (termNow().msgs || []).forEach((m) => {
    if (m.role === 'assistant' && m.content)
      try {
termExtractArtifactsData(String(m.content), m.model || '');
      } catch (e) {
safeCatchDirect(e, 'term');
      }
  });
pruneChatArtsData();

  try {
renderTermSideDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSyncEffortUIDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSetStatusDirect('listo', modelDisplayNameGuard(termNow().model) || '—');
  } catch (e) {
safeCatchDirect(e, 'term');
  }
toastDirect('Chat abierto');
  return { ok: true };
}

export function termDeleteChatData(id?: unknown): void {
setTermSlice({
chats: (termNow().chats || []).filter((c) => c.id !== id) });
  if (termNow().chatId === id) {
setTermSlice({ chatId: null });
setTermSlice({ msgs: [] });

setTermSlice({ _filesSel: null });

  }
persistNow();
  try {
renderTermSideDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
toastDirect('Chat eliminado');
}

export function termExtractArtifactsData(text?: string, modelLabel?: string): void {
  if (!text) return;
chatArts();
setTermSlice({ artifacts: termNow().artifacts || [] });
  const found = [];
  const re = /```(\w*)\s*([\s\S]*?)```/g;
  let match;
  while ((match = re.exec(String(text))) !== null) {
    const lang = (match[1] || 'code').toLowerCase() || 'code';
    const code = match[2].trim();
    if (!code || code.length < 8) continue;
found.push({
lang,
code,
isHtml: /html|xml/.test(lang) || /<html[\s>]/i.test(code) || /<!DOCTYPE/i.test(code) });
  }
  if (!found.length) {
    let art = null;
    try {
art = extractArtifact(text);
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    if (art) found.push(art);
  }
found.forEach((art) => {
    const exists = (termNow().artifacts || []).some((x) => x.content === art.code);
    if (exists) return;
    const id = termUidData();
chatArts()[id] = art.code;
setTermSlice({
artifacts: [
        {
id,
title:
            (art.isHtml ? 'Landing HTML' : String(art.lang || 'code').toUpperCase()) +
            (modelLabel ? ' · ' + modelLabel : '') +
' · ' +
            new Date().toLocaleTimeString(),
type: art.lang || 'code',
isHtml: !!art.isHtml,
content: art.code,
model: modelLabel || '',
at: Date.now() },
        ...(termNow().artifacts || []),
      ] });
  });
setTermSlice({ artifacts: (termNow().artifacts || []).slice(0, 40) });

  try {
pruneChatArtsData();
  } catch { /* noop */ }
persistNow();
}

export function termProjectSystemData(): string {
  const p = (TERM_PROJECTS)[termNow().project || 'ventas'];
  return p && p.system ? p.system : '';
}

export function termProjectData(id?: unknown): string {
  let pid = (typeof id === 'string' && id) || 'ventas';
  if (!(TERM_PROJECTS)[pid]) pid = 'ventas';
setTermSlice({ project: pid });

setTermSlice({ titleHint: 'project' });
persistNow();
  try {
renderTermSideDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  const meta = (TERM_PROJECTS)[pid];

toastDirect('Proyecto: ' + meta.label + ' · filtra chats y contexto');
  return pid;
}

export function termSelectFileData(id?: string, keep?: boolean): void {
  if (!keep) setTermSlice({ _filesSel: id });
  const arts = chatArts();
  const a = (termNow().artifacts || []).find((x) => x.id === id);
  const code = a ? a.content : arts[id as string];
  if (a && code) arts[id as string] = code;
}

export function termUseArtInWebData(id?: string): { ok: boolean; code?: string } {
  const arts = chatArts();
  const code =
arts[id as string] || ((termNow().artifacts || []).find((x) => x.id === id) || {}).content;
  if (!code) {
toastDirect('Sin código', 'warn');
    return { ok: false };
  }
  try {
wc().lastHtml = code;
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  return { ok: true, code: String(code) };
}

export function termModelsByProviderData(): Record<string, AipRow[]> {
  const by: Record<string, AipRow[]> = {};
  const isReady = isProviderReadyDirect;
  const isMedia = isMediaModelDirect;
aipList().forEach((p: AipRow) => {
    if (isReady && !isReady(p[1])) return;
    if (isMedia && typeof isMedia === 'function' && isMedia(p)) return;
    const key = p[1] || 'other';
    (by[key] = by[key] || []).push(p);
  });
  return by;
}

export function termBuildUserContentData(text?: string): string | undefined {
  const files = termNow().pendingFiles || [];
  if (!files.length) return text;
  return (
text +
'\n\n' +
files
      .map((f: FileRef) => {
        if (f.isImg) return '[Imagen adjunta: ' + f.name + ']';
        if (f.isVid) return '[Vídeo adjunto: ' + f.name + ']';
        if (f.isAud) return '[Audio adjunto: ' + f.name + ']';
        return '[Archivo: ' + f.name + ']';
      })
      .join('\n')
  );
}
