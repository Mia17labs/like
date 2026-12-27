import { aipList, closeApiGateDirect, ensureMediaProviderModelsDirect, httpGuard, isProviderReadyData, keybag, netErrOf, persistKeysNow, persistNow, renderAICostDirect, renderAIDirect, renderConnectViewDirect, renderMediaCatalogDirect, renderWebsDirect, safe, syncOpenCodeGoModelsDirect, testExtKeyDirect, toast, viewNow } from './ai-base';
import type { AipRow, TranslateOpts } from './ai-base';
import { callAIData } from './ai-call';
import { modelTierData } from './ai-mistral';
import { setAiKeySlice } from '../../store/slices/aiKeys';
import { setConnSlice } from '../../store/slices/conn';
import { getTerm, syncTermFromS } from '../../store/slices/term';
import { setRoutingTask } from '../../store/slices/routing';
import { errText as errTextDirect } from '../../lib/utils';
import { langLabel as langLabelDirect } from '../sistema/lang';
import { provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';

async function testExtViaProxy(p: string, base?: unknown): Promise<{ ok: boolean; detail?: string; saved?: boolean; error?: string }> {
  const specs: Record<string, { m: 'GET' | 'POST'; path: string; data?: unknown; query?: Record<string, unknown>; label: string }> = {
anthropic: { m: 'POST', path: '/v1/messages', data: { model: 'claude-haiku-5-5', max_tokens: 10, messages: [{ role: 'user', content: 'hi' }] }, label: 'Anthropic' },
openai: { m: 'GET', path: '/v1/models', label: 'OpenAI' },
deepseek: { m: 'GET', path: '/v1/models', label: 'DeepSeek' },
opencodego: { m: 'GET', path: '/inference/go/v1/models', label: 'OpenCode Go' },
mistral: { m: 'GET', path: '/v1/models', label: 'Mistral' },
xai: { m: 'GET', path: '/v1/models', label: 'xAI' },
meta: { m: 'POST', path: '/v1/chat/completions', data: { model: 'muse-spark-1.3', messages: [{ role: 'user', content: 'hi' }], max_tokens: 5 }, label: 'Meta' },
google: { m: 'POST', path: '/v1beta/models/gemini-4-neon:generateContent', data: { contents: [{ parts: [{ text: 'ping' }] }], generationConfig: { maxOutputTokens: 5 } }, label: 'Google' },
cohere: { m: 'GET', path: '/v1/models', label: 'Cohere' },
perplexity: { m: 'POST', path: '/chat/completions', data: { model: 'sonar', max_tokens: 5, messages: [{ role: 'user', content: 'hi' }] }, label: 'Perplexity' },
together: { m: 'GET', path: '/v1/models', label: 'Together AI' },
  };
  try {
    if (p === 'custom') {
      const { conn } = keybag();
      const b = String(base || (conn && conn.customBaseUrl) || '').trim().replace(/\/+$/, '');
      if (!b) throw new Error('Guarda primero la URL del router en su tarjeta');
      await provJsonDirect({ provider: 'custom', method: 'GET', path: '/models', query: { _base: b } });
toast('Router externo: conexión correcta (Servidor)');
      return { ok: true, detail: 'Router OK (Servidor)' };
    }
    const s = specs[p];
    if (!s) {
toast('Clave guardada para ' + p);
      return { ok: true, detail: 'Guardado (sin test disponible)' };
    }
    await provJsonDirect({ provider: p, method: s.m, path: s.path, query: s.query, data: s.data });
toast(s.label + ': conexión correcta (Servidor)');
    return { ok: true, detail: s.label + ' OK (Servidor)' };
  } catch (e) {
    const msg: string = netErrOf(e, p);
toast('Error al probar ' + p + ': ' + msg, 'err');
    return { ok: false, error: msg };
  }
}
export function setRoutingData(task: string, modelId: string): void {
  try {
setRoutingTask(task, modelId);
  } catch (e) {
safe(e);
  }
persistNow();
  try {
renderAIDirect();
renderAICostDirect();
  } catch (e) {
safe(e);
  }
}

export function saveKeyData(prov: string, k?: unknown): string {
  const key = String(k ?? '').trim();
  try {
setAiKeySlice(prov, key);
  } catch (e) {
safe(e);
  }
  if (prov === 'google') {
    try {
setConnSlice({ gemini: key });
    } catch (e) {
safe(e);
    }
  }
  if (prov === 'qwen') {
    try {
setConnSlice({ qwen: key });
    } catch (e) {
safe(e);
    }
  }
persistKeysNow();
persistNow();
toast(key ? 'Clave ' + prov + ' guardada' : 'Clave ' + prov + ' eliminada');
  const v = viewNow();
  if (v === 'ia') {
    try {
renderAIDirect();
    } catch (e) {
safe(e);
    }
  }
  if (v === 'webs') {
    try {
renderWebsDirect();
    } catch (e) {
safe(e);
    }
  }
  if (v === 'connect') {
    try {
renderConnectViewDirect();
    } catch (e) {
safe(e);
    }
  }
  return key;
}

export function pickTranslateModelData(): string {
  const prefer: string[] = ['puter-auto', 'openrouter:openrouter/free', 'openrouter/free'];
  for (let i = 0; i < prefer.length; i++) {
    const id = prefer[i];
    if (aipList().some(function (p: AipRow) {
      return p && p[0] === id;
    })) {
      try {
        const hit = aipList().find(function (p: AipRow) {
          return p && p[0] === id;
        });
        if (!hit || !isProviderReadyData(String(hit[1]))) continue;
      } catch (e) {
safe(e);
      }
      return id;
    }
  }
  const tierOf = modelTierData;
  const free = aipList().find(function (p: AipRow) {
    try {
      const t = tierOf(p);
      return t === 'free';
    } catch (e) {
safe(e);
      return false;
    }
  });
  if (free) return String(free[0]);
  try {
syncTermFromS();
    const t = getTerm()?.model;
    if (t) return t;
  } catch (e) {
safe(e);
  }
  const first = aipList()[0];
  return String((first && first[0]) || 'puter-auto');
}

export async function aiTranslateTextData(text?: string, targetLang?: string, opts?: TranslateOpts): Promise<string> {
opts = opts || {};
  if (!text || !text.trim()) return text || '';
  const L = targetLang || 'en';
  if (L === 'es' && !opts.force) return text;
  const model = opts.model || pickTranslateModelData();
  let langName = L;
  try {
langName = langLabelDirect(L);
  } catch (e) {
safe(e);
  }
  const system = 'You are a professional marketing translator for local business outreach. Translate the user message into ' + langName + '. Keep the same tone (commercial, polite, concise). Preserve names, numbers, prices, ★, emails and WhatsApp. Do not add explanations. Output ONLY the translation, no quotes.';
  const out: string = await callAIData(model, system, [{ role: 'user', content: String(text) }], { maxTokens: opts.maxTokens || 1200, temperature: 0.2 });
  const t= String(out || '').trim();
  if (!t) throw new Error('Traducción vacía');
  return t;
}

export function saveExtKeyData(prov: string, k?: unknown): string {
  const key = String(k ?? '').trim();
  try {
setAiKeySlice(prov, key);
  } catch (e) {
safe(e);
  }
persistKeysNow();
toast(key ? 'Clave de ' + prov + ' guardada' : 'Clave de ' + prov + ' eliminada');
  try {
closeApiGateDirect(prov);
  } catch (e) {
safe(e);
  }
      if (prov === 'opencodego' && key) {
        try {
          void syncOpenCodeGoModelsDirect(true);
        } catch (e) {
safe(e);
    }
  }
  const v = viewNow();
  if (v === 'connect') {
    try {
renderConnectViewDirect();
    } catch (e) {
safe(e);
    }
  }
  if (v === 'webs') {
    try {
renderWebsDirect();
    } catch (e) {
safe(e);
    }
  }
  if (v === 'ia') {
    try {
renderAIDirect();
    } catch (e) {
safe(e);
    }
  }
  return key;
}

export async function detectExtModelsData(id?: string): Promise<boolean> {
  const pid = id || '';
toast('Detectando modelos de ' + pid + '…');
  try {
    if (pid === 'openai') {
      try {
ensureMediaProviderModelsDirect();
      } catch (e) {
safe(e);
      }
    }
    try {
      await testExtKeyDirect(pid);
    } catch (e) {
safe(e);
    }
    try {
renderConnectViewDirect();
    } catch (e) {
safe(e);
    }
    try {
renderMediaCatalogDirect();
    } catch (e) {
safe(e);
    }
toast('Detect models · ' + pid + ' OK');
    return true;
  } catch (e) {
toast('Detect ' + pid + ': ' + errTextDirect(e), 'err');
    return false;
  }
}

export async function testExtKeyData(prov?: string, k?: unknown, base?: unknown): Promise<{ ok: boolean; detail?: string; saved?: boolean; error?: string }> {
  
  if (sbOnDirect()) return testExtViaProxy(String(prov || ''), base);
  const key = String(k ?? '').trim();
  if (!key) {
toast('Introduce la clave primero', 'warn');
    return { ok: false, error: 'no-key' };
  }
  try {
    if (prov === 'anthropic') {
      const r = await httpGuard('https://api.anthropic.com/v1/messages', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'x-api-key': key,
'anthropic-version': '2023-06-01',
'anthropic-dangerous-direct-browser-access': 'true',
        },
body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 10, messages: [{ role: 'user', content: 'hi' }] }),
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error((e.error && e.error.message) || 'HTTP ' + r.status);
      }
toast('Anthropic: conexión correcta');
      return { ok: true, detail: 'Anthropic OK' };
    } else if (prov === 'openai') {
      await httpGuard('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + key } }, 20000);
toast('OpenAI: conexión correcta');
      return { ok: true, detail: 'OpenAI OK' };
    } else if (prov === 'deepseek') {
      await httpGuard('https://api.deepseek.com/v1/models', { headers: { Authorization: 'Bearer ' + key } }, 20000);
toast('DeepSeek: conexión correcta');
      return { ok: true, detail: 'DeepSeek OK' };
    } else if (prov === 'opencodego') {
      await httpGuard('https://opencode.ai/inference/go/v1/models', { headers: { Authorization: 'Bearer ' + key } }, 20000);
toast('OpenCode Go: conexión correcta');
      return { ok: true, detail: 'OpenCode Go OK' };
    } else if (prov === 'custom') {
      const { conn } = keybag();
      const b = String(base || (conn && conn.customBaseUrl) || '').trim().replace(/\/+$/, '');
      const kk = String((conn && conn.custom) || '').trim() || key;
      if (!b || !kk) throw new Error('Guarda primero URL y key del router en su tarjeta');
      await httpGuard(b + '/models', { headers: { Authorization: 'Bearer ' + kk } }, 20000);
toast('Router externo: conexión correcta');
      return { ok: true, detail: 'Router OK' };
    } else if (prov === 'mistral') {
      await httpGuard('https://api.mistral.ai/v1/models', { headers: { Authorization: 'Bearer ' + key } }, 20000);
toast('Mistral: conexión correcta');
      return { ok: true, detail: 'Mistral OK' };
    } else if (prov === 'xai') {
      const headers: Record<string, string> = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
      const parseErr = async (r: Response) => {
        const e = await r.json().catch(() => ({}));
        const msg = (e.error && (e.error.message || e.error.code)) || e.message || 'HTTP ' + r.status;
        return typeof msg === 'string' ? msg : JSON.stringify(msg);
      };
      const hint403 = ' · La clave xAI llega al servidor pero no tiene permisos (ACL). En console.x.ai edita la key y activa: api-key:endpoint:* y api-key:model:* (o al menos endpoint:chat). Por defecto las keys nacen SIN permisos.';
      try {
        const info = await httpGuard('https://api.x.ai/v1/api-key', { headers: { Authorization: 'Bearer ' + key } });
        if (info.ok) {
          const d = await info.json();
          if (d.api_key_disabled || d.api_key_blocked) throw new Error('La API key está deshabilitada o bloqueada en xAI');
          if (d.team_blocked) throw new Error('El team de xAI está bloqueado');
          const acls = d.acls || [];
          if (!acls.length) throw new Error('HTTP 403: la key no tiene ningún ACL' + hint403);
        }
      } catch (e0) {
        if (/ACL|deshabilitada|bloquead/i.test(errTextDirect(e0))) throw e0;
      }
      const modelsTry: string[] = ['grok-4.7', 'grok-4.6', 'grok-4.5', 'grok-4.3'];
      let lastErr = '';
      let ok = false;
      let detail = '';
      for (const mid of modelsTry) {
        const r = await httpGuard('https://api.x.ai/v1/chat/completions', {
method: 'POST',
headers: headers,
body: JSON.stringify({ model: mid, max_tokens: 8, messages: [{ role: 'user', content: 'ping' }], stream: false }),
        });
        if (r.ok) {
ok = true;
detail = ' · ' + mid;
          break;
        }
lastErr = await parseErr(r);
        if (r.status === 401) throw new Error('API key inválida (401). Copia de nuevo la key desde console.x.ai');
        if (r.status === 403 && /permission|acl|forbidden|denied/i.test(lastErr)) throw new Error('HTTP 403: ' + lastErr + hint403);
      }
      if (!ok) {
        const r2 = await httpGuard('https://api.x.ai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
        if (r2.ok) {
ok = true;
detail = ' · models OK';
        } else throw new Error((lastErr || (await parseErr(r2))) + (String(lastErr).includes('403') ? hint403 : ''));
      }
      try {
setAiKeySlice('xai', key);
      } catch (e) {
safe(e);
      }
persistKeysNow();
toast('xAI: conexión correcta' + detail);
      return { ok: true, detail: 'xAI OK' + detail, saved: true };
    } else if (prov === 'meta') {
      const r = await httpGuard('https://api.meta.ai/v1/chat/completions', {
method: 'POST',
headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
body: JSON.stringify({ model: 'muse-spark-1.3', messages: [{ role: 'user', content: 'hi' }], max_tokens: 5 }),
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error((e.error && e.error.message) || e.message || 'HTTP ' + r.status);
      }
toast('Meta: conexión correcta');
      return { ok: true, detail: 'Meta/Llama OK' };
    } else if (prov === 'google') {

      const models: string[] = ['gemini-4-neon', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
      let okMsg = '', last = '';
      for (let i = 0; i < models.length; i++) {
        const r = await httpGuard('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(models[i]) + ':generateContent', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
body: JSON.stringify({ contents: [{ parts: [{ text: 'ping' }] }], generationConfig: { maxOutputTokens: 5 } }),
        });
        const e = await r.json().catch(() => ({}));
        if (r.ok) {
okMsg = 'Gemini OK · ' + models[i];
          break;
        }
last = (e.error && (e.error.message || e.error.status)) || 'HTTP ' + r.status;
        if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED/i.test(String(last))) break;
      }
      if (!okMsg) throw new Error(last || 'Clave no válida para Gemini. Usa aistudio.google.com/apikey');
toast('Google: ' + okMsg);
      try {
setAiKeySlice('google', key);
      } catch (e) {
safe(e);
      }
      try {
setConnSlice({ gemini: key });
      } catch (e) {
safe(e);
      }
persistKeysNow();
persistNow();
      return { ok: true, detail: okMsg, saved: true };
    } else if (prov === 'cohere') {
      const r = await httpGuard('https://api.cohere.com/v1/models', {
headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.message || 'HTTP ' + r.status);
      }
toast('Cohere: conexión correcta');
      return { ok: true, detail: 'Cohere OK' };
    } else if (prov === 'perplexity') {
      const r = await httpGuard('https://api.perplexity.ai/chat/completions', {
method: 'POST',
headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
body: JSON.stringify({ model: 'sonar', max_tokens: 5, messages: [{ role: 'user', content: 'hi' }] }),
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error((e.error && e.error.message) || 'HTTP ' + r.status);
      }
toast('Perplexity: conexión correcta');
      return { ok: true, detail: 'Perplexity OK' };
    } else if (prov === 'together') {
      await httpGuard('https://api.together.xyz/v1/models', { headers: { Authorization: 'Bearer ' + key } }, 20000);
toast('Together AI: conexión correcta');
      return { ok: true, detail: 'Together AI OK' };
    }
toast('Clave guardada para ' + prov);
    return { ok: true, detail: 'Guardado (sin test disponible)' };
  } catch (e) {
    const msg: string = netErrOf(e, prov);
toast('Error al probar ' + prov + ': ' + msg, 'err');
    return { ok: false, error: msg };
  }
}
