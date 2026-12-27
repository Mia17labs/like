import { getAiKeys, syncAiKeysFromS } from '../../store/slices/aiKeys';
import type { AiKeys } from '../../store/slices/aiKeys';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';
import type { MediaItem } from '../../store/slices/media';
import { getPuter } from '../../lib/puter-sdk';
import { provBlob as provBlobDirect, provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { safeCatch as safeCatchDirect, fetchWithTimeout as fetchWithTimeoutDirect, modFetch as modFetchDirect, promiseTimeout as promiseTimeoutDirect } from '../../lib/utils';

interface _OaiImg { url?: string; b64_json?: string }
interface _OrImg { url?: string; b64_json?: string; image_url?: { url?: string } }

export function safe(e: unknown, ctx = 'media'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

export function keys(): { ai: AiKeys; conn: Conn } {
  try {
syncAiKeysFromS();
  } catch (e) {
safe(e);
  }
  try {
syncConnFromS();
  } catch (e) {
safe(e);
  }
  let ai: AiKeys = {};
  let conn: Conn = {};
  try {
ai = getAiKeys() || {};
  } catch (e) {
safe(e);
  }
  try {
conn = getConn() || {};
  } catch (e) {
safe(e);
  }
  return { ai, conn };
}

function keyFor(...names: string[]): string {
  const { ai, conn } = keys();
  for (const n of names) {
    const v = (ai && ai[n]) || (conn && conn[n]);
    if (v) return String(v);
  }
  return '';
}

export async function httpGuard(url: string, opts?: RequestInit, ms?: number): Promise<Response> {
  try {
    return await fetchWithTimeoutDirect(url, opts);
  } catch {
    return modFetchDirect(url, opts, ms || 30000);
  }
}

export function mediaUrlFromPuterOutData(out?: unknown): string {
  if (!out) return '';
  if (typeof out === 'string') return out;
  const o = out as { tagName?: unknown; src?: unknown; getAttribute?: (n: string) => string | null; url?: unknown; image?: unknown; result?: unknown };
  try {
    const hasImg = typeof (globalThis).HTMLImageElement !== 'undefined';
    if (o.tagName === 'IMG' || (hasImg && (out as object) instanceof (globalThis).HTMLImageElement))
      return (o.src || (o.getAttribute && o.getAttribute('src')) || '') as string;
  } catch (e) {
safe(e);
  }
  if (o.url) return o.url as string;
  if (o.src) return o.src as string;
  if (o.image) return o.image as string;
  if (o.result) return mediaUrlFromPuterOutData(o.result);
  return '';
}

export async function mediaGenOpenAIData(prompt?: string, n?: number, modelId?: string | null): Promise<MediaItem[]> {
  const key = keyFor('openai');
  if (!sbOnDirect() && !key) throw new Error('OpenAI API key missing (Connections)');
  const model = modelId || 'gpt-image-2.6-sunburst';
  if (/sora/i.test(model))
    throw new Error('Sora video API is limited / waitlist — use Media when available or OpenRouter video models');
  const oaiModel = /^gpt-image/i.test(model) ? model : 'gpt-image-2.6-sunburst';
  const results: MediaItem[] = [];
  
  const d = sbOnDirect()
    ? (await provJsonDirect({ provider: 'openai', method: 'POST', path: '/v1/images/generations', data: {
model: oaiModel,
prompt: prompt,
n: Math.min(n || 1, 2),
size: '1024x1024',
    } })) as { error?: { message?: unknown }; data?: _OaiImg[] }
    : await (async function () {
      const r = await httpGuard('https://api.openai.com/v1/images/generations', {
method: 'POST',
headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
body: JSON.stringify({
model: oaiModel,
prompt: prompt,
n: Math.min(n || 1, 2),
size: '1024x1024',
        }),
      });
      const dj = await r.json().catch(function () {
        return {};
      });
      if (!r.ok) throw new Error((dj.error && dj.error.message) || 'OpenAI HTTP ' + r.status);
      return dj;
    })();
  if ((d as { error?: { message?: unknown } }).error) throw new Error(String((d as { error?: { message?: unknown } }).error?.message || 'OpenAI'));
  ((d as { data?: _OaiImg[] }).data || []).forEach(function (img: _OaiImg) {
    const url = img.url || (img.b64_json ? 'data:image/png;base64,' + img.b64_json : '');
    if (url) results.push({ kind: 'image', url: url, model: model, prompt: prompt });
  });
  if (!results.length) throw new Error('OpenAI returned no image');
  return results;
}

export async function mediaGenHuggingFaceData(prompt?: string, n?: number, modelId?: string | null): Promise<MediaItem[]> {
  const key = keyFor('huggingface');
  if (!sbOnDirect() && !key) throw new Error('Hugging Face token missing');
  const model = modelId || 'black-forest-labs/FLUX.1-schnell';
  const results: MediaItem[] = [];
  
  if (sbOnDirect()) {
    try {
      for (let i = 0; i < (n ?? 0); i++) {
        const blob = await provBlobDirect({ provider: 'huggingface', method: 'POST', path: '/models/' + encodeURIComponent(model), data: { inputs: prompt } }, 'image/png');
        const url = URL.createObjectURL(blob);
results.push({ kind: 'image', url: url, model: model, prompt: prompt });
      }
    } catch (e) {
results.forEach((it) => {
        try {
          if (it && it.url && it.url.indexOf('blob:') === 0) URL.revokeObjectURL(it.url);
        } catch {
          /* */
        }
      });
      throw e;
    }
    return results;
  }
  try {
    for (let i = 0; i < (n ?? 0); i++) {
      const r = await httpGuard('https://api-inference.huggingface.co/models/' + encodeURIComponent(model), {
method: 'POST',
headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
body: JSON.stringify({ inputs: prompt }),
      });
      if (!r.ok) {
        const err = await r.text();
        throw new Error('HF ' + r.status + ': ' + String(err).slice(0, 160));
      }
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
results.push({ kind: 'image', url: url, model: model, prompt: prompt });
    }
  } catch (e) {

results.forEach((it) => {
      try {
        if (it && it.url && it.url.indexOf('blob:') === 0) URL.revokeObjectURL(it.url);
      } catch {
        /* */
      }
    });
    throw e;
  }
  return results;
}

export async function mediaGenStabilityData(prompt?: string, n?: number, modelId?: string | null): Promise<MediaItem[]> {
  const key = keyFor('stability');
  if (!sbOnDirect() && !key) throw new Error('Stability API key missing');
  const results: MediaItem[] = [];
  
  if (sbOnDirect()) {
    try {
      for (let i = 0; i < (n ?? 0); i++) {
        const blob = await provBlobDirect({ provider: 'stability', method: 'POST', path: '/v2beta/stable-image/generate/core', data: { _multipart: { prompt: prompt, output_format: 'png' } } }, 'image/png');
        const url = URL.createObjectURL(blob);
results.push({ kind: 'image', url: url, model: modelId || 'stable-image-core', prompt: prompt });
      }
    } catch (e) {
results.forEach((it) => {
        try {
          if (it && it.url && it.url.indexOf('blob:') === 0) URL.revokeObjectURL(it.url);
        } catch {
          /* */
        }
      });
      throw e;
    }
    return results;
  }
  try {
    for (let i = 0; i < (n ?? 0); i++) {
      const fd = new FormData();
fd.append('prompt', prompt as string);
fd.append('output_format', 'png');
      const r = await httpGuard('https://api.stability.ai/v2beta/stable-image/generate/core', {
method: 'POST',
headers: { Authorization: 'Bearer ' + key, Accept: 'image/*' },
body: fd,
      });
      if (!r.ok) {
        const err = await r.text();
        throw new Error('Stability ' + r.status + ': ' + String(err).slice(0, 160));
      }
      const blob = await r.blob();
results.push({ kind: 'image', url: URL.createObjectURL(blob), model: modelId || 'stable-image-core', prompt: prompt });
    }
  } catch (e) {

results.forEach((it) => {
      try {
        if (it && it.url && it.url.indexOf('blob:') === 0) URL.revokeObjectURL(it.url);
      } catch {
        /* */
      }
    });
    throw e;
  }
  return results;
}

export async function mediaGenFalData(prompt?: string, n?: number, modelId?: string | null): Promise<MediaItem[]> {
  const key = keyFor('fal');
  if (!sbOnDirect() && !key) throw new Error('fal.ai key missing');
  const model = modelId || 'fal-ai/flux/schnell';
  const results: MediaItem[] = [];
  
  if (sbOnDirect()) {
    for (let i = 0; i < (n ?? 0); i++) {
      const pd = (await provJsonDirect({ provider: 'fal', method: 'POST', path: '/' + String(model).replace(/^\/+/, ''), data: { prompt: prompt, image_size: 'square_hd' } })) as { images?: Array<{ url?: string } | string>; image?: string; url?: string };
      const purl = ((pd.images && pd.images[0] && ((pd.images[0] as { url?: string }).url || pd.images[0])) || pd.image || pd.url) as string;
      if (!purl) throw new Error('fal: no image in response');
results.push({ kind: 'image', url: String(purl), model: model, prompt: prompt });
    }
    return results;
  }
  const d = await (async function () {
      const r = await httpGuard('https://fal.run/' + model, {
method: 'POST',
headers: { Authorization: 'Key ' + key, 'Content-Type': 'application/json' },
body: JSON.stringify({ prompt: prompt, image_size: 'square_hd' }),
      });
      if (!r.ok) {
        const err = await r.text();
        throw new Error('fal ' + r.status + ': ' + String(err).slice(0, 160));
      }
      return r.json();
    })();
  {
    const url = ((d.images && d.images[0] && ((d.images[0] as { url?: string }).url || d.images[0])) || d.image || d.url) as string;
    if (!url) throw new Error('fal: no image in response');
    for (let i = 0; i < (n ?? 0); i++) {
results.push({ kind: 'image', url: String(url), model: model, prompt: prompt });
    }
  }
  return results;
}

export async function mediaGenPuterData(prompt?: string, n?: number, modelId?: string | null): Promise<MediaItem[]> {

  const p = getPuter();
  if (typeof p === 'undefined' || !p.ai || typeof p.ai.txt2img !== 'function')
    throw new Error('Puter no está cargado. Activa Puter en Conexiones y recarga.');
  const txt2img = p.ai.txt2img;
  const results: MediaItem[] = [];
  const mid = modelId && modelId !== 'puter-txt2img' ? modelId : undefined;
  for (let i = 0; i < (n ?? 0); i++) {
    let out;

    try {
out = mid ? await promiseTimeoutDirect(txt2img(prompt, { model: mid }) as Promise<unknown>, 120000, 'Puter') : await promiseTimeoutDirect(txt2img(prompt) as Promise<unknown>, 120000, 'Puter');
    } catch (e1) {
      try {
out = mid
? await promiseTimeoutDirect(txt2img({ prompt: prompt, model: mid }) as Promise<unknown>, 120000, 'Puter')
: await promiseTimeoutDirect(txt2img({ prompt: prompt }) as Promise<unknown>, 120000, 'Puter');
      } catch {
        throw e1;
      }
    }
    const url = mediaUrlFromPuterOutData(out);
    if (url) results.push({ kind: 'image', url: url, model: mid || 'puter-txt2img', prompt: prompt });
  }
  if (!results.length) throw new Error('Puter no devolvió imagen (¿aceptaste el login Puter?)');
  return results;
}

export async function mediaGenPollinationsData(prompt?: string, n?: number, modelId?: string | null): Promise<MediaItem[]> {
  const ImgC = (typeof Image === 'function' ? Image : null);
  if (!ImgC) throw new Error('Image no disponible en este entorno');
  const model = /turbo/i.test(modelId || '') ? 'turbo' : 'flux';
  const results: MediaItem[] = [];
  for (let i = 0; i < (n ?? 0); i++) {
    const seed = Math.floor(Math.random() * 1e9);
    const url =
'https://image.pollinations.ai/prompt/' +
encodeURIComponent(prompt as string) +
'?model=' + encodeURIComponent(model) +
'&width=1024&height=1024&nologo=true&seed=' + seed + '&_=' + Date.now();
    try {
      await new Promise<void>(function (res, rej) {
        const img = new ImgC();
img.crossOrigin = 'anonymous';
img.onload = function () {
results.push({ kind: 'image', url: url, model: 'pollinations-' + model, prompt: prompt });
res();
        };
img.onerror = function () {
rej(new Error('Pollinations no cargó la imagen (seed ' + seed + ')'));
        };
img.src = url;
      });
    } catch (eImg) {
safe(eImg, 'media-pollinations');
    }
  }
  if (!results.length) throw new Error('Pollinations no respondió');
  return results;
}

export async function mediaGenOpenRouterData(model?: string, prompt?: string, n?: number): Promise<MediaItem[]> {
  const key = keyFor('openrouter');
  if (!sbOnDirect() && !key) throw new Error('Falta API key OpenRouter');
  const results: MediaItem[] = [];
  
  if (sbOnDirect()) {
    try {
      const pd = (await provJsonDirect({ provider: 'openrouter', method: 'POST', path: '/api/v1/images', data: { model: model, prompt: prompt, n: n } })) as { data?: _OrImg[]; images?: _OrImg[] };
      const arr = pd.data || pd.images || [];
arr.forEach(function (im: _OrImg) {
        const u =
          (im.url || (im.b64_json ? 'data:image/png;base64,' + im.b64_json : '') || (im.image_url && im.image_url.url)) || '';
        if (u) results.push({ kind: 'image', url: u, model: model, prompt: prompt });
      });
      if (results.length) return results;
    } catch (e) {
safe(e);
    }
  } else {
  try {
    const r = await httpGuard('https://openrouter.ai/api/v1/images', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
Authorization: 'Bearer ' + key,
'HTTP-Referer': 'https://mialike.local',
'X-Title': 'MiaLike',
      },
body: JSON.stringify({ model: model, prompt: prompt, n: n }),
    });
    if (r.ok) {
      const d = await r.json().catch(function () {
        return {};
      });
      const arr = d.data || d.images || [];
arr.forEach(function (im: _OrImg) {
        const u =
          (im.url || (im.b64_json ? 'data:image/png;base64,' + im.b64_json : '') || (im.image_url && im.image_url.url)) || '';
        if (u) results.push({ kind: 'image', url: u, model: model, prompt: prompt });
      });
      if (results.length) return results;
    }
  } catch (e) {
safe(e);
  }
  } 
  
  if (sbOnDirect()) {
    if (!results.length) throw new Error('OpenRouter imágenes sin resultado (Servidor)');
    return results;
  }
  for (let i = 0; i < (n ?? 0); i++) {
    const body = {
model: model,
messages: [{ role: 'user', content: prompt }],
modalities: ['image', 'text'],
    };
    const r = await httpGuard('https://openrouter.ai/api/v1/chat/completions', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
Authorization: 'Bearer ' + key,
'HTTP-Referer': 'https://mialike.local',
'X-Title': 'MiaLike',
      },
body: JSON.stringify(body),
    });
    const d = await r.json().catch(function () {
      return {};
    });
    if (!r.ok) throw new Error((d.error && (d.error.message || d.error)) || 'HTTP ' + r.status);
    const msg = (d.choices && d.choices[0] && d.choices[0].message) || {};
    (msg.images || []).forEach(function (im: _OrImg) {
      const u = (im.image_url && im.image_url.url) || im.url || '';
      if (u) results.push({ kind: 'image', url: u, model: model, prompt: prompt });
    });
    const content= String(msg.content || '');
    const m = content.match(/data:image\/[a-zA-Z+]+;base64,[A-Za-z0-9+/=]+/);
    if (m) results.push({ kind: 'image', url: m[0], model: model, prompt: prompt });
    const urlMd = content.match(/!\[[^\]]*\]\((https?:[^)]+)\)/);
    if (urlMd) results.push({ kind: 'image', url: urlMd[1], model: model, prompt: prompt });
  }
  if (!results.length)
    throw new Error('OpenRouter no devolvió imagen (muchas :free no generan imagen; usa Puter o Pollinations)');
  return results;
}

export async function mediaTestProviderData(prov?: string): Promise<MediaItem[] | boolean> {
  const prompt = 'simple red circle on white background, minimal';
  if (prov === 'huggingface') return mediaGenHuggingFaceData(prompt, 1, null);
  if (prov === 'stability') return mediaGenStabilityData(prompt, 1, null);
  if (prov === 'fal') return mediaGenFalData(prompt, 1, null);
  if (prov === 'elevenlabs') {
    const key = keyFor('elevenlabs', 'elevenKey');
    if (!key) throw new Error('ElevenLabs key missing');
    await httpGuard('https://api.elevenlabs.io/v1/user', { headers: { 'xi-api-key': key } }, 15000);
    return true;
  }
  if (prov === 'pollinations') return mediaGenPollinationsData(prompt, 1, 'flux');
  throw new Error('Unknown provider');
}
