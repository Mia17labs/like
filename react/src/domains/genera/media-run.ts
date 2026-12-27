import type { ActName } from '../../lib/actNames';
import { getMedia, setMediaSlice, syncMediaFromS } from '../../store/slices/media';
import type { MediaItem } from '../../store/slices/media';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';
import { getView } from '../../store/slices/view';
import type { AipRow } from '../../store/types';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { errText as errTextH } from '../../lib/utils';
import { sbOn as sbOnDirect, listModelsServer as listModelsServerDirect, provJson as provJsonDirect } from '../../lib/prov-fetch';

import { isProviderReadyData as isProviderReadyDirect, modelDisplayNameData as modelDisplayNameDirect, googleGeminiKeyData as googleGeminiKeyDirect } from './ai-run';

import { mountView } from '../../core/viewmount';

interface _MediaRow { id: string; providerKey: string; company: string; label: string; tier?: string }
interface _MediaCatalogRow { id: string; name: string; kind: string; need: string }
interface _OrModel { id?: string; name?: string; architecture?: { modality?: unknown }; output_modalities?: string[]; pricing?: { prompt?: unknown } }
interface _GooglePred { bytesBase64Encoded?: string; image?: string }
interface _GooglePart { inlineData?: { data?: string; mimeType?: string } }
import { resolveAct } from '../../lib/events';
async function detectGeminiModelsDirect(...a: unknown[]): Promise<unknown> {
  await mountView('ia');
  try {

    const f = resolveAct('detectGeminiModels');
    if (typeof f === 'function') return await f(...a);
  } catch (e) {
safe(e);
  }
  return { error: 'no-ia' };
}
import { isImageModel as isImageModelDirect, isMediaModel as isMediaModelDirect, isVideoModel as isVideoModelDirect } from './models';

function viewFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista: se omite */ }
  return null;
}
import { cleanModelTitle as cleanModelTitleDirect } from './models';

import { safe, keys, httpGuard, mediaGenOpenAIData, mediaGenHuggingFaceData, mediaGenStabilityData, mediaGenFalData, mediaGenPuterData, mediaGenPollinationsData, mediaGenOpenRouterData, mediaTestProviderData, mediaUrlFromPuterOutData } from './media-providers';
export { mediaGenOpenAIData, mediaGenHuggingFaceData, mediaGenStabilityData, mediaGenFalData, mediaGenPuterData, mediaGenPollinationsData, mediaGenOpenRouterData, mediaTestProviderData, mediaUrlFromPuterOutData };

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

import { AIP as AIP_CATALOG } from '../../core/catalog';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
function aipList(): AipRow[] {
  return AIP;
}

export function mediaCatalogRowsData(): _MediaCatalogRow[] {
  return [
    { id: 'pollinations-flux', name: 'Pollinations Flux', kind: 'image', need: 'pollinations' },
    { id: 'pollinations-turbo', name: 'Pollinations Turbo', kind: 'image', need: 'pollinations' },
    { id: 'gpt-image-2.6-sunburst', name: 'GPT-Image 2.6 Sunburst', kind: 'image', need: 'openai' },
    { id: 'gpt-image-2.6-flare', name: 'GPT-Image 2.6 Flare', kind: 'image', need: 'openai' },
    { id: 'gpt-image-2.5-sunburst', name: 'GPT-Image 2.5 Sunburst', kind: 'image', need: 'openai' },
    { id: 'gpt-image-2.5-flare', name: 'GPT-Image 2.5 Flare', kind: 'image', need: 'openai' },
    { id: 'black-forest-labs/FLUX.1-schnell', name: 'FLUX.1 Schnell (HF)', kind: 'image', need: 'huggingface' },
    { id: 'stabilityai/stable-diffusion-xl-base-1.0', name: 'SDXL (HF)', kind: 'image', need: 'huggingface' },
    { id: 'stable-diffusion-3.5-large', name: 'Stable Diffusion 3.5', kind: 'image', need: 'stability' },
    { id: 'stable-image-core', name: 'Stable Image Core', kind: 'image', need: 'stability' },
    { id: 'stable-image-ultra', name: 'Stable Image Ultra', kind: 'image', need: 'stability' },
    { id: 'fal-ai/flux-2', name: 'FLUX.2 (fal)', kind: 'image', need: 'fal' },
    { id: 'fal-ai/flux-2-pro', name: 'FLUX.2 Pro (fal)', kind: 'image', need: 'fal' },
    { id: 'openrouter:midjourney/imagine', name: 'Midjourney (router)', kind: 'image', need: 'openrouter' },
    { id: 'bytedance/seedance-1-pro', name: 'Seedance 1 Pro', kind: 'video', need: 'openrouter' },
    { id: 'puter-txt2img', name: 'Puter txt2img', kind: 'image', need: 'puter' },
  ];
}

export function mediaNeedReadyData(need?: string): boolean {
  try {
syncConnFromS();
  } catch (e) {
safe(e);
  }
  let conn: Conn = {};
  try {
conn = getConn() || {};
  } catch (e) {
safe(e);
  }
  if (need === 'pollinations') return !!conn.pollinationsEnabled;
  try {
    return !!isProviderReadyDirect(need);
  } catch (e) {
safe(e);
    return false;
  }
}

export function mediaModelProvData(id?: string): string {
  try {
    const p = aipList().find(function (x) {
      return x && x[0] === id;
    });
    return p ? (p[1] as string) : 'google';
  } catch {
    return 'google';
  }
}

export function ensureMediaProviderModelsData(): void {

  let conn: Conn = {};
  try {
syncConnFromS();
conn = getConn() || {};
  } catch (e) {
safe(e);
  }
  const ready = isProviderReadyDirect;
  const isReady = (p: string): boolean => {
    try {
      return !!ready(p);
    } catch (e) {
safe(e);
      return false;
    }
  };
  const rows: _MediaRow[] = [];
  if (conn && conn.pollinationsEnabled) {
rows.push(
      { id: 'pollinations-flux', providerKey: 'pollinations', company: 'Pollinations', label: 'Flux (Pollinations free)', tier: 'free' },
      { id: 'pollinations-turbo', providerKey: 'pollinations', company: 'Pollinations', label: 'Turbo (Pollinations free)', tier: 'free' },
    );
  }
  if (isReady('google')) {
rows.push(
      { id: 'gemini-nano-banana-3', providerKey: 'google', company: 'Google', label: 'Nano Banana 3', tier: 'userpays' },
      { id: 'gemini-nano-banana-2.1', providerKey: 'google', company: 'Google', label: 'Nano Banana 2.1', tier: 'userpays' },
      { id: 'gemini-3.1-flash-image', providerKey: 'google', company: 'Google', label: 'Nano Banana 2 (Flash Image)', tier: 'free' },
      { id: 'gemini-3-pro-image', providerKey: 'google', company: 'Google', label: 'Nano Banana Pro', tier: 'userpays' },
    );
  }
  if (isReady('openai')) {
rows.push(
      { id: 'gpt-image-2.6-sunburst', providerKey: 'openai', company: 'OpenAI', label: 'GPT-Image 2.6 Sunburst', tier: 'userpays' },
      { id: 'gpt-image-2.6-flare', providerKey: 'openai', company: 'OpenAI', label: 'GPT-Image 2.6 Flare', tier: 'userpays' },
      { id: 'gpt-image-2.5-sunburst', providerKey: 'openai', company: 'OpenAI', label: 'GPT-Image 2.5 Sunburst', tier: 'userpays' },
      { id: 'gpt-image-2.5-flare', providerKey: 'openai', company: 'OpenAI', label: 'GPT-Image 2.5 Flare', tier: 'userpays' },
    );
  }
  if (isReady('stability') || isReady('huggingface')) {
rows.push(
      { id: 'stable-diffusion-3.5-large', providerKey: isReady('stability') ? 'stability' : 'huggingface', company: 'Stable Diffusion', label: 'Stable Diffusion 3.5', tier: 'userpays' },
      { id: 'stable-diffusion-xl-base-1.0', providerKey: isReady('huggingface') ? 'huggingface' : 'stability', company: 'Stable Diffusion', label: 'SDXL Base', tier: 'free' },
    );
  }
  if (isReady('openrouter')) {
rows.push(
      { id: 'openrouter:midjourney/imagine', providerKey: 'openrouter', company: 'Midjourney', label: 'Midjourney (via router)', tier: 'userpays' },
      { id: 'bytedance/seedance-1-pro', providerKey: 'openrouter', company: 'Seedance', label: 'Seedance 1 Pro (video)', tier: 'userpays' },
    );
  }
  if (isReady('huggingface')) {
rows.push(
      { id: 'black-forest-labs/FLUX.1-schnell', providerKey: 'huggingface', company: 'Hugging Face', label: 'FLUX.1 Schnell (HF)', tier: 'free' },
      { id: 'stabilityai/stable-diffusion-xl-base-1.0', providerKey: 'huggingface', company: 'Hugging Face', label: 'SDXL (HF)', tier: 'free' },
    );
  }
  if (isReady('stability')) {
rows.push(
      { id: 'stable-image-core', providerKey: 'stability', company: 'Stability', label: 'Stable Image Core', tier: 'userpays' },
      { id: 'stable-image-ultra', providerKey: 'stability', company: 'Stability', label: 'Stable Image Ultra', tier: 'userpays' },
    );
  }
  if (isReady('fal')) {
rows.push(
      { id: 'fal-ai/flux-2', providerKey: 'fal', company: 'fal.ai', label: 'FLUX.2 (fal)', tier: 'userpays' },
      { id: 'fal-ai/flux-2-pro', providerKey: 'fal', company: 'fal.ai', label: 'FLUX.2 Pro (fal)', tier: 'userpays' },
    );
  }
  if (isReady('puter')) {
rows.push({ id: 'puter-txt2img', providerKey: 'puter', company: 'Puter', label: 'Puter txt2img', tier: 'free' });
  }

rows.forEach(function (o) {
    const row: AipRow = [o.id, o.providerKey, o.company, o.label];
row.id = o.id;
row.providerKey = o.providerKey;
row.company = o.company;
row.label = o.label;
row.tier = o.tier || 'userpays';
    let found = -1;
    for (let i = 0; i < AIP.length; i++) {
      if (AIP[i][0] === o.id || AIP[i].id === o.id) {
found = i;
        break;
      }
    }
    if (found >= 0) AIP[found] = row;
    else AIP.push(row);
  });
}

export function mediaModelsListData(mode?: string): AipRow[] {
  try {
ensureMediaProviderModelsData();
  } catch (e) {
safe(e);
  }
  return aipList().filter(function (p) {
    try {
      if (!isMediaModelDirect(p)) return false;
    } catch (e) {
safe(e);
      return false;
    }
    try {
      if (!isProviderReadyDirect(p[1])) return false;
    } catch {
      return false;
    }
    if (mode === 'video') {
      try {
        return !!isVideoModelDirect(p);
      } catch (e) {
safe(e);
        return false;
      }
    }
    try {
      if (isImageModelDirect(p)) return true;
    } catch (e) {
safe(e);
    }
    try {
      const vid = !!isVideoModelDirect(p);
      if (!vid && !/tts|embed|lyria/i.test(String(p[0]) + String(p[3]))) return true;
    } catch (e) {
safe(e);
    }
    return false;
  });
}

export function setMediaModeData(mode?: string): string {
  try {
syncMediaFromS();
  } catch (e) {
safe(e);
  }
setMediaSlice({ mode: mode });
  return mode as string;
}

export function mediaResolveModelData(mode?: string): { list: AipRow[]; cur: string } {
  try {
syncMediaFromS();
  } catch (e) {
safe(e);
  }
  const m = mode || getMedia().mode || 'image';
  const list = mediaModelsListData(m);
  let cur = getMedia().model || '';
  if (!list.some(function (p) {
    return p && p[0] === cur;
  }))
cur = list[0] ? (list[0][0] as string) : '';
setMediaSlice({ model: cur });
  return { list, cur };
}

export function mediaPickModelData(id?: string): string {
  try {
syncMediaFromS();
  } catch (e) {
safe(e);
  }
setMediaSlice({ model: id });
  try {
persistNow();
  } catch (e) {
safe(e);
  }
  let label = String(id || '');
  try {
    const disp = modelDisplayNameDirect(id) || id;
label = cleanModelTitleDirect(disp) || String(disp || '');
  } catch (e) {
safe(e);
  }
toastDirect('Modelo media: ' + label);
  return String(id || '');
}

export function mediaClearGalleryData(): number {
  try {
syncMediaFromS();
  } catch (e) {
safe(e);
  }
  const items = getMedia().items || [];
items.forEach(function (it) {
    try {
      if (it && it.url && it.url.indexOf('blob:') === 0) URL.revokeObjectURL(it.url);
    } catch {
      /* noop */
    }
  });
setMediaSlice({ items: [] });
toastDirect('Galería vaciada');
  return items.length;
}

export function mediaSetBusyData(on?: boolean, msg?: string): { on: boolean; msg: string } {
setMediaSlice({ busy: !!on });
  return { on: !!on, msg: msg || (on ? 'Generando…' : '') };
}

export function refreshMediaModelsData(silent?: boolean): number {
  try {
    { const f = viewFn('renderMediaModelSel'); if (f) f(); }
  } catch (e) {
safe(e);
  }
  try {
    let view = '';
    try {
view = getView() || '';
    } catch (e2) {
safe(e2);
    }
    if (view === 'media') {
      { const f = viewFn('renderMedia'); if (f) f(); }
    }
  } catch (e) {
safe(e);
  }
  let n = 0;
  try {
n = mediaModelsListData((getMedia() && getMedia().mode) || 'image').length;
  } catch (e) {
safe(e);
  }
  if (!silent) toastDirect(n ? 'Media: ' + n + ' modelos listos' : 'Media: conecta Puter, Gemini u OpenRouter', 'info');
  return n;
}

export function seedOpenAiMediaModelsData(): boolean {
  const { ai, conn } = keys();
  if (!(ai.openai || (conn && conn.openai))) {
toastDirect('Connect OpenAI API key first', 'warn');
    return false;
  }
ensureMediaProviderModelsData();
  try {
    { const f = viewFn('renderMediaCatalog'); if (f) f(); }
  } catch (e) {
safe(e);
  }
  try {
refreshMediaModelsData(true);
  } catch (e) {
safe(e);
  }
toastDirect('OpenAI media models registered (GPT-Image 2.6 / 2.5)');
  return true;
}

export function seedOpenRouterMediaModelsData(): boolean {
  const { ai, conn } = keys();
  if (!((ai && ai.openrouter) || (conn && conn.openrouter))) {
toastDirect('Connect OpenRouter in Inteligencia first', 'warn');
    return false;
  }
ensureMediaProviderModelsData();
  try {
    { const f = viewFn('renderMediaCatalog'); if (f) f(); }
  } catch (e) {
safe(e);
  }
  try {
refreshMediaModelsData(true);
  } catch (e) {
safe(e);
  }
toastDirect('Midjourney / Seedance entries registered (via OpenRouter)');
  return true;
}

export async function detectMediaModelsData(): Promise<{ count: number }> {
  try {
    let has = '';
    try {
has = googleGeminiKeyDirect();
    } catch (e) {
safe(e);
    }
    if (sbOnDirect() || has) {
      try {
        await detectGeminiModelsDirect();
      } catch (e) {
safe(e);
      }
    }
    const { ai, conn } = keys();
    const orKey = (ai && ai.openrouter) || (conn && conn.openrouter) || '';
    
    if (sbOnDirect()) {
      try {
        const models = (await listModelsServerDirect('openrouter', '/api/v1/models')) as _OrModel[];
        ingestOrModels(models);
      } catch (e) {
safe(e);
      }
    } else if (orKey) {
      try {
        const d = (await httpGuard(
'https://openrouter.ai/api/v1/models',
          { headers: { Authorization: 'Bearer ' + orKey } },
20000,
        ).catch(function () {
          return {};
        })) as { data?: _OrModel[]; models?: _OrModel[] };
        ingestOrModels((d.data || d.models || []) as _OrModel[]);
      } catch (e) {
safe(e);
      }
    }
    refreshMediaModelsData(true);
    const n = mediaModelsListData('image').length;
toastDirect('Media listo: ' + n + ' modelos');
    return { count: n };
  } catch (e) {
safe(e);
    return { count: 0 };
  }
}

function ingestOrModels(models: _OrModel[]): void {
  try {
        let added = 0;
        const seen: Record<string, number> = {};
aipList().forEach(function (p) {
          if (p && p[1] === 'openrouter') seen[p[0]] = 1;
        });

models.forEach(function (m: _OrModel) {
          const id = m.id || m.name || '';
          if (!id) return;
          if (seen[id]) return;
          const arch = JSON.stringify(m.architecture || m || {}).toLowerCase();
          const modalities = (m.architecture && m.architecture.modality) || (m.output_modalities || []).join(' ') || '';
          const isImg =
/image|img/i.test(String(modalities) + ' ' + arch + ' ' + id) ||
/flux|sdxl|dall-e|stable-diffusion|imagen|seedream|gpt-image|nano-banana/i.test(id);
          if (!isImg) return;
          const free = /:free$/i.test(id) || (m.pricing && String(m.pricing.prompt) === '0');

AIP.push([id, 'openrouter', 'OpenRouter', (m.name || id) + (free ? ' · FREE' : ' · imagen'), 0, 0, 'sk-or-…', free ? 'free' : 'paid']);
seen[id] = 1;
added++;
        });
        if (added) toastDirect('OpenRouter media: +' + added + ' modelos');
  } catch (e) {
safe(e, 'media-or');
  }
}

export interface MediaGenArgs {
prompt?: string;
model?: string;
mode?: string;
aspect?: string;
n?: number;
}

export async function mediaGenerateData(args?: MediaGenArgs): Promise<{ ok: boolean; results?: MediaItem[]; error?: string }> {
  const prompt = String((args && args.prompt) || '').trim();
  if (!prompt) {
toastDirect('Escribe un prompt', 'warn');
    return { ok: false, error: 'empty-prompt' };
  }
  try {
syncMediaFromS();
  } catch (e) {
safe(e);
  }
  try {
syncConnFromS();
  } catch (e) {
safe(e);
  }
  const mode = (args && args.mode) || getMedia().mode || 'image';
  const model = (args && args.model) || getMedia().model || '';
  if (!model) {
toastDirect('Elige un modelo de ' + (mode === 'video' ? 'vídeo' : 'imagen'), 'warn');
    return { ok: false, error: 'no-model' };
  }
  const prov = mediaModelProvData(model);
setMediaSlice({ prompt: prompt, model: model });
persistNow();
mediaSetBusyData(true, 'Generando · ' + prov + ' · ' + model + '…');
  try {
    const aspect = (args && args.aspect) || '1:1';
    let n = parseInt(String((args && args.n) || '1'), 10) || 1;
n = Math.min(4, Math.max(1, n));
    let results: MediaItem[] = [];
    if (prov === 'pollinations' || /^pollinations/i.test(model)) {
      let on = false;
      try {
on = !!getConn().pollinationsEnabled;
      } catch (e) {
safe(e);
      }
      if (!on) throw new Error('Pollinations está OFF en Connections');
results = await mediaGenPollinationsData(prompt, n, model);
    } else if (prov === 'openai' || /^gpt-image/i.test(model)) {
results = await mediaGenOpenAIData(prompt, n, model);
    } else if (prov === 'huggingface' || /FLUX|stable-diffusion/i.test(model)) {
results = await mediaGenHuggingFaceData(prompt, n, model);
    } else if (prov === 'stability' || /^stable-image/i.test(model)) {
results = await mediaGenStabilityData(prompt, n, model);
    } else if (prov === 'fal' || /^fal-ai\//i.test(model)) {
results = await mediaGenFalData(prompt, n, model);
    } else if (prov === 'puter' || model === 'puter-txt2img') {
results = await mediaGenPuterData(prompt, n, model);
    } else if (prov === 'openrouter') {
results = await mediaGenOpenRouterData(model, prompt, n);
    } else if (prov === 'google') {
      const key = googleGeminiKeyDirect();
      if (!sbOnDirect() && !key) throw new Error('Configura Google AI Studio en Conexiones');
      
      const gFetch = async function (path: string, body: unknown): Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }> {
        if (sbOnDirect()) {
          const d = await provJsonDirect({ provider: 'google', method: 'POST', path: path, data: body });
          return { ok: true, status: 200, json: async function () { return d; } };
        }
        const r = await httpGuard(
'https://generativelanguage.googleapis.com/v1beta/models/' + path,
          { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) },
        );
        return { ok: r.ok, status: r.status, json: async function () { return r.json().catch(function () { return {}; }); } };
      };
      if (mode === 'video' || /veo/i.test(model)) {
        const body = { instances: [{ prompt: prompt }], parameters: { sampleCount: 1 } };
        const r = await gFetch(encodeURIComponent(model) + ':predictLongRunning', body);
        const d = (await r.json().catch(function () {
          return {};
        })) as { error?: { message?: unknown } };
        if (!r.ok) throw new Error(String((d.error && d.error.message) || 'HTTP ' + r.status));
        throw new Error('Veo es operación larga. Usa imagen por ahora. ' + JSON.stringify(d).slice(0, 120));
      }
      if (/^imagen/i.test(model)) {
        const body = {
instances: [{ prompt: prompt }],
parameters: { sampleCount: n, aspectRatio: aspect } };
        const r = await gFetch(encodeURIComponent(model) + ':predict', body);
        const d = (await r.json().catch(function () {
          return {};
        })) as { error?: { message?: unknown }; predictions?: Array<{ bytesBase64Encoded?: string; image?: string }> };
        if (!r.ok) throw new Error(String((d.error && d.error.message) || 'HTTP ' + r.status));
        (d.predictions || []).forEach(function (p: _GooglePred) {
          const b64 = p.bytesBase64Encoded || p.image;
          if (b64) results.push({ kind: 'image', url: 'data:image/png;base64,' + b64, model: model, prompt: prompt });
        });
        if (!results.length) throw new Error('Imagen no devolvió bytes');
      } else {
        const body = {
contents: [{ role: 'user', parts: [{ text: prompt }] }],
generationConfig: {
responseModalities: ['TEXT', 'IMAGE'],
imageConfig: aspect ? { aspectRatio: aspect } : undefined } };
        for (let i = 0; i < n; i++) {
          const r = await gFetch(encodeURIComponent(model) + ':generateContent', body);
          const d = (await r.json().catch(function () {
            return {};
          })) as { error?: { message?: unknown }; candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> } }> };
        if (!r.ok) throw new Error(String((d.error && d.error.message) || 'HTTP ' + r.status));
          const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
parts.forEach(function (part: _GooglePart) {
            if (part.inlineData && part.inlineData.data) {
              const mime = part.inlineData.mimeType || 'image/png';
results.push({ kind: 'image', url: 'data:' + mime + ';base64,' + part.inlineData.data, model: model, prompt: prompt });
            }
          });
        }
        if (!results.length) throw new Error('Sin imagen. Prueba Nano Banana / Imagen 4 o Puter txt2img.');
      }
    } else {
      throw new Error('Proveedor no soportado aún para media: ' + prov);
    }
    const prev = getMedia().items || [];
    const kept = results.concat(prev).slice(0, 40);
results.concat(prev).slice(40).forEach(function (it) {
      try {
        if (it && it.url && it.url.indexOf('blob:') === 0) URL.revokeObjectURL(it.url);
      } catch {
        /* noop */
      }
    });
setMediaSlice({ items: kept });
mediaSetBusyData(false, results.length + ' generado(s)');
toastDirect('Listo: ' + results.length + ' archivo(s)');
    return { ok: true, results };
  } catch (err) {
mediaSetBusyData(false, 'Error');
toastDirect('Media: ' + errTextH(err), 'err');
    return { ok: false, error: String(errTextH(err)) };
  }
}
