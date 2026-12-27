import { AIP, aipList, httpGuard, isProviderReadyData, persistKeysNow, persistNow, renderAIDirect, renderTermDirect, safe, toast, viewNow } from './ai-base';
import type { AipRow, MistralRaw } from './ai-base';
import { geminiQuotaOfData } from './ai-google';
import { geminiFreeRank } from './gemini';
import { mistralIsChatty, mistralDedupeList, mistralPriorityScore } from './mistral';
import { setAiKeySlice } from '../../store/slices/aiKeys';
import { getConn, syncConnFromS, setConnSlice } from '../../store/slices/conn';
import type { QuotaMap } from '../../store/slices/sysstate';
import { getMistralQuota, syncMistralQuotaFromS, setMistralQuotaSlice } from '../../store/slices/sysstate';
import { errText as errTextDirect } from '../../lib/utils';
import { provJson as provJsonDirect, sbOn as sbOnDirect, listModelsServer as listModelsServerDirect } from '../../lib/prov-fetch';
export function mistralApiBaseData(): string {
  try {
syncConnFromS();
    const c = getConn() || {};
    return c.mistralEu ? 'https://api.eu.mistral.ai/v1' : 'https://api.mistral.ai/v1';
  } catch (e) {
safe(e, 'ai-mistral');
    return 'https://api.mistral.ai/v1';
  }
}

export function mistralQuotaOfData(id?: string): string | null {
  let q: QuotaMap = {};
  try {
syncMistralQuotaFromS();
q = getMistralQuota() || {};
  } catch (e) {
safe(e, 'ai-mistral');
  }
  if (!q || !id) return null;
  const k= String(id).toLowerCase();
  if (q[k]) return q[k];
  const base = k.replace(/-latest$/, '');
  if (q[base]) return q[base];
  return null;
}

export function toggleMistralEuData(on?: boolean): boolean {
  try {
setConnSlice({ mistralEu: !!on });
  } catch (e) {
safe(e, 'ai-mistral');
  }
persistNow();
toast(on ? 'Mistral: endpoint EU (api.eu.mistral.ai)' : 'Mistral: endpoint global');
  return !!on;
}

export async function mistralProbeModelData(key?: string, modelId?: string, base?: string): Promise<string> {
  
  if (sbOnDirect()) {
    try {
      const b = String(base || '');
      const q: Record<string, unknown> = {};
      if (b.indexOf('api.eu.mistral.ai') >= 0) q._host = 'api.eu.mistral.ai';
      await provJsonDirect({ provider: 'mistral', method: 'POST', path: '/v1/chat/completions', query: q, data: { model: modelId, messages: [{ role: 'user', content: 'ok' }], max_tokens: 1, temperature: 0 } });
      return 'ok';
    } catch (e) {
      const msg = String((e instanceof Error ? e.message : e) || '').toLowerCase();
      if (/rate|quota|limit|capacity|tier|403|429/.test(msg)) return 'quota';
      return 'fail';
    }
  }
  const b = base || mistralApiBaseData();
  try {
    const r = await httpGuard(b + '/chat/completions', {
method: 'POST',
headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
body: JSON.stringify({ model: modelId, messages: [{ role: 'user', content: 'ok' }], max_tokens: 1, temperature: 0 }),
    });
    const d = await r.json().catch(function () {
      return {};
    });
    if (r.ok) return 'ok';
    const msg= String(d.message || (d.error && (d.error.message || d.error)) || 'HTTP ' + r.status).toLowerCase();
    if (/rate|quota|limit|capacity|tier|403|429/.test(msg)) return 'quota';
    if (r.status === 401 || r.status === 403) return 'fail';
    return 'fail';
  } catch {
    return 'fail';
  }
}

let detectMistralBusy = false;
export async function detectMistralModelsData(key?: string): Promise<{ okN: number; quotaN: number; curatedN: number; rawN: number; eu: boolean; items: string[]; error?: string }> {
  
  if (sbOnDirect()) return detectMistralViaProxy();
  const k = String(key || '').trim();
  if (!k) {
toast('Guarda la API Key de Mistral primero', 'warn');
    return { okN: 0, quotaN: 0, curatedN: 0, rawN: 0, eu: false, items: [], error: 'no-key' };
  }
  if (detectMistralBusy) {
toast('Detección Mistral en curso…', 'warn');
    return { okN: 0, quotaN: 0, curatedN: 0, rawN: 0, eu: false, items: [], error: 'busy' };
  }
detectMistralBusy = true;
  try {
    try {
setConnSlice({ mistral: k });
    } catch (e) {
safe(e, 'ai-mistral');
    }
    try {
setAiKeySlice('mistral', k);
    } catch (e) {
safe(e, 'ai-mistral');
    }
persistKeysNow();
persistNow();
    const base = mistralApiBaseData();
    const r = await httpGuard(base + '/models', { headers: { Authorization: 'Bearer ' + k } });
    const d = await r.json().catch(function () {
      return {};
    });
    if (!r.ok) throw new Error(d.message || (d.error && d.error.message) || 'HTTP ' + r.status);
    const raw: string[] = (d.data || d.models || []).map(function (m: MistralRaw) {
      return String(m.id || m.name || '');
    }).filter(Boolean);
    const chatty = raw.filter(mistralIsChatty);
    const deduped = mistralDedupeList(chatty).sort(function (a: string, b: string) {
      return mistralPriorityScore(a) - mistralPriorityScore(b) || a.localeCompare(b);
    });
    const curated = deduped.slice(0, 12);
    let probeIds = curated.filter(function (id: string) {
      return mistralPriorityScore(id) <= 2;
    }).slice(0, 6);
    if (!probeIds.length) probeIds = curated.slice(0, 4);
    try {
syncMistralQuotaFromS();
    } catch (e) {
safe(e, 'ai-mistral');
    }
    for (let i = 0; i < probeIds.length; i++) {
      const mid = probeIds[i];
      const q: string = await mistralProbeModelData(k, mid, base);
      let mq: QuotaMap = {};
      try {
mq = { ...(getMistralQuota() || {}) };
      } catch (e) {
safe(e, 'ai-mistral');
      }
mq[String(mid).toLowerCase()] = q;
mq[String(mid).toLowerCase().replace(/-latest$/, '')] = q;
      try {
setMistralQuotaSlice(mq);
      } catch (e) {
safe(e, 'ai-mistral');
      }
    }
persistNow();
    const keep: AipRow[] = aipList().filter(function (p: AipRow) {
      return p && p[1] !== 'mistral';
    });
    try {
AIP.length = 0;
keep.forEach(function (p: AipRow) {
AIP.push(p);
      });
    } catch (e) {
safe(e, 'ai-mistral');
    }
    let okN = 0, quotaN = 0;
curated.forEach(function (id: string) {
      const q: string | null = mistralQuotaOfData(id);
      let label = id;
      if (/codestral/i.test(id)) label += ' · código';
      else if (/pixtral/i.test(id)) label += ' · visión';
      else label += ' · chat';
      let tag = 'detected';
      if (q === 'ok') {
tag = 'free';
label += ' · CUOTA OK';
okN++;
      } else if (q === 'quota' || q === 'fail') {
tag = 'quota';
label += ' · SIN CUOTA';
quotaN++;
      } else label += ' · sin sonda';
      try {
AIP.push([id, 'mistral', 'Mistral', label, 0, 0, 'Experiment', tag]);
      } catch (e) {
safe(e, 'ai-mistral');
      }
    });
    const v = viewNow();
    if (v === 'ia') {
      try {
renderAIDirect();
      } catch (e) {
safe(e, 'ai-mistral');
      }
    }
    if (v === 'term') {
      try {
renderTermDirect();
      } catch (e) {
safe(e, 'ai-mistral');
      }
    }
toast('Mistral: ' + okN + ' con cuota · ' + quotaN + ' bloqueados');
    let eu = false;
    try {
eu = !!(getConn() || {}).mistralEu;
    } catch (e) {
safe(e, 'ai-mistral');
    }
detectMistralBusy = false;
    return {
okN, quotaN, curatedN: curated.length, rawN: raw.length, eu,
items: curated.map(function (id: string) {
        const q = mistralQuotaOfData(id) || '?';
        return String(id) + ' [' + String(q) + ']';
      }),
    };
  } catch (err) {
toast('Mistral: ' + errTextDirect(err), 'err');
detectMistralBusy = false;
    return { okN: 0, quotaN: 0, curatedN: 0, rawN: 0, eu: false, items: [], error: errTextDirect(err) };
  }
}

export async function detectMistralViaProxy(): Promise<{ okN: number; quotaN: number; curatedN: number; rawN: number; eu: boolean; items: string[]; error?: string }> {
  if (detectMistralBusy) {
toast('Detección Mistral en curso…', 'warn');
    return { okN: 0, quotaN: 0, curatedN: 0, rawN: 0, eu: false, items: [], error: 'busy' };
  }
detectMistralBusy = true;
  try {
    let eu = false;
    try {
eu = !!((function () { try { syncConnFromS(); return getConn() || {}; } catch (e) { safe(e, 'ai-mistral'); return {}; } })() as { mistralEu?: unknown }).mistralEu;
    } catch (e) {
safe(e, 'ai-mistral');
    }
    const q0: Record<string, unknown> = {};
    if (eu) q0._host = 'api.eu.mistral.ai';
    const list = await listModelsServerDirect('mistral', '/v1/models', q0);
    const raw: string[] = (list as MistralRaw[]).map(function (m: MistralRaw) {
      return String(m.id || m.name || '');
    }).filter(Boolean);
    const chatty = raw.filter(mistralIsChatty);
    const deduped = mistralDedupeList(chatty).sort(function (a: string, b: string) {
      return mistralPriorityScore(a) - mistralPriorityScore(b) || a.localeCompare(b);
    });
    const curated = deduped.slice(0, 12);
    let probeIds = curated.filter(function (id: string) {
      return mistralPriorityScore(id) <= 2;
    }).slice(0, 6);
    if (!probeIds.length) probeIds = curated.slice(0, 4);
    try {
syncMistralQuotaFromS();
    } catch (e) {
safe(e, 'ai-mistral');
    }
    for (let i = 0; i < probeIds.length; i++) {
      const mid = probeIds[i];
      const q: string = await mistralProbeModelData('', mid, eu ? 'https://api.eu.mistral.ai/v1' : 'https://api.mistral.ai/v1');
      let mq: QuotaMap = {};
      try {
mq = { ...(getMistralQuota() || {}) };
      } catch (e) {
safe(e, 'ai-mistral');
      }
mq[String(mid).toLowerCase()] = q;
mq[String(mid).toLowerCase().replace(/-latest$/, '')] = q;
      try {
setMistralQuotaSlice(mq);
      } catch (e) {
safe(e, 'ai-mistral');
      }
    }
persistNow();
    const keep: AipRow[] = aipList().filter(function (p: AipRow) {
      return p && p[1] !== 'mistral';
    });
    try {
AIP.length = 0;
keep.forEach(function (p: AipRow) {
AIP.push(p);
      });
    } catch (e) {
safe(e, 'ai-mistral');
    }
    let okN = 0, quotaN = 0;
curated.forEach(function (id: string) {
      const q: string | null = mistralQuotaOfData(id);
      let label = id;
      if (/codestral/i.test(id)) label += ' · código';
      else if (/pixtral/i.test(id)) label += ' · visión';
      else label += ' · chat';
      let tag = 'detected';
      if (q === 'ok') {
tag = 'free';
label += ' · CUOTA OK';
okN++;
      } else if (q === 'quota' || q === 'fail') {
tag = 'quota';
label += ' · SIN CUOTA';
quotaN++;
      } else label += ' · sin sonda';
      try {
AIP.push([id, 'mistral', 'Mistral', label, 0, 0, 'Experiment', tag]);
      } catch (e) {
safe(e, 'ai-mistral');
      }
    });
    const v = viewNow();
    if (v === 'ia') {
      try {
renderAIDirect();
      } catch (e) {
safe(e, 'ai-mistral');
      }
    }
    if (v === 'term') {
      try {
renderTermDirect();
      } catch (e) {
safe(e, 'ai-mistral');
      }
    }
toast('Mistral: ' + okN + ' con cuota · ' + quotaN + ' bloqueados (Servidor)');
detectMistralBusy = false;
    return {
okN, quotaN, curatedN: curated.length, rawN: raw.length, eu,
items: curated.map(function (id: string) {
        const q = mistralQuotaOfData(id) || '?';
        return String(id) + ' [' + String(q) + ']';
      }),
    };
  } catch (err) {
    const code = errTextDirect(err);
    if (code === 'sin-clave') toast('Mistral: fija la clave en Servidor (equipo)', 'warn');
    else toast('Mistral: ' + code, 'err');
detectMistralBusy = false;
    return { okN: 0, quotaN: 0, curatedN: 0, rawN: 0, eu: false, items: [], error: code };
  }
}

export function modelTierData(p?: AipRow | string | null): string {
  if (!p) return 'paid';
  const tag = p[7];
  if (tag === 'free' || tag === 'limited' || tag === 'userpays' || tag === 'paid') return tag;
  const id= String(p[0] || '').toLowerCase();
  const lab= String(p[3] || '');
  if (p[1] === 'puter') {
    if (/:free\b/i.test(id) || /GRATIS|free/i.test(lab)) return 'free';
    if (/\blimit/i.test(lab)) return 'limited';
    return 'userpays';
  }
  if (p[1] === 'openrouter') {
    if (/:free\b/i.test(id) || /GRATIS|\bFREE\b/i.test(lab) || /\bfree\b/i.test(lab)) return 'free';
    if ((Number(p[4]) || 0) === 0 && (Number(p[5]) || 0) === 0) return 'free';
  }
  if (p[1] === 'orcarouter') {
    if (/:free\b|-free$/i.test(id) || /GRATIS|\bFREE\b/i.test(lab)) return 'free';
    if ((Number(p[4]) || 0) === 0 && (Number(p[5]) || 0) === 0) return 'free';
  }
  if (p[1] === 'mistral') {
    let mq: string | null = null;
    try {
mq = mistralQuotaOfData(id);
    } catch (e) {
safe(e);
    }
    if (mq === 'ok') return 'free';
    if (mq === 'quota' || mq === 'fail') return 'quota';
    if (tag === 'free') return isProviderReadyData('mistral') ? 'free' : 'limited';
    if (tag === 'detected') return 'limited';
    if (tag === 'limited' || tag === 'quota') return tag;
    if (isProviderReadyData('mistral') && /small|ministral|nemo|codestral/i.test(id) && !/embed|moderat/i.test(id)) return 'free';
    return 'limited';
  }
  if (p[1] === 'google') {
    let q: string | null = null;
    try {
q = geminiQuotaOfData(id);
    } catch (e) {
safe(e);
    }
    if (q === 'ok') return 'free';
    if (q === 'quota') return 'quota';
    if (tag === 'free' || tag === 'quota' || tag === 'limited') return tag;
    if (/imagen|veo|ultra|pro-image|lyria/i.test(id) && !/flash/i.test(id)) return 'limited';
    if (/flash|lite|banana|gemma|flash-image|nano/i.test(id)) return 'free';
    if (geminiFreeRank(id) < 100) return 'free';
    return 'limited';
  }
  if ((p[4] || 0) === 0 && (p[5] || 0) === 0) return 'free';
  return 'paid';
}

export function modelSupportsEffortData(modelId?: string): boolean {
  const mp: AipRow | null = aipList().find(function (p: AipRow) {
    return p && p[0] === modelId;
  }) || null;
  if (!mp) return false;
  const id= String(mp[0] || '').toLowerCase();
  const label= String(mp[3] || '').toLowerCase();
  const prov= String(mp[1] || '').toLowerCase();
  const blob = id + ' ' + label;
  if (/image|imagen|veo|lyria|tts|whisper|embed|dall-e|flux|midjourney|stable-diffusion|nano-banana|computer-use|gpt-image|video|speech|audio-preview|diffusion/i.test(blob)) return false;
  if (/(^|[^a-z])(o1|o3|o4)(-|$)|o1-pro|o3-pro|o4-mini|gpt-5-pro/i.test(id)) return false;
  if (/^(google|openai|anthropic|openrouter|qwen|deepseek|mistral|xai|meta|cohere|perplexity|together|bedrock|puter|azure|azure-openai)$/.test(prov)) return true;
  return false;
}
