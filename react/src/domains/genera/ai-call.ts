import { CHAT_TIMEOUT_MS, chatOpenAICompat, checkStreamResponse, pumpSse } from './ai-transport';
export { chatOpenAICompat, isLengthError } from './ai-transport';

import { chatViaEdge as chatViaEdgeDirect, hasServerKey as hasServerKeyDirect } from '../../lib/ai-edge';
import { chatViaProv as chatViaProvDirect, parseOpenAIChat as parseOpenAIChatDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { ensurePuterSdkData, getPuter as getPuterSdk } from '../../lib/puter-sdk';
import { awsSigV4 as awsSigV4Direct, errText as errTextDirect, promiseTimeout as promiseTimeoutDirect } from '../../lib/utils';
import type { AwsState } from '../../store/slices/aws';
import { getAws, syncAwsFromS } from '../../store/slices/aws';
import type { ChatMsg, FileRef } from '../../store/slices/term';
import type { AipRow, CallAIOpts, _Puter } from './ai-base';
import { aipList, apiModelIdData, googleGeminiKeyData, httpGuard, isProviderReadyData, keyOfData, keybag, netErrOf, safe } from './ai-base';
import { mistralApiBaseData } from './ai-mistral';
import { apiErrorMessage, messageHasImages, puterExtractText, toMultimodalMessages } from './aimsgs';
import { isImageModel as isImageModelDirect, isVideoModel as isVideoModelDirect } from './models';

let opencodeGoSession = '';
function opencodeGoSessionId(): string {
  if (!opencodeGoSession) {
    try {
      const c = globalThis.crypto;
      opencodeGoSession = c && typeof c.randomUUID === 'function' ? 'mialike-' + c.randomUUID() : 'mialike-session';
    } catch {
      opencodeGoSession = 'mialike-session';
    }
  }
  return opencodeGoSession;
}

export async function callAIData(modelId?: string, system?: string, messages?: ChatMsg[], opts?: CallAIOpts): Promise<string> {
opts = opts || {};
  const maxTok = opts.maxTokens || 4096;
  const temp = opts.temperature != null ? opts.temperature : 0.6;
  const isVideoOf = isVideoModelDirect;
  const isImageOf = isImageModelDirect;
  const readyOf = isProviderReadyData;
  function aipTextRow(p?: AipRow | null) {
    if (!p) return false;
    try {
      if (isVideoOf && isVideoOf(p)) return false;
    } catch (e) {
safe(e);
    }
    try {
      if (isImageOf && isImageOf(p)) return false;
    } catch (e) {
safe(e);
    }
    return true;
  }
  function readyProv(k?: string | number): boolean {
    if (readyOf) {
      try {
        return !!readyOf(String(k));
      } catch (e) {
safe(e);
        return false;
      }
    }
    return isProviderReadyData(String(k));
  }
  let mp: AipRow | null = aipList().find(function (p: AipRow) {
    return p && p[0] === modelId;
  }) || null;
  if (mp && !aipTextRow(mp)) mp = null;
  if (!mp) {
mp = aipList().find(function (p: AipRow) {
      return p && p[0] === modelId && readyProv(p[1]);
    }) || null;
  } else {
    const alts = aipList().filter(function (p: AipRow) {
      return p && p[0] === modelId;
    });
    if (alts.length > 1) {
      const ready = alts.find(function (p: AipRow) {
        return readyProv(p[1]);
      });
      if (ready) mp = ready;
    }
  }
  if (!mp) {
mp = aipList().find(function (p: AipRow) {
      return p && p[0] === 'puter-auto';
    }) || aipList().find(function (p: AipRow) {
      return aipTextRow(p) && readyProv(p[1]);
    }) || null;
  }
  if (!mp) throw new Error('Sin proveedor de texto conectado: revisa Connections (Puter u otra IA).');
  const prov = String(mp[1]);
  const key = keyOfData(prov) || (prov === 'google' ? googleGeminiKeyData() : '') || '';
  const realId = apiModelIdData(mp);
  const hasImg = messageHasImages(messages);
  const mm: Array<{ role?: string; content?: unknown }> = hasImg ? toMultimodalMessages(messages) : (messages || []).map(function (m: ChatMsg) {
    return { role: m.role, content: m.content || '' };
  });
  const full: Array<{ role?: string; content?: unknown }> = [{ role: 'system', content: system }, ...mm];
  try {
    if (prov === 'puter') {
      const { conn } = keybag();
      if (!(conn && conn.puterEnabled === true))
        throw new Error('Puter está desactivado en Conexiones. Actívalo antes de usar.');
      try {
        await ensurePuterSdkData();
      } catch { /* */ }
      const puter = getPuterSdk() as unknown as _Puter | undefined;
      if (typeof puter === 'undefined' || !puter || !puter.ai || typeof puter.ai.chat !== 'function')
        throw new Error('Puter.js no está cargado. Revisa la red o recarga la página.');
      let puterModel = realId;
      if (!puterModel || puterModel === 'puter-auto' || puterModel === 'auto') {
puterModel = 'gpt-6-luna';
      } else if (hasImg && /openrouter\/free|:free$/i.test(String(puterModel))) {
puterModel = 'gpt-6-luna';
      }
      const puterPayload = full;
      try {
        const resp = await promiseTimeoutDirect(puter.ai.chat(puterPayload, { model: puterModel }) as Promise<unknown>, 120000, 'Puter');
        return puterExtractText(resp);
      } catch (ePuter1) {
        if (hasImg) {
          const alt = full.map(function (m: { role?: string; content?: unknown }) {
            if (!Array.isArray(m.content)) return m;
            const texts: unknown[] = [];
            const imgs: unknown[] = [];
m.content.forEach(function (p?) {
              if (p.type === 'text') texts.push(p.text);
              if (p.type === 'image_url' && p.image_url && p.image_url.url) imgs.push(p.image_url.url);
            });
            return { role: m.role, content: texts.join('\n') + (imgs.length ? '\n\n[images attached: ' + imgs.length + ']' : ''), images: imgs };
          });
          try {
            const resp2 = await promiseTimeoutDirect(puter.ai.chat(alt, { model: puterModel }) as Promise<unknown>, 120000, 'Puter');
            return puterExtractText(resp2);
          } catch {
            throw new Error('Puter no aceptó la imagen. Prueba Gemini (visión) en Connections o un modelo GPT-6. Detalle: ' + errTextDirect(ePuter1));
          }
        }
        throw ePuter1;
      }
    }
    if (prov === 'openrouter') {
      
      if (hasServerKeyDirect('openrouter')) {
        return await chatViaEdgeDirect('openrouter', realId, system, mm, maxTok, temp, (opts && opts.signal) || undefined);
      }
      
      if (sbOnDirect()) throw new Error('OpenRouter: fija la clave en Servidor (equipo).');
      const orKey = keyOfData('openrouter');
      if (!orKey) throw new Error('Añade la API Key de OpenRouter en Conexiones (openrouter.ai/keys · gratis).');
      let orModel = realId;
      if (orModel === 'openrouter/auto' || orModel === 'openrouter/free') {
        const freeOr2 = aipList().find(function (p?) {
          return p && p[1] === 'openrouter' && (p[7] === 'free' || /:free$/i.test(String(p[0] || '')));
        });

orModel = freeOr2 ? String(freeOr2[0]) : 'openai/gpt-6.2-sol';
      }
      if (hasImg && /:free$/i.test(String(orModel))) orModel = 'openai/gpt-6.2-sol';

      const orDetail = function (e: unknown): string {
        try {
          const er = (e as { error?: { metadata?: { raw?: unknown } } }).error;
          const raw = er && er.metadata && er.metadata.raw;
          const txt = typeof raw === 'string' ? raw : JSON.stringify(raw);
          if (txt && txt.length > 2) {
            const cut = txt.slice(0, 220);
            const m = cut.match(/"message"\s*:\s*"([^"]{4,180})"/);
            return m ? m[1] : cut;
          }
        } catch { /* */ }
        return '';
      };

      let txtOr: string;
      try {
txtOr = await chatOpenAICompat({
url: 'https://openrouter.ai/api/v1/chat/completions',
headers: {
'Content-Type': 'application/json',
Authorization: 'Bearer ' + orKey,
'HTTP-Referer': 'https://mialike.os',
'X-Title': 'MiaLike OS',
          },
body: function (mt: number, stream: boolean) {
            return JSON.stringify({ model: orModel, max_tokens: mt, temperature: temp, messages: full, stream: stream });
          },
signal: (opts && opts.signal) || undefined,
maxTok: maxTok,
onToken: opts && opts.onToken,
retryGeneric: true,
parseErr: function (status: number, e: unknown) {
            const msg = apiErrorMessage(status, e, 'HTTP ' + status);
            const det = orDetail(e);
            return msg + (det ? ' · ' + det : '');
          },
        });
      } catch (eO) {
        throw new Error('OpenRouter: ' + errTextDirect(eO, 'HTTP ?'));
      }
      if (!txtOr) {
        throw new Error('OpenRouter: respuesta vacía');
      }
      return txtOr;
    }
    if (prov === 'orcarouter') {
      let orcaModel = realId === 'orcarouter/auto' ? 'orcarouter/auto' : realId;
      if (hasImg && /-free$/i.test(String(orcaModel))) orcaModel = 'openai/gpt-6.2-sol';
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('orcarouter', '/v1/chat/completions', { model: orcaModel, max_tokens: maxTok, temperature: temp, messages: full }, parseOpenAIChatDirect);
        } catch (eP) {
          throw new Error('OrcaRouter: ' + errTextDirect(eP, 'Servidor'));
        }
      }
      const { keys, conn } = keybag();
      const orcaKey= String((keys && keys.orcarouter) || (conn && conn.orcarouter) || '').trim();
      if (!orcaKey) throw new Error('Añade la API Key de OrcaRouter en Conexiones (orcarouter.ai · sk-orca-…).');

      let txt: string;
      try {
txt = await chatOpenAICompat({
url: 'https://api.orcarouter.ai/v1/chat/completions',
headers: {
'Content-Type': 'application/json',
Authorization: 'Bearer ' + orcaKey,
'HTTP-Referer': 'https://mialike.os',
'X-Title': 'MiaLike OS',
          },
body: function (mt: number, stream: boolean) {
            return JSON.stringify({ model: orcaModel, max_tokens: mt, temperature: temp, messages: full, stream: stream });
          },
signal: (opts && opts.signal) || undefined,
maxTok: maxTok,
onToken: opts && opts.onToken,
        });
      } catch (eO) {
        throw new Error('OrcaRouter: ' + errTextDirect(eO, 'HTTP ?'));
      }
      if (!txt) {
        throw new Error('OrcaRouter: respuesta vacía · model=' + orcaModel);
      }
      return txt;
    }
    if (prov === 'qwen') {
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('qwen', '/compatible-mode/v1/chat/completions', { model: realId, max_tokens: maxTok, temperature: temp, messages: full }, parseOpenAIChatDirect);
        } catch (eP) {
          throw new Error('Qwen: ' + errTextDirect(eP, 'Servidor'));
        }
      }
      const qk = keyOfData('qwen');
      if (!qk) throw new Error('Añade la API Key de Qwen (Connections o Admin · claves globales)');

      return await chatOpenAICompat({
url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + qk },
body: function (mt: number, stream: boolean) {
          return JSON.stringify({ model: realId, max_tokens: mt, temperature: temp, messages: full, stream: stream });
        },
signal: (opts && opts.signal) || undefined,
maxTok: maxTok,
onToken: opts && opts.onToken,
parseErr: function (status: number, e: unknown) {
          const ee = (e || {}) as { error?: { message?: unknown } };
          return String((ee.error && ee.error.message) || 'HTTP ' + status);
        },
      });
    }
    if (prov === 'opencodego') {
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('opencodego', '/inference/go/v1/chat/completions', { model: realId, max_tokens: maxTok, temperature: temp, messages: full }, parseOpenAIChatDirect);
        } catch (eP) {
          throw new Error('OpenCode Go: ' + errTextDirect(eP, 'Servidor'));
        }
      }
      if (!key) throw new Error('Añade la API Key de OpenCode Go en Conexiones · 1·Inteligencia');

      return await chatOpenAICompat({
url: 'https://opencode.ai/inference/go/v1/chat/completions',
headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, 'x-opencode-session': opencodeGoSessionId() },
body: function (mt: number, stream: boolean) {
          return JSON.stringify({ model: realId, max_tokens: mt, temperature: temp, messages: full, stream: stream });
        },
signal: (opts && opts.signal) || undefined,
maxTok: maxTok,
onToken: opts && opts.onToken,
parseErr: function (status: number, e: unknown) {
          const ee = (e || {}) as { error?: { message?: unknown } };
          return String((ee.error && ee.error.message) || 'OpenCode Go HTTP ' + status);
        },
      });
    }
    if (prov === 'custom') {
      const { conn } = keybag();
      const cUrl= String((conn && conn.customBaseUrl) || '').trim().replace(/\/+$/, '');
      const cModel = String((conn && conn.customModel) || '').trim() || realId;
      if (!cUrl) throw new Error('Configura la URL base del router externo en Conexiones (ej. https://api.proveedor.com/v1)');
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('custom', '/chat/completions', { model: cModel, max_tokens: maxTok, temperature: temp, messages: full }, parseOpenAIChatDirect, { _base: cUrl });
        } catch (eP) {
          throw new Error('Router externo: ' + errTextDirect(eP, 'Servidor'));
        }
      }
      const cKey = keyOfData('custom');
      if (!cKey) throw new Error('Añade la API key del router externo en Conexiones');

      return await chatOpenAICompat({
url: cUrl + '/chat/completions',
headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cKey },
body: function (mt: number, stream: boolean) {
          return JSON.stringify({ model: cModel, max_tokens: mt, temperature: temp, messages: full, stream: stream });
        },
signal: (opts && opts.signal) || undefined,
maxTok: maxTok,
onToken: opts && opts.onToken,
parseErr: function (status: number, e: unknown) {
          const ee = (e || {}) as { error?: { message?: unknown } };
          return String((ee.error && ee.error.message) || 'Router externo HTTP ' + status);
        },
      });
    }
    if (prov === 'anthropic') {
      if (!key) throw new Error('Añade la API Key de Anthropic en Conexiones.');
      const antMsgs = (messages || []).map(function (m: ChatMsg) {
        const imgs = (m.files || []).filter(function (f?: FileRef) {
          return f && f.isImg && f.data && String(f.data).indexOf('base64,') > 0;
        });
        if (!imgs.length) return { role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content || '' };
        const content = [];
        if (m.content) content.push({ type: 'text', text: String(m.content) });
imgs.forEach(function (f: FileRef) {
          const b64 = String(f.data).split('base64,')[1];
          const mime = f.type && f.type.indexOf('image/') === 0 ? f.type : 'image/png';
content.push({ type: 'image', source: { type: 'base64', media_type: mime, data: b64 } });
        });
        return { role: m.role === 'assistant' ? 'assistant' : 'user', content: content };
      });
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('anthropic', '/v1/messages', { model: realId, max_tokens: maxTok, temperature: temp, system: system, messages: antMsgs }, function (data: unknown) {
            const parts = (((data || {}) as { content?: Array<{ text?: unknown }> }).content) || [];
            return parts.map((b) => String((b && b.text) || '')).join('');
          });
        } catch (eP) {
          throw new Error('Anthropic: ' + errTextDirect(eP, 'Servidor'));
        }
      }

      const antHeaders = {
'Content-Type': 'application/json',
'x-api-key': key,
'anthropic-version': '2023-06-01',
'anthropic-dangerous-direct-browser-access': 'true',
      };
      const antBody = function (stream: boolean) {
        return JSON.stringify({ model: realId, max_tokens: maxTok, temperature: temp, system: system, messages: antMsgs, stream: stream });
      };
      if (opts && opts.onToken) {
        try {
          const rs = await httpGuard('https://api.anthropic.com/v1/messages', {
signal: (opts && opts.signal) || undefined,
method: 'POST',
headers: Object.assign({ Accept: 'text/event-stream' }, antHeaders),
body: antBody(true),
          }, CHAT_TIMEOUT_MS);
          await checkStreamResponse(rs);
          if (rs.ok) {
            let out = '';
            const consumed = await pumpSse(rs, function (ev: string, d: unknown) {
              if (ev && ev !== 'content_block_delta') return;
              try {
                const t = ((d as { delta?: { text?: unknown } }).delta || {}).text;
                if (typeof t === 'string' && t) {
out += t;
                  try {
                    if (opts && opts.onToken) opts.onToken(t);
                  } catch { /* */ }
                }
              } catch { /* noop */ }
            });
            if (consumed && out) return out;
          }
        } catch {
opts.signal?.throwIfAborted();
        }
      }
      const r = await httpGuard('https://api.anthropic.com/v1/messages', {
signal: (opts && opts.signal) || undefined,
method: 'POST',
headers: antHeaders,
body: antBody(false),
      }, CHAT_TIMEOUT_MS);
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error((e.error && e.error.message) || 'HTTP ' + r.status);
      }
      const d = await r.json();
      return (d.content || []).map((b: { text?: unknown }) => b.text || '').join('');
    }
    if (prov === 'google') {
      
      if (hasServerKeyDirect('google')) {
        return await chatViaEdgeDirect('google', realId, system, mm, maxTok, temp, (opts && opts.signal) || undefined);
      }
      
      if (sbOnDirect()) throw new Error('Google: fija la clave en Servidor (equipo).');
      const gKey = googleGeminiKeyData() || key;
      if (!gKey) throw new Error('Añade la API Key de Google AI Studio (Gemini) en Conexiones. No uses la clave de Places.');
      const contents = (messages || []).map(function (m: ChatMsg) {
        const parts: Array<{ text?: unknown; inlineData?: { mimeType: string; data: string } }> = [{ text: m.content || '' }];
        (m.files || []).forEach(function (f: FileRef) {
          if (f.isImg && f.data && String(f.data).indexOf('base64,') > 0) {
            const b64 = String(f.data).split('base64,')[1];
            const mime = f.type && f.type.indexOf('image/') === 0 ? f.type : 'image/png';
parts.push({ inlineData: { mimeType: mime, data: b64 } });
          }
        });
        return { role: m.role === 'assistant' ? 'model' : 'user', parts: parts };
      });
      const body = JSON.stringify({
system_instruction: { parts: [{ text: system || '' }] },
contents: contents,
tools: opts && opts.grounding ? [{ google_search: {} }] : undefined,
generationConfig: { maxOutputTokens: maxTok, temperature: temp },
      });

      const tryIds = [realId, 'gemini-4-neon', 'gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].filter(function (x: string, i: number, a: string[]) {
        return x && a.indexOf(x) === i && !/image|video|embed/i.test(x);
      });
      let lastErr = '';
      for (let i = 0; i < tryIds.length; i++) {
        const mid = tryIds[i];

        if (opts && opts.onToken) {
          try {
            const rss = await httpGuard('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mid) + ':streamGenerateContent?alt=sse', {
signal: (opts && opts.signal) || undefined,
method: 'POST',
headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gKey },
body: body,
            }, CHAT_TIMEOUT_MS);
            await checkStreamResponse(rss);
            if (rss.ok) {
              let out = '';
              const consumed = await pumpSse(rss, function (_ev: string, d: unknown) {
                try {
                  const cands = (d as { candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }> }).candidates || [];
                  for (const c0 of cands) {
                    const parts = (c0.content && c0.content.parts) || [];
                    for (const p0 of parts) {
                      if (typeof p0.text === 'string' && p0.text) {
out += p0.text;
                        try {
                          if (opts && opts.onToken) opts.onToken(p0.text);
                        } catch { /* */ }
                      }
                    }
                  }
                } catch { /* noop */ }
              });
              if (consumed && out) return out;
            }
          } catch {
opts.signal?.throwIfAborted();
          }
        }
        const r = await httpGuard('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mid) + ':generateContent', {
signal: (opts && opts.signal) || undefined,
method: 'POST',
headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gKey },
body: body,
        }, CHAT_TIMEOUT_MS); 
        if (r.ok) {
          const d = await r.json();
          return ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || []).map((p: { text?: unknown }) => p.text || '').join('');
        }
        const e = await r.json().catch(() => ({}));
lastErr = (e.error && (e.error.message || e.error.status)) || 'HTTP ' + r.status;
        if (r.status === 400 || r.status === 403 || r.status === 401) {
          if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED|API_KEY_SERVICE_BLOCKED/i.test(String(lastErr))) {
            throw new Error('Clave Gemini inválida o sin acceso a Generative Language API. Crea una en aistudio.google.com/apikey (no Places). Detalle: ' + lastErr);
          }
        }
        if (r.status !== 404 && !/not found|NOT_FOUND/i.test(String(lastErr))) break;
      }
      throw new Error(lastErr || 'Gemini no respondió');
    }
    if (prov === 'cohere') {
      const hist = (messages || []).slice(0, -1).map((m: ChatMsg) => ({
role: m.role === 'assistant' ? 'CHATBOT' : 'USER',
message: m.content,
      }));
      const last = (messages || [])[(messages || []).length - 1];
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('cohere', '/v1/chat', { model: realId, preamble: system, chat_history: hist, message: last ? last.content : '', max_tokens: maxTok }, function (data: unknown) {
            return String(((data || {}) as { text?: unknown }).text || '');
          });
        } catch (eP) {
          throw new Error('Cohere: ' + errTextDirect(eP, 'Servidor'));
        }
      }
      if (!key) throw new Error('Añade la API Key de Cohere en Conexiones.');
      const r = await httpGuard('https://api.cohere.com/v1/chat', {
signal: (opts && opts.signal) || undefined,
method: 'POST',
headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
body: JSON.stringify({ model: realId, preamble: system, chat_history: hist, message: last ? last.content : '', max_tokens: maxTok }),
      }, CHAT_TIMEOUT_MS); 
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.message || 'HTTP ' + r.status);
      }
      const d = await r.json();
      return d.text || '';
    }
    if (prov === 'bedrock') {
      const conv = (messages || []).map((m: ChatMsg) => ({
role: m.role === 'assistant' ? 'assistant' : 'user',
content: [{ text: m.content }],
      }));
      const convBody = {
system: [{ text: system }],
messages: conv,
inferenceConfig: { maxTokens: maxTok, temperature: temp },
      };
      const convPath = '/model/' + encodeURIComponent(String(mp[0])) + '/converse';
      
      if (sbOnDirect()) {
        try {
          return await chatViaProvDirect('bedrock', convPath, convBody, function (data: unknown) {
            const d = (data || {}) as { output?: { message?: { content?: Array<{ text?: unknown }> } } };
            return ((d.output && d.output.message && d.output.message.content) || []).map((c) => String((c && c.text) || '')).join('');
          });
        } catch (eP) {
          throw new Error('Bedrock: ' + errTextDirect(eP, 'Servidor'));
        }
      }
      let aws: AwsState = { accessKey: '', secretKey: '', region: '', sessionToken: '' };
      try {
syncAwsFromS();
aws = getAws() || {};
      } catch (e) {
safe(e);
      }
      if (!aws.accessKey || !aws.secretKey) throw new Error('Configura tus credenciales AWS Bedrock en Conexiones.');
      const body = JSON.stringify(convBody);
      const r = await awsSigV4Direct({
method: 'POST',
url: 'https://bedrock-runtime.' + aws.region + '.amazonaws.com/model/' + encodeURIComponent(String(mp[0])) + '/converse',
region: aws.region,
service: 'bedrock',
accessKey: aws.accessKey,
secretKey: aws.secretKey,
sessionToken: aws.sessionToken,
body: body,
headers: { 'Content-Type': 'application/json' },
timeoutMs: CHAT_TIMEOUT_MS, 
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.message || 'HTTP ' + r.status);
      }
      const d = await r.json();
      return ((d.output && d.output.message && d.output.message.content) || []).map((c: { text?: unknown }) => c.text || '').join('');
    }
    
    if (sbOnDirect()) {
      try {
        const compatPath: Record<string, string> = {
openai: '/v1/chat/completions', deepseek: '/v1/chat/completions', mistral: '/v1/chat/completions',
xai: '/v1/chat/completions', meta: '/v1/chat/completions', perplexity: '/chat/completions', together: '/v1/chat/completions',
        };
        const cpath = compatPath[prov];
        if (!cpath) throw new Error('Proveedor no soportado: ' + prov);
        const cbody: Record<string, unknown> = { model: realId, messages: full, temperature: temp };
        if (prov === 'xai') {
cbody.max_tokens = maxTok;
cbody.max_completion_tokens = maxTok;
        } else cbody.max_tokens = maxTok;
        const cquery: Record<string, unknown> = {};
        if (prov === 'mistral') {
          try {
            if (mistralApiBaseData().indexOf('api.eu.mistral.ai') >= 0) cquery._host = 'api.eu.mistral.ai';
          } catch { /* */ }
        }
        return await chatViaProvDirect(prov, cpath, cbody, parseOpenAIChatDirect, cquery);
      } catch (eP) {
        throw new Error(errTextDirect(eP, 'Servidor'));
      }
    }
    if (!key) throw new Error('Añade la API Key de ' + mp[2] + ' en Conexiones.');
    const mistralChat = mistralApiBaseData() + '/chat/completions';
    const urls: Record<string, string> = {
openai: 'https://api.openai.com/v1/chat/completions',
deepseek: 'https://api.deepseek.com/v1/chat/completions',
mistral: mistralChat,
xai: 'https://api.x.ai/v1/chat/completions',
meta: 'https://api.meta.ai/v1/chat/completions',
perplexity: 'https://api.perplexity.ai/chat/completions',
together: 'https://api.together.xyz/v1/chat/completions',
    };
    if (!urls[prov]) throw new Error('Proveedor no soportado: ' + prov);

    const bodyObjBase: Record<string, unknown> = { model: realId, messages: full, temperature: temp };
    try {
      return await chatOpenAICompat({
url: urls[prov],
headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
body: function (mt: number, stream: boolean) {
          const b: Record<string, unknown> = Object.assign({}, bodyObjBase, { stream: stream });
          if (prov === 'xai') {
b.max_tokens = mt;
b.max_completion_tokens = mt;
          } else b.max_tokens = mt;
          return JSON.stringify(b);
        },
signal: (opts && opts.signal) || undefined,
maxTok: maxTok,
onToken: opts && opts.onToken,
parseErr: function (status: number, e: unknown) {
          const ee = (e || {}) as { error?: { message?: unknown; error?: unknown }; message?: unknown };
          const msg = (ee.error && (ee.error.message || ee.error)) || ee.message || 'HTTP ' + status;
          return typeof msg === 'string' ? msg : JSON.stringify(msg);
        },
      });
    } catch (eG) {
      throw new Error(errTextDirect(eG, 'HTTP ?'));
    }
  } catch (e) {
    throw new Error(netErrOf(e, mp ? String(mp[2]) : undefined));
  }
}
