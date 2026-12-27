import { AIP, aipList, httpGuard, persistNow, renderGuard, safe, syncApiGateUIDirect, toast, viewNow } from './models-base';
import { listOrModelsServer } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { normalizeOrRawModels, replaceProviderAip } from './models-openrouter-norm';
import { persistKeys as persistKeysDirect } from '../../lib/persist';
import { ensurePuterSdkData, getPuter } from '../../lib/puter-sdk';
import { errText as errTextH } from '../../lib/utils';
import { setAiKeySlice, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { setConnSlice, syncConnFromS } from '../../store/slices/conn';
import { getPuterModels, getPuterModelsAt, setAwsModelsSlice, setPuterModelsAtSlice, setPuterModelsSlice, syncPuterModelsAtFromS, syncPuterModelsFromS } from '../../store/slices/misc';
import { getGeminiQuota, syncGeminiQuotaFromS } from '../../store/slices/sysstate';
import type { QuotaMap } from '../../store/slices/sysstate';
import { getTerm, setTermSlice, syncTermFromS } from '../../store/slices/term';
import type { AipRow } from '../../store/types';
import { PUTER_PRIORITY } from '../comercial/roi';
import { puterReadyData as puterReadyDirect } from './ai-run';
import { resolveOpenRouterKeyData, warnNoOpenRouterKey } from './models-openrouter-key';
import { geminiDisplayName as geminiDisplayNameDirect, geminiFreeRank as geminiFreeRankDirect, geminiIsFreeTierId as geminiIsFreeTierIdDirect, geminiIsTextChatModel as geminiIsTextChatModelDirect } from './gemini';
import type { GeminiModelRef } from './gemini';
import { classifyPuterModel, isChatCapableModel, modelCostNums, puterCompanyLabel, tierRank } from './models';

export interface PuterModelEntry { id?: string; name?: string; aliases?: string[]; provider?: string; }
export function rebuildAipFromListData(list?: PuterModelEntry[]): number {
  const kept = aipList().filter((p?) => p && p[1] !== 'puter');
  const seen: Record<string | number, number> = {};
  const dynamic: AipRow[] = [];
  function pushRow(row?: AipRow) {
    if (!row || !row[0] || seen[row[0]]) return;
seen[row[0]] = 1;
dynamic.push(row);
  }
pushRow(['puter-auto', 'puter', 'Puter · Recomendados', 'Puter · Auto (elige el mejor)', 0, 0, '—', 'free']);
  const prio: string[] = PUTER_PRIORITY;
prio.forEach(function (pid: string) {
    if (pid === 'puter-auto') return;
    const m = (list || []).find(function (x: PuterModelEntry) {
      return x && (x.id === pid || ((x.aliases || []).indexOf(pid) >= 0));
    });
    if (m) {
      const id = m.id || pid;
      let cin = 0, cout = 0;
      try {
        const c = modelCostNums(m);
cin = c.cin;
cout = c.cout;
      } catch (e) {
safe(e);
      }
      let tier = 'userpays';
      try {
tier = classifyPuterModel(m, id);
      } catch (e) {
safe(e);
      }
      const tag = tier === 'free' ? ' · GRATIS' : tier === 'limited' ? ' · LIMITADO' : '';
      let comp = 'Puter';
      try {
comp = puterCompanyLabel(m, tier);
      } catch (e) {
safe(e);
      }
pushRow([id, 'puter', comp, 'Puter · ' + (m.name || id) + tag, cin, cout, '—', tier]);
    } else if (/:free\b/i.test(pid) || pid.indexOf('openrouter:') === 0 || pid.indexOf('infron:') === 0) {
      let comp = 'Puter';
      try {
comp = puterCompanyLabel({ provider: pid.split(':')[0] }, 'free');
      } catch (e) {
safe(e);
      }
pushRow([pid, 'puter', comp, 'Puter · ' + pid.replace(/^[^:]+:/, '').replace(/:free$/i, '') + ' · GRATIS', 0, 0, '—', 'free']);
    }
  });
  const extras: Array<{ m: PuterModelEntry; id: string; cin: number; cout: number; rawIn: number; rawOut: number; tier: string }> = [];
  (list || []).forEach(function (m: PuterModelEntry) {
    try {
      if (!isChatCapableModel(m)) return;
    } catch (e) {
safe(e);
      return;
    }
    const id = (m && (m.id || m.name)) || '';
    if (!id || seen[id]) return;
    if (/:batch\b/i.test(id)) return;
    let cin = 0, cout = 0, rawIn = 0, rawOut = 0;
    try {
      const c = modelCostNums(m);
cin = c.cin;
cout = c.cout;
rawIn = c.rawIn;
rawOut = c.rawOut;
    } catch (e) {
safe(e);
    }
    let tier = 'userpays';
    try {
tier = classifyPuterModel(m, id);
    } catch (e) {
safe(e);
    }
extras.push({ m, id, cin, cout, rawIn, rawOut, tier });
  });
extras.sort(function (a: { tier: string; rawIn: number; rawOut: number }, b: { tier: string; rawIn: number; rawOut: number }) {
    const tr = tierRank(a.tier) - tierRank(b.tier);
    if (tr) return tr;
    return a.rawIn + a.rawOut - (b.rawIn + b.rawOut);
  });
extras.slice(0, 400).forEach(function (x: { m: PuterModelEntry; id: string; cin: number; cout: number; rawIn: number; rawOut: number; tier: string }) {
    const tag = x.tier === 'free' ? ' · GRATIS' : x.tier === 'limited' ? ' · LIMITADO' : '';
    let comp = 'Puter';
    try {
comp = puterCompanyLabel(x.m, x.tier);
    } catch (e) {
safe(e);
    }
pushRow([x.id, 'puter', comp, 'Puter · ' + (x.m.name || x.id) + tag, x.cin, x.cout, '—', x.tier]);
  });
  try {

AIP.length = 0;
dynamic.concat(kept).forEach(function (row: AipRow) {
AIP.push(row);
    });
  } catch (e) {
safe(e, 'models-sync');
  }
  const v = viewNow();
  if (v === 'ia') renderGuard('renderAI');
  if (v === 'webs') renderGuard('renderWebChatModelSel');
  if (v === 'term') renderGuard('renderTermModelSel');
  if (v === 'analisis') renderGuard('renderAnalisis');
  return dynamic.length;
}

export async function syncPuterModelsData(silent?: boolean): Promise<number> {
  const TTL_MS = 10 * 60 * 1000;
  try {
syncPuterModelsFromS();
syncPuterModelsAtFromS();
  } catch (e) {
safe(e, 'models-sync');
  }
  let cached: PuterModelEntry[] = [];
  let at = 0;
  try {
cached = (getPuterModels() || []) as PuterModelEntry[];
  } catch (e) {
safe(e, 'models-sync');
  }
  try {
at = getPuterModelsAt() || 0;
  } catch (e) {
safe(e, 'models-sync');
  }
  if (silent && Array.isArray(cached) && cached.length && at && Date.now() - at < TTL_MS) {
    try {
      return rebuildAipFromListData(cached);
    } catch {
      return 0;
    }
  }
  let ready = false;
  try {
ready = !!puterReadyDirect();
  } catch (e) {
safe(e, 'models-sync');
  }
  if (!ready && !silent) {

    try {
toast('Cargando Puter.js…', 'info');
ready = await ensurePuterSdkData();
    } catch (e) {
safe(e, 'models-sync');
    }
  }
  if (!ready) {
    if (!silent) toast('Puter no disponible — abre por http://localhost', 'warn');
    return 0;
  }
  try {

    const p = getPuter();
    if (!p || !p.ai || typeof p.ai.listModels !== 'function') throw new Error('Puter no disponible');
    const list = await (p.ai.listModels() as Promise<unknown>);
    if (!Array.isArray(list) || !list.length) {
      if (!silent) toast('Puter no devolvió modelos', 'warn');
      return 0;
    }
    try {
setPuterModelsSlice(list);
    } catch (e) {
safe(e, 'models-sync');
    }
    try {
setPuterModelsAtSlice(Date.now());
    } catch (e) {
safe(e, 'models-sync');
    }
    const n = rebuildAipFromListData(list);
    if (!silent) toast('Puter: ' + n + ' modelos sincronizados');
    return n;
  } catch (e) {
    if (!silent) toast('Sync Puter: ' + errTextH(e), 'err');
    return 0;
  }
}

import { orCreditMsg } from './models-remote-sync';
export { modelsListVia, sbProxyWarn, orCreditMsg, testOrcaRouterData, syncOrcaRouterModelsData, syncOpenCodeGoModelsData, syncCustomModelsData } from './models-remote-sync';

export async function testOpenRouterData(key?: string): Promise<{ ok: boolean; n?: number; error?: string }> {
  
  if (supabaseReady()) {
    try {
      const srv = await listOrModelsServer();
      const norm = normalizeOrRawModels(srv.models);
replaceProviderAip('openrouter', norm.rows);
toast('OpenRouter OK · ' + norm.rows.length + ' modelos (Servidor)');
      try {
syncApiGateUIDirect('openrouter');
      } catch (eG) {
safe(eG, 'models-sync');
      }
      return { ok: true, n: norm.rows.length };
    } catch (e) {
      const code = String((e instanceof Error ? e.message : e) || '');
      if (code === 'sin-clave') {
toast('OpenRouter: fija la clave en Servidor (equipo)', 'warn');
        return { ok: false, error: 'no-key' };
      }
      if (code === 'edge-vieja') {
toast('OpenRouter: actualiza la función Edge (or-models)', 'warn');
        return { ok: false, error: 'edge-vieja' };
      }
toast('OpenRouter: ' + errTextH(e), 'err');
      return { ok: false, error: String(errTextH(e)) };
    }
  }
  const k = await resolveOpenRouterKeyData(key);
  if (!k) {
toast('Introduce la API Key de OpenRouter (sk-or-v1-…) o fíjala en Servidor', 'warn');
    return { ok: false, error: 'no-key' };
  }
  try {
    const r = await httpGuard('https://openrouter.ai/api/v1/models', {
headers: { Authorization: 'Bearer ' + k, Accept: 'application/json' },
    }, 30000);
    if (!r.ok) {
      const body = await r.json().catch(function () {
        return {};
      });
      throw new Error((body.error && body.error.message) || body.message || 'HTTP ' + r.status);
    }
    const d = await r.json();
    const n = (d.data || d.models || []).length;
toast('OpenRouter OK · ' + n + ' modelos');
    try {
syncConnFromS();
syncAiKeysFromS();
setConnSlice({ openrouter: k });
setAiKeySlice('openrouter', k);
    } catch (e) {
safe(e, 'models-sync');
    }
    try {
persistKeysDirect();
persistNow();
    } catch (eP) {
safe(eP, 'models-sync');
    }
    try {
      await syncOpenRouterModelsData(k, true);
    } catch (eS) {
safe(eS, 'models-sync');
    }
    try {
syncApiGateUIDirect('openrouter');
    } catch (eG) {
safe(eG, 'models-sync');
    }
    return { ok: true, n };
  } catch (e) {
toast('OpenRouter: ' + errTextH(e), 'err');
    return { ok: false, error: String(errTextH(e)) };
  }
}

export async function syncOpenRouterModelsData(key?: string, silent?: boolean): Promise<{ rows: number; freeN: number; creditMsg: string; error?: string }> {
  
  if (supabaseReady()) {
    try {
      const srv = await listOrModelsServer();
      const norm = normalizeOrRawModels(srv.models);
replaceProviderAip('openrouter', norm.rows);
      const creditMsg = orCreditMsg(srv.credit);
      if (!silent) toast('OpenRouter: ' + norm.rows.length + ' modelos · ' + norm.freeN + ' free' + creditMsg + ' (Servidor)');
      const v = viewNow();
      if (v === 'ia') renderGuard('renderAI');
      if (v === 'term') renderGuard('renderTermModelSel');
      return { rows: norm.rows.length, freeN: norm.freeN, creditMsg };
    } catch (e) {
      const code = String((e instanceof Error ? e.message : e) || '');
      if (code === 'sin-clave') {
        warnNoOpenRouterKey(silent);
        return { rows: 0, freeN: 0, creditMsg: '' };
      }
      if (!silent) {
        if (code === 'edge-vieja') toast('OpenRouter: actualiza la función Edge (or-models)', 'warn');
        else toast('OpenRouter models: ' + errTextH(e), 'err');
      }
      return { rows: 0, freeN: 0, creditMsg: '', error: code === 'edge-vieja' ? code : String(errTextH(e)) };
    }
  }
  const k = await resolveOpenRouterKeyData(key);
  if (!k) {
    warnNoOpenRouterKey(silent);
    return { rows: 0, freeN: 0, creditMsg: '' };
  }
  try {
    const r = await httpGuard('https://openrouter.ai/api/v1/models', {
headers: { Authorization: 'Bearer ' + k },
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    const norm = normalizeOrRawModels(d.data || d.models || []);
    const rows = norm.rows;
    const freeN = norm.freeN;
replaceProviderAip('openrouter', rows);
    let creditMsg = '';
    try {
      const kr = await httpGuard('https://openrouter.ai/api/v1/key', {
headers: { Authorization: 'Bearer ' + k },
      });
      if (kr.ok) {
        const kd = await kr.json();
        const data = kd.data || kd;
        if (data.limit != null || data.usage != null || data.limit_remaining != null) {
creditMsg = ' · créditos/uso: ' + (data.limit_remaining != null
? data.limit_remaining
: (function () {
              const l = Number(data.limit), u = Number(data.usage);
              return isFinite(l) && isFinite(u) ? (l - u).toFixed(4) + ' €' : JSON.stringify(data).slice(0, 80);
            })());
        }
      }
    } catch (ce) {
safe(ce, 'models-sync');
    }
    if (!silent) toast('OpenRouter: ' + rows.length + ' modelos · ' + freeN + ' free' + creditMsg);
    const v = viewNow();
    if (v === 'ia') renderGuard('renderAI');
    if (v === 'term') renderGuard('renderTermModelSel');
    return { rows: rows.length, freeN, creditMsg };
  } catch (e) {
    if (!silent) toast('OpenRouter models: ' + errTextH(e), 'err');
    return { rows: 0, freeN: 0, creditMsg: '', error: String(errTextH(e)) };
  }
}

export interface BedrockApiSummary { modelId: string; modelName?: string; providerName?: string }
export function registerBedrockModelsData(sums?: BedrockApiSummary[], msg?: string, ok?: boolean): number {
  const rows = (sums || []).map((m: BedrockApiSummary) => ({
id: m.modelId, providerKey: 'bedrock', company: 'AWS Bedrock',
label: (m.modelName || m.modelId) + (m.providerName ? ' · ' + m.providerName : ''),
inputPerM: 0, outputPerM: 0, keyHint: 'Credenciales AWS', tier: 'paid',
  }));
replaceProviderAip('bedrock', rows);
  try {
setAwsModelsSlice((sums || []).map((m: BedrockApiSummary) => ({ modelId: m.modelId, name: m.modelName || m.modelId })));
  } catch (e) {
safe(e, 'models-sync');
  }
persistNow();
toast(msg || '', ok ? 'ok' : 'warn');
  return rows.length;
}

export function registerGeminiModelsData(list?: GeminiModelRef[], _msg?: string, quotaMap?: QuotaMap): { added: number; okN: number; quotaN: number; txtN: number; imgN: number } {
  let qm = quotaMap || {};
  try {
    if (!quotaMap) {
syncGeminiQuotaFromS();
qm = getGeminiQuota() || {};
    }
  } catch {
    /* noop */
  }
  const incomingIds: Record<string, number> = {};
  (list || []).forEach(function (m: GeminiModelRef) {
    const id= String(m.name || '').replace(/^models\//, '');
    if (id) incomingIds[id] = 1;
  });
  const baseStatic = aipList().filter(function (p: AipRow) {
    if (p[1] !== 'google') return true;
    if (p[7] === 'detected' || p[7] === 'free' || p[7] === 'limited' || p[7] === 'quota') {
      if (incomingIds[p[0]]) return false;
    }
    if (incomingIds[p[0]]) return false;
    return true;
  });
  try {

AIP.length = 0;
baseStatic.forEach(function (p: AipRow) {
AIP.push(p);
    });
  } catch (e) {
safe(e, 'models-sync');
  }
  let added = 0, okN = 0, quotaN = 0, imgN = 0, txtN = 0;
  const seen: Record<string | number, number> = {};
aipList().forEach(function (p: AipRow) {
    if (p && p[1] === 'google') seen[p[0]] = 1;
  });
  const cleaned = (list || []).slice().sort(function (a: GeminiModelRef, b: GeminiModelRef) {
    try {
      const ida= String(a.name || '').replace(/^models\//, '');
      const idb= String(b.name || '').replace(/^models\//, '');
      const qa = qm[ida] === 'ok' ? 0 : qm[ida] === 'quota' ? 2 : 1;
      const qb = qm[idb] === 'ok' ? 0 : qm[idb] === 'quota' ? 2 : 1;
      if (qa !== qb) return qa - qb;
      const ta = geminiIsTextChatModelDirect(a) ? 0 : 1, tb = geminiIsTextChatModelDirect(b) ? 0 : 1;
      if (ta !== tb) return ta - tb;
      const ra = geminiFreeRankDirect(ida), rb = geminiFreeRankDirect(idb);
      if (ra !== rb) return ra - rb;
      const na = geminiDisplayNameDirect(a), nb = geminiDisplayNameDirect(b);
      return String(na).localeCompare(String(nb));
    } catch {
      return 0;
    }
  });
cleaned.forEach(function (m: GeminiModelRef) {
    const id= String(m.name || '').replace(/^models\//, '');
    if (!id || seen[id]) return;
    let isText = false;
    try {
isText = !!geminiIsTextChatModelDirect(m);
    } catch (e) {
safe(e, 'models-sync');
    }
    const isImg = /image|imagen|banana|flash-image|pro-image/i.test(id);
    const isVid = /veo|video/i.test(id);
    let label = id;
    try {
label = geminiDisplayNameDirect(m);
    } catch (e) {
safe(e, 'models-sync');
    }
    const kind = isText ? ' · texto' : isImg ? ' · imagen' : isVid ? ' · vídeo' : /tts|lyria|audio/i.test(id) ? ' · audio' : /embed/i.test(id) ? ' · embed' : ' · multi';
    let freeish = false;
    try {
freeish = !!geminiIsFreeTierIdDirect(id);
    } catch (e) {
safe(e, 'models-sync');
    }
    const q = qm[id];
    let tier = 'limited';
    let freeMark = '';
    if (q === 'ok') {
tier = 'free';
freeMark = ' · CUOTA OK';
okN++;
    } else if (q === 'quota') {
tier = 'quota';
freeMark = ' · SIN CUOTA';
quotaN++;
    } else if (freeish) {
tier = 'limited';
freeMark = ' · free?';
    } else {
tier = 'limited';
    }
    try {

AIP.push([id, 'google', 'Google AI Studio', label + kind + freeMark, 0, 0, 'AI Studio', tier]);
    } catch (e) {
safe(e, 'models-sync');
    }
seen[id] = 1;
added++;
    if (isText) txtN++;
    if (isImg) imgN++;
  });
  try {
syncTermFromS();
    const t = getTerm();
    if (t && t.model) {
      const curQ = qm[t.model];
      if (curQ === 'quota' || curQ === 'denied') {
        const pref = aipList().find(function (p) {
          if (!(p && p[1] === 'google' && p[7] === 'free')) return false;
          try {
            return !!geminiIsTextChatModelDirect({ name: p[0], supportedGenerationMethods: ['generateContent'] });
          } catch (e) {
safe(e, 'models-sync');
            return false;
          }
        });
        if (pref) {
setTermSlice({ model: String(pref[0]) });
persistNow();
        }
      }
    }
  } catch (e) {
safe(e, 'models-sync');
  }
  const v = viewNow();
  if (v === 'ia') renderGuard('renderAI');
  if (v === 'term') renderGuard('renderTerm');
  if (v === 'media') renderGuard('renderMedia');
toast(okN ? 'Gemini: ' + okN + ' con cuota real' : added ? 'Gemini listado, 0 con cuota ahora' : 'Gemini: sin modelos');
  return { added, okN, quotaN, txtN, imgN };
}
