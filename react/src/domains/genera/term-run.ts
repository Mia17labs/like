import type { ActName } from '../../lib/actNames';
import { getTerm, setTermSlice, syncTermFromS, type TermState, type ChatMsg, type FileRef } from '../../store/slices/term';

import { api as MiaChatEngineApi } from './chatengine';

import { getBiz, syncBizFromS, type BizItem } from '../../store/slices/biz';
import { getAdmin, syncAdminFromS } from '../../store/slices/admin';
import { getConn, syncConnFromS, type Conn } from '../../store/slices/conn';
import { getAiKeys, syncAiKeysFromS, type AiKeys } from '../../store/slices/aiKeys';

import { termWantsImageGen, termWantsVideoGen } from './termintent';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { callAIData as callAIDirect, modelDisplayNameData as modelDisplayNameDirect, modelSupportsEffortData as modelSupportsEffortDirect, type CallAIOpts } from './ai-run';
import type { AipRow } from '../../store/types';

type _CtxBiz = BizItem & { zone?: string; status?: string };

type _AiOpts = CallAIOpts & { effort?: string };

type _Skill = NonNullable<ReturnType<typeof skillByIdDirect>>;
import { cleanModelTitle as cleanModelTitleDirect } from './models';
import { isMediaModel as isMediaModelDirect } from './models';

import { mediaGenHuggingFaceData as mediaGenHuggingFaceDirect, mediaGenPollinationsData as mediaGenPollinationsDirect, mediaGenPuterData as mediaGenPuterDirect } from './media-run';
import type { MediaItem } from '../../store/slices/media';

import { resolveAct } from '../../lib/events';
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
function termSetStopVisibleDirect(...a: unknown[]): void {
  const f = tvFn('termSetStopVisible');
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
function termRenderSkillsUIDirect(...a: unknown[]): void {
  const f = tvFn('termRenderSkillsUI');
  if (f) f(...a);
}
function termApplyEffortVisibilityDirect(...a: unknown[]): void {
  const f = tvFn('termApplyEffortVisibility');
  if (f) f(...a);
}
function renderTermSideDirect(...a: unknown[]): void {
  const f = tvFn('renderTermSide');
  if (f) f(...a);
}
import { skillById as skillByIdDirect } from './chatprompt';

import { termSaveCurrentChatData, termExtractArtifactsData, termBuildUserContentData } from './term-arts';
export * from './term-arts';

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

import { AIP as AIP_CATALOG } from '../../core/catalog';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
function aipList(): AipRow[] {
  return AIP;
}

function callAiGuard(modelId: string, system: string, messages: ChatMsg[], opts?: _AiOpts): Promise<string> {
  try {
    return callAIDirect(modelId, system, messages, opts);
  } catch (e) {
    return Promise.reject(e);
  }
}

function modelDisplayNameGuard(id?: string | number): string {
  try {
    return modelDisplayNameDirect(id);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  return String(id || '');
}

export function termActiveSkillsData(): _Skill[] {
  const byId = skillByIdDirect;
  const ids = termNow().skills || [];
  if (!byId) return [];
  try {
    return ids.map(byId).filter((s): s is _Skill => !!s);
  } catch (e) {
safeCatchDirect(e, 'term');
    return [];
  }
}

export function termToggleSkillData(id?: string): { on: boolean } {
  const sid = id as string;
  const cur = termNow().skills || [];
  const i = cur.indexOf(sid);
  if (i >= 0) setTermSlice({ skills: cur.filter((_, j) => j !== i) });
  else setTermSlice({ skills: [...cur, sid] });
persistNow();
  try {
termRenderSkillsUIDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  let name: string | undefined = sid;
  try {
    const byId = skillByIdDirect;
    const sk = byId ? byId(sid) : null;
name = sk ? sk.name : sid;
  } catch (e) {
safeCatchDirect(e, 'term');
  }
toastDirect((i >= 0 ? 'Skill off: ' : 'Skill on: ') + String(name));
  return { on: i < 0 };
}

export function termSkillsSystemExtraData(): string {
  const list = termActiveSkillsData();
  if (!list.length) return '';
  return (
'\n\n[SKILLS ACTIVAS]\n' +
list
      .map((s: _Skill) => '### ' + s.name + '\n' + s.prompt)
      .join('\n\n')
  );
}

export function termEffortConfigData(): { label: string; temperature: number; maxTokens: number; systemExtra: string } {
  const e = termNow().effort || 'medium';
  if (e === 'low')
    return {
label: 'Bajo',
temperature: 0.3,
maxTokens: 1024,
systemExtra: ' Sé breve y directo. Máximo 1 pantalla. Sin relleno.' };
  if (e === 'high')
    return {
label: 'Alto',
temperature: 0.85,
maxTokens: 8192,
systemExtra:
' Razona con detalle, estructura en pasos, ofrece alternativas y ejemplos concretos para marketing local internacional. Si hay código, que sea completo.' };
  return {
label: 'Medio',
temperature: 0.6,
maxTokens: 4096,
systemExtra: ' Sé claro y útil, con el detalle necesario pero sin divagar.' };
}

export function termSetEffortData(level?: string): string {
setTermSlice({ effort: level || 'medium' });
  try {
termSyncEffortUIDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
persistNow();
  const cfg = termEffortConfigData();
toastDirect('Esfuerzo: ' + cfg.label);
  return cfg.label;
}

export function termRemoveFileData(i?: number): void {
  const cur: FileRef[] = termNow().pendingFiles || [];
setTermSlice({ pendingFiles: cur.filter((_, j) => j !== i) });
}

export function termPickModelFromPlusData(id?: string): { ok: boolean } {
  if (!id) return { ok: false };
  const mp = aipList().find((p: AipRow) => p[0] === id);
  const isMedia = isMediaModelDirect;
  if (mp && isMedia && typeof isMedia === 'function' && isMedia(mp)) {
toastDirect('Ese modelo es de imagen/vídeo. Usa Fotos/Vídeo o elige un modelo de texto.', 'warn');
    return { ok: false };
  }
setTermSlice({ model: id });
  try {
termSetStatusDirect('listo', modelDisplayNameGuard(id));
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termApplyEffortVisibilityDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
persistNow();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
toastDirect('Modelo: ' + cleanModelTitleDirect(modelDisplayNameGuard(id)));
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  return { ok: true };
}

export async function termTryImageGenData(prompt?: string): Promise<{ results: MediaItem[]; via: string }> {
  let lastErr = '';
  let conn: Conn = {};
  try {
syncConnFromS();
conn = getConn() || {};
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  const polOn = !!(conn && conn.pollinationsEnabled === true);

  if (polOn) {
    try {
      const r = await mediaGenPollinationsDirect(prompt, 1, 'flux');
      if (r && r.length) return { results: r, via: 'Pollinations' };
    } catch (e) {
lastErr = errTextH(e);
    }
  }

  let keys: AiKeys = {};
  try {
syncAiKeysFromS();
keys = getAiKeys() || {};
  } catch (e) {
safeCatchDirect(e, 'term');
  }

  if ((keys && keys.huggingface) || (conn && conn.huggingface)) {
    try {
      const r = await mediaGenHuggingFaceDirect(prompt, 1, null);
      if (r && r.length) return { results: r, via: 'Hugging Face' };
    } catch (e) {
lastErr = errTextH(e);
    }
  }

  if (conn && conn.puterEnabled !== false) {
    try {
      const r = await mediaGenPuterDirect(prompt, 1, null);
      if (r && r.length) return { results: r, via: 'Puter' };
    } catch (e) {
lastErr = errTextH(e);
    }
  }

  throw new Error(lastErr || (polOn ? 'No image API available' : 'Pollinations OFF · conecta HF/Puter u otra media API'));
}

export interface TermSendHooks {
setBusy?: (busy: boolean) => void;
clearInput?: () => void;
focusInput?: () => void;
}

export async function termSendData(text?: string, hooks?: TermSendHooks): Promise<{ ok: boolean; reason?: string }> {
  const t0 = termNow();
  const pendingEarly = (t0.pendingFiles || []).slice();

  let body = (text || '').trim();
  if (!body && !pendingEarly.length) return { ok: false, reason: 'empty' };
  if (!body && pendingEarly.length) {
body = pendingEarly.some((f: FileRef) => f.isImg)
? 'Describe and analyze the attached image(s) in detail. The image is attached to this message as a vision input.'
: 'Review the attached file(s).';
  }
  if (termNow().busy) {
toastDirect('Espera a que termine o pulsa Parar', 'warn');
    return { ok: false, reason: 'busy' };
  }
  if (body === '/clear' || body === '/c') {
termClearData();
    try {
      if (hooks && hooks.clearInput) hooks.clearInput();
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    try {
      if (hooks && hooks.focusInput) hooks.focusInput();
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    return { ok: true, reason: 'clear' };
  }
  const modelId = termNow().model || 'puter-auto';
  const mp = aipList().find((p: AipRow) => p[0] === modelId);

  const wantsImg = termWantsImageGen(body) && !pendingEarly.some((f: FileRef) => f.isImg);
  const wantsVid = termWantsVideoGen(body) && !pendingEarly.some((f: FileRef) => f.isVid);
  const isMedia = isMediaModelDirect;
  if (mp && isMedia && typeof isMedia === 'function' && isMedia(mp) && !wantsImg) {
toastDirect('That model is image/video-only. Use Image models filter or ask to generate an image.', 'warn');
    return { ok: false, reason: 'media-model' };
  }
  try {
    if (hooks && hooks.clearInput) hooks.clearInput();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  const pending = pendingEarly;
  const content = termBuildUserContentData(body);
setTermSlice({
msgs: [
      ...(termNow().msgs || []),
      {
role: 'user',
content,
files: pending.map((f: FileRef) => ({
name: f.name,
type: f.type,
isImg: f.isImg,
isVid: f.isVid,
isAud: f.isAud,
data: f.data })) },
    ] });
  if ((termNow().msgs || []).length > 120) setTermSlice({ msgs: (termNow().msgs || []).slice(-120) });
setTermSlice({ pendingFiles: [] });
  try {
termRenderAttachBarDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }

  try {
termSaveCurrentChatData();
renderTermSideDirect();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
setTermSlice({ busy: true });
setTermSlice({ abort: false });
setTermSlice({ termErr: null });
  let myGen = termNow().genId || 0;
myGen = myGen + 1;
setTermSlice({ genId: myGen });

  const myCtrl: AbortController | null = typeof AbortController !== 'undefined' ? new AbortController() : null;
  try {
    if (termNow()._ctrl) termNow()._ctrl?.abort();
  } catch (ePrev) {
safeCatchDirect(ePrev, 'term');
  }
  try {
setTermSlice({ _ctrl: myCtrl });
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSetStopVisibleDirect(true);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  const modelLabel = ((mp && mp[3]) || modelId) as string;
  try {
termSetStatusDirect('generating…', modelLabel);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  const setBusy = (v: boolean) => {
    try {
      if (hooks && hooks.setBusy) hooks.setBusy(v);
    } catch (e) {
safeCatchDirect(e, 'term');
    }
  };
setBusy(true);

  try {
setTermSlice({ thinking: cleanModelTitleDirect(modelLabel), thinkingGen: myGen });
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  const history = (termNow().msgs || [])
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .slice(-16)
    .map((m) => {
      const o: ChatMsg = { role: m.role, content: m.content };
      if (m.files && m.files.length) o.files = m.files;
      return o;
    });
  try {
    const supportEff = modelSupportsEffortDirect(modelId);
    const eff = termEffortConfigData();
    let eng = null;
    try {
eng = MiaChatEngineApi;
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    const tMode = termNow().mode;
    const chatMode = eng && eng.safeMode ? eng.safeMode(tMode) : tMode === 'normal' ? 'normal' : 'agency';
    let agencyName = 'MiaLike';
    try {
syncAdminFromS();
agencyName = (getAdmin() && getAdmin().agencyName) || 'MiaLike';
    } catch (e) {
safeCatchDirect(e, 'term');
    }

    let clientCtx = '';
    try {
syncBizFromS();
      const bizList: BizItem[] = getBiz() || [];
      if (chatMode === 'agency' && Array.isArray(bizList) && bizList.length) {
        const top = bizList
          .slice()
          .sort((a: BizItem, b: BizItem) => Number(b.score || 0) - Number(a.score || 0))
          .slice(0, 8);
clientCtx = top
          .map(
            (b: _CtxBiz) =>
              (b.name || '?') + ' · ' + (b.city || b.zone || '') + ' · score ' + (b.score != null ? b.score : '—') +
' · ' + (b.stage || b.status || 'lead'),
          )
          .join('\n');
      }
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    let learnHint = '';
    try {
      if (chatMode === 'agency' && eng && eng.learningSummary) learnHint = eng.learningSummary(6) || '';
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    const tNow2 = termNow();
    const system =
eng && eng.buildSystemPrompt
? eng.buildSystemPrompt({
mode: chatMode,
project: tNow2.project || 'ventas',
skills: chatMode === 'agency' ? tNow2.skills || [] : [],
effortExtra: supportEff ? eff.systemExtra : '',
agencyName,
clientContext: clientCtx,
learningHint: learnHint })
: 'Eres un asistente útil. Responde en el idioma del usuario.' + (supportEff ? ' ' + eff.systemExtra : '');
    const aiOpts: _AiOpts = supportEff
? { temperature: eff.temperature, maxTokens: eff.maxTokens, effort: termNow().effort || 'medium' }
: { maxTokens: 4096 };
    if (myCtrl) aiOpts.signal = myCtrl.signal;
    let reply: string;
    if (wantsVid) {
reply =
'**Video generation**\n\n' +
'Para Sora / Seedance / Veo usa la vista **Media → Vídeo** con el modelo conectado (OpenAI, OpenRouter o Google).\n\n' +
'_Prompt:_ ' + body + '\n\n' +
'Tip: conecta OpenAI (Sora) u OpenRouter (Seedance) en Connections, luego Media → pestaña Vídeo.';
    } else if (wantsImg) {
      try {
        const gen = await termTryImageGenData(body);
        const imgs = (gen.results || [])
          .map((r: MediaItem) => '![generated](' + (r.url as string) + ')')
          .join('\n\n');
reply = 'Imagen generada vía **' + (gen.via || 'API') + '**:\n\n' + imgs + '\n\n_Prompt:_ ' + body;
      } catch (ge) {
reply =
'No pude generar la imagen (' + (errTextH(ge)) + '). ' +
'Activa Pollinations o Puter en Connections, o usa la vista Media/Fotos.';
      }
    } else {
reply = await callAiGuard(modelId, system, history, aiOpts);
    }
    if (myGen !== termNow().genId) {

      try {
        const tn = termNow();
        if ((tn.thinkingGen ?? null) === myGen) setTermSlice({ thinking: null, thinkingGen: null });
      } catch (e) {
safeCatchDirect(e, 'term');
      }
      return { ok: true, reason: 'stale' }; 
    }
    if (termNow().abort) {
setTermSlice({ thinking: null, thinkingGen: null });
      try {
termSetStatusDirect('stopped', modelLabel);
      } catch (e) {
safeCatchDirect(e, 'term');
      }
setTermSlice({ busy: false });
setBusy(false);
      return { ok: true, reason: 'aborted' };
    }
setTermSlice({ thinking: null, thinkingGen: null });
setTermSlice({
msgs: [...(termNow().msgs || []), { role: 'assistant', content: reply || '(sin respuesta)', model: modelLabel }] });
  if ((termNow().msgs || []).length > 120) setTermSlice({ msgs: (termNow().msgs || []).slice(-120) });
    try {
termExtractArtifactsData(reply, modelLabel);
termSaveCurrentChatData();
renderTermSideDirect();
    } catch (e) {
safeCatchDirect(e, 'term');
    }
    try {
      if (eng && eng.logTurn) {
        const uLast = (termNow().msgs || []).filter((m) => m.role === 'user').slice(-1)[0];

        const uText = (uLast && typeof uLast.content === 'string') ? uLast.content : body || '';
eng.logTurn({
mode: chatMode,
model: modelLabel,
project: termNow().project || '',
skills: termNow().skills || [],
user: uText,
assistant: reply || '' });
      }
    } catch (le) {
safeCatchDirect(le, 'term');
    }

    try {
termSetStatusDirect('listo', modelLabel);
    } catch (e) {
safeCatchDirect(e, 'term');
    }
  } catch (e) {

setTermSlice({ thinking: null, thinkingGen: null });
    if (myGen === termNow().genId) {
setTermSlice({ termErr: errTextH(e) });
      try {
termSetStatusDirect('error', modelLabel);
      } catch (e2) {
safeCatchDirect(e2, 'term');
      }
    }
  } finally {
    if (myGen === termNow().genId) {
setTermSlice({ busy: false });
      try {
termSetStopVisibleDirect(false);
      } catch (e) {
safeCatchDirect(e, 'term');
      }
setBusy(false);
    }
    
    try {
      if (myCtrl && termNow()._ctrl === myCtrl) setTermSlice({ _ctrl: null });
    } catch (eCtrl) {
safeCatchDirect(eCtrl, 'term');
    }
    try {
persistNow();
    } catch (e) {
safeCatchDirect(e, 'term');
    }
  }
  return { ok: true };
}

export function termClearData(): void {
setTermSlice({ msgs: [] });

  try {
termSetStatusDirect('listo', modelDisplayNameGuard(termNow().model));
  } catch (e) {
safeCatchDirect(e, 'term');
  }
persistNow();
}

export function termStopData(hooks?: TermSendHooks): void {
setTermSlice({ abort: true });
setTermSlice({ genId: (termNow().genId || 0) + 1 });
setTermSlice({ busy: false });
  try {
    if (termNow()._ctrl) termNow()._ctrl?.abort();
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSetStatusDirect('stopped', modelDisplayNameGuard(termNow().model));
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
    if (hooks && hooks.setBusy) hooks.setBusy(false);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  try {
termSetStopVisibleDirect(false);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
toastDirect('es' === 'es' ? 'Generación detenida' : 'Generation stopped');
}
