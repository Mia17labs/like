import { ApiModel, ProviderRow, bindModelPickersOnceDirect, httpGuard, keys, persistNow, renderGuard, safe, syncApiGateUIDirect, toast, viewNow } from './models-base';
import type { OrServerCredit } from '../../lib/ai-edge';
import { persistKeys as persistKeysDirect } from '../../lib/persist';
import { errText as errTextH } from '../../lib/utils';
import { listModelsServer as listModelsServerDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { setAiKeySlice, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { setConnSlice, syncConnFromS } from '../../store/slices/conn';
import { orcaCompanyMap, replaceProviderAip } from './models-openrouter-norm';

export async function modelsListVia(o: { prov: string; path: string; query?: Record<string, unknown>; url: string; headers?: Record<string, string> }): Promise<unknown[]> {
  if (sbOnDirect()) return listModelsServerDirect(o.prov, o.path, o.query);
  const r = await httpGuard(o.url, o.headers ? { headers: o.headers } : undefined);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const d = await r.json();
  return (d.data || d.models || []) as unknown[];
}

export function sbProxyWarn(e: unknown, label: string, silent?: boolean): boolean {
  if (!sbOnDirect()) return false;
  const code = String((e instanceof Error ? e.message : e) || '');
  if (silent) return true;
  if (code === 'sin-clave') toast(label + ': fija la clave en Servidor (equipo)', 'warn');
  else if (code === 'edge-vieja') toast(label + ': actualiza la función Edge (prov-fetch)', 'warn');
  else toast(label + ': ' + errTextH(e), 'err');
  return true;
}

export async function testOrcaRouterData(key?: string): Promise<{ ok: boolean; n?: number; error?: string }> {
  
  if (sbOnDirect()) {
    try {
      const models = await listModelsServerDirect('orcarouter', '/v1/models');
toast('OrcaRouter OK · ' + models.length + ' modelos accesibles (Servidor)');
      try {
syncApiGateUIDirect('orcarouter');
      } catch (eG) {
safe(eG, 'models-sync');
      }
      try {
        await syncOrcaRouterModelsData(undefined, true);
      } catch (eS) {
safe(eS, 'models-sync');
      }
      return { ok: true, n: models.length };
    } catch (e) {
      sbProxyWarn(e, 'OrcaRouter');
      return { ok: false, error: String((e instanceof Error ? e.message : e) || '') };
    }
  }
  const k = String(key || '').trim();
  if (!k) {
toast('Introduce la API Key de OrcaRouter (sk-orca-…)', 'warn');
    return { ok: false, error: 'no-key' };
  }
  try {
    const r = await httpGuard('https://api.orcarouter.ai/v1/models', {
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
toast('OrcaRouter OK · ' + n + ' modelos accesibles');
    try {
syncConnFromS();
syncAiKeysFromS();
setConnSlice({ orcarouter: k });
setAiKeySlice('orcarouter', k);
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
      await syncOrcaRouterModelsData(k, true);
    } catch (eS) {
safe(eS, 'models-sync');
    }
    try {
syncApiGateUIDirect('orcarouter');
    } catch (eG) {
safe(eG, 'models-sync');
    }
    return { ok: true, n };
  } catch (e) {
toast('OrcaRouter: ' + errTextH(e), 'err');
    return { ok: false, error: String(errTextH(e)) };
  }
}

export async function syncOrcaRouterModelsData(key?: unknown, silent?: boolean): Promise<{ rows: number; freeN: number; apiTotal: number; error?: string }> {
  let k = String(key || '');
  if (!k) {
    const { ai, conn } = keys();
k = String((ai && ai.orcarouter) || (conn && conn.orcarouter) || '');
  }
  const sb = sbOnDirect();
  if (!sb && !k) {
    if (!silent) toast('OrcaRouter: añade la API key (sk-orca-…)', 'warn');
    return { rows: 0, freeN: 0, apiTotal: 0 };
  }
  let models: ApiModel[] = [];
  try {
    models = (await modelsListVia({ prov: 'orcarouter', path: '/v1/models', url: 'https://api.orcarouter.ai/v1/models', headers: { Authorization: 'Bearer ' + k, Accept: 'application/json' } })) as ApiModel[];
  } catch (e) {
    if (sb && sbProxyWarn(e, 'OrcaRouter', silent)) return { rows: 0, freeN: 0, apiTotal: 0 };
    if (!silent) toast('OrcaRouter models: ' + errTextH(e), 'err');
    return { rows: 0, freeN: 0, apiTotal: 0, error: String(errTextH(e)) };
  }
  try {
    const apiTotal = models.length;
    const rows: ProviderRow[] = [];
    const seenId: Record<string, number> = {};
models.forEach(function (m: ApiModel) {
      const id = String(m.id || m.name || '');
      if (!id) return;
      if (/(^|\/)(text-)?embedding(-|\/|$)|embed-only/i.test(id) && !/chat|instruct/i.test(id)) return;
      if (seenId[id]) return;
seenId[id] = 1;
      const free = /-free$/i.test(id) || /:free$/i.test(id) || id === 'orcarouter/free' || id === 'orcarouter/auto' || (m.pricing && (String(m.pricing.prompt) === '0' || m.pricing.prompt === 0));
      let pin = 0, pout = 0;
      try {
        if (m.pricing) {
pin = parseFloat(String(m.pricing.prompt ?? '')) || 0;
pout = parseFloat(String(m.pricing.completion ?? '')) || 0;
          if (pin > 0 && pin < 0.01) pin = pin * 1e6;
          if (pout > 0 && pout < 0.01) pout = pout * 1e6;
        }
      } catch (e) {
safe(e, 'models-sync');
      }
      const rawMods = (m.architecture && m.architecture.input_modalities) || [];
      const mods: string[] = Array.isArray(rawMods) ? rawMods.filter((x): x is string => typeof x === 'string') : [];
      let kindMark = '';
      if (mods.indexOf('image') >= 0) kindMark += ' · +vis';
      if (mods.indexOf('video') >= 0) kindMark += ' · +vid';
      const label = String(m.name || id) + (free ? ' · FREE' : '') + kindMark;
      let company = 'OrcaRouter';
      try {
        const pref= String(id).split('/')[0].toLowerCase();
        const cmap: Record<string, string> = orcaCompanyMap();
        if (cmap[pref]) company = cmap[pref];
      } catch (eC) {
safe(eC, 'models-sync');
      }
rows.push({ id: id, providerKey: 'orcarouter', company: company, label: label, inputPerM: pin, outputPerM: pout, keyHint: 'sk-orca-…', tier: free ? 'free' : 'paid' });
    });
replaceProviderAip('orcarouter', rows);
    const freeN = rows.filter(function (r: ProviderRow) {
      return r.tier === 'free';
    }).length;
    if (!silent)
toast('OrcaRouter: ' + rows.length + ' modelos' + (apiTotal && apiTotal !== rows.length ? ' (API ' + apiTotal + ')' : '') + ' · ' + freeN + ' free');
    const v = viewNow();
    if (v === 'ia') renderGuard('renderAI');
renderGuard('renderTermModelSel');
    if (v === 'term') renderGuard('renderTerm');

    try {
bindModelPickersOnceDirect();
    } catch (e3) {
safe(e3, 'models-sync');
    }
    return { rows: rows.length, freeN, apiTotal };
  } catch (e) {
    const msg = errTextH(e);
    if (!silent) toast('OrcaRouter Detect: ' + msg, 'err');
    return { rows: 0, freeN: 0, apiTotal: 0, error: msg };
  }
}

export function orCreditMsg(credit: OrServerCredit | null | undefined): string {
  try {
    if (!credit) return '';
    if (credit.limit_remaining != null) return ' · créditos/uso: ' + String(credit.limit_remaining);
    const l = Number(credit.limit), u = Number(credit.usage);
    if (isFinite(l) && isFinite(u)) return ' · créditos/uso: ' + (l - u).toFixed(4) + ' €';
    return ' · créditos/uso: ' + JSON.stringify(credit).slice(0, 80);
  } catch {
    return '';
  }
}

export async function syncOpenCodeGoModelsData(key?: string, silent?: boolean): Promise<number> {
  let k = String(key || '');
  if (!k) {
    const { ai, conn } = keys();
k = String((ai && ai.opencodego) || (conn && conn.opencodego) || '');
  }
  const sb = sbOnDirect();
  if (!sb && !k) {
    if (!silent) toast('OpenCode Go: añade la API key', 'warn');
    return 0;
  }
  let models: ApiModel[] = [];
  try {
    models = (await modelsListVia({ prov: 'opencodego', path: '/inference/go/v1/models', url: 'https://opencode.ai/inference/go/v1/models', headers: { Authorization: 'Bearer ' + k } })) as ApiModel[];
  } catch (e) {
    if (sb && sbProxyWarn(e, 'OpenCode Go', silent)) return 0;
    if (!silent) toast('OpenCode Go models: ' + errTextH(e), 'err');
    return 0;
  }
  try {
    const rows: ProviderRow[] = [];
models.forEach(function (m: ApiModel) {
      const id = String(m.id || m.model || '');
      if (!id || /embed|whisper|tts|image|video|decision/i.test(id)) return;
rows.push({ id: id, providerKey: 'opencodego', company: 'OpenCode Go', label: String(m.name || id).replace(/,\s*OpenCode Go\s*$/i, '').trim(), inputPerM: 0, outputPerM: 0, keyHint: 'Go key', tier: 'limited' });
    });
replaceProviderAip('opencodego', rows);
    if (!silent) toast('OpenCode Go: ' + rows.length + ' modelos');
    if (viewNow() === 'term') renderGuard('renderTermModelSel');
    return rows.length;
  } catch (e) {
    if (!silent) toast('OpenCode Go models: ' + errTextH(e), 'err');
    return 0;
  }
}

export async function syncCustomModelsData(base?: string, key?: string, silent?: boolean): Promise<number> {
  let b = String(base || '').trim().replace(/\/+$/, '');
  let k = String(key || '');
  if (!b || !k) {
    const { ai, conn } = keys();
    if (!b) b = String((conn && conn.customBaseUrl) || '').trim().replace(/\/+$/, '');
    if (!k) k = String((ai && ai.custom) || (conn && conn.custom) || '');
  }
  const sb = sbOnDirect();
  if (!b || (!sb && !k)) {
    if (!silent) toast('Router externo: falta URL o key', 'warn');
    return 0;
  }
  let models: ApiModel[] = [];
  try {
    models = (await modelsListVia({ prov: 'custom', path: '/models', query: { _base: b }, url: b + '/models', headers: { Authorization: 'Bearer ' + k } })) as ApiModel[];
  } catch (e) {
    if (sb && sbProxyWarn(e, 'Router externo', silent)) return 0;
    if (!silent) toast('Router externo models: ' + errTextH(e), 'err');
    return 0;
  }
  try {
    const rows: ProviderRow[] = [];
models.forEach(function (m: ApiModel) {
      const id = String(m.id || m.model || '');
      if (!id || /embed|whisper|tts|image|video|dall-e/i.test(id)) return;
rows.push({ id: id, providerKey: 'custom', company: 'Router externo', label: String(m.name || id), inputPerM: 0, outputPerM: 0, keyHint: 'custom', tier: 'paid' });
    });
replaceProviderAip('custom', rows);
    if (!silent) toast('Router externo: ' + rows.length + ' modelos');
    if (viewNow() === 'term') renderGuard('renderTermModelSel');
    return rows.length;
  } catch (e) {
    if (!silent) toast('Router externo models: ' + errTextH(e), 'err');
    return 0;
  }
}

