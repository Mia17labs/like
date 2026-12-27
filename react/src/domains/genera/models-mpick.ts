import { CompanyEntry, MpickChip, ProviderCard, ProviderCardOpts, WorkRoleRef, aipList, keys, modelDisplayNameOf, modelTierOf, persistNow, readyOf, safe, toast } from './models-base';
import { saveKeysOptIn as saveKeysOptInDirect, storeGet as storeGetDirect, storeSet as storeSetDirect } from '../../lib/persist';
import { mirrorS } from '../../lib/utils';
import { hasBodyFlag, setBodyFlag } from '../../store/slices/bodyFlags';
import { getModelFavs as getModelFavsData, isModelFav as isModelFavData } from '../../store/slices/modelFavs';
import { setMpickVistaSlice } from '../../store/slices/misc';
import { getMpickPrefs as getMpickPrefsSlice, setMpickPrefsSlice, syncMpickPrefsFromS } from '../../store/slices/mpickPrefs';
import type { MpickPrefs } from '../../store/slices/mpickPrefs';
import { setRoutingTask } from '../../store/slices/routing';
import { setTermSlice } from '../../store/slices/term';
import type { AipRow } from '../../store/types';
import { PROVIDER_LABELS, PROVIDER_ORDER, brandLogo as brandLogoDirect, logoFallbackDataUri as logoFallbackDataUriDirect } from '../sistema/brands';

import { PROVIDER_META } from './providermeta';
import { puterReadyData as puterReadyDirect } from './ai-run';
import { cleanModelTitle, isBizAnalysisModel, isImageModel, isMediaModel, isVideoModel, modelBrandOf, modelFamilyBrand, modelProviderLabel, modelSeriesOf, modelWorkRoles, modelWorkScore, modelWorkScoreAny, shortModelTitle, tierMeta, tierRank, workFilterHas } from './models';
import { wc } from './webs-run';
import { WORK_ROLES } from './workroles';
export function getMpickVistaData(): string {
  try {
    const v = storeGetDirect('mialike.mpick.vista', null);
    if (v === 'win98' || v === 'modern') return v;

    const s = mirrorS();
    if (s && s.mpickVista) return String(s.mpickVista);
  } catch {
    /* noop */
  }
  return 'modern';
}

export function applyMpickVistaData(v?: string): string {
  const style = v === 'win98' ? 'win98' : 'modern';
  try {
storeSetDirect('mialike.mpick.vista', style);
  } catch {
    /* noop */
  }
  try {

    if (mirrorS()) {
setMpickVistaSlice(style);
persistNow();
    }
  } catch (e) {
safe(e);
  }
  try {
setBodyFlag('mpick-win98', style === 'win98');
  } catch (e) {
safe(e);
  }
  return style;
}

export function toggleMpickVistaData(): string {
  let cur = 'modern';
  try {
cur = hasBodyFlag('mpick-win98') ? 'win98' : 'modern';
  } catch (e) {
safe(e);
  }
  const nxt = cur === 'win98' ? 'modern' : 'win98';
applyMpickVistaData(nxt);
toast(nxt === 'win98' ? 'Vista clásica cascada' : 'Vista moderna fixeada');
  return nxt;
}

export function readyModelsByCompanyData(onlyReady?: boolean, tierFilter?: string) {
  const only = onlyReady !== false;
  const byCompany: Record<string, AipRow[]> = {};
aipList().forEach((p) => {
    if (only && !readyOf(p[1])) return;
    const tier = modelTierOf(p);
    if (tierFilter && tierFilter !== 'all') {
      if (tierFilter === 'free' && tier !== 'free') return;
      if (tierFilter === 'limited' && tier !== 'limited' && tier !== 'free') return;
      if (tierFilter === 'cheap' && !(tier === 'free' || tier === 'limited' || tier === 'userpays')) return;
      if (tierFilter === 'puter' && p[1] !== 'puter') return;
    }
    (byCompany[p[2]] = byCompany[p[2]] || []).push(p);
  });
Object.keys(byCompany).forEach(function (k: string) {
byCompany[k].sort(function (a: AipRow, b: AipRow) {
      const tr = tierRank(modelTierOf(a)) - tierRank(modelTierOf(b));
      if (tr) return tr;
      return String(a[3]).localeCompare(String(b[3]));
    });
  });
  return byCompany;
}

export function bestFreeAgentModelData(): string {
  const prefs = ['puter-auto', 'openrouter/free', 'openrouter/auto', 'gemini-4-neon', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  for (let i = 0; i < prefs.length; i++) {
    const p = aipList().find(function (x) {
      return x && x[0] === prefs[i];
    });
    if (p && readyOf(p[1])) return String(p[0]);
  }
    const free = aipList().find(function (p) {
    return modelTierOf(p) === 'free' && readyOf(p[1]) && !/image|embed|tts/.test(String(p[0]));
  });
  const first = aipList()[0];
  return free ? String(free[0]) : (first && first[0] != null ? String(first[0]) : null) || 'puter-auto';
}

export function getMpickPrefsData(): { work: string; tier: string; brand: string; defaults: Record<string, string> } {
  try {
syncMpickPrefsFromS();
  } catch (e) {
safe(e);
  }
  let p: MpickPrefs;
  try {
p = getMpickPrefsSlice();
  } catch (e) {
safe(e);
p = { work: 'all', tier: 'all', brand: '', defaults: {} };
  }
  return { work: p.work || 'all', tier: p.tier || 'all', brand: p.brand || '', defaults: p.defaults || {} };
}

export function saveMpickPrefsData(args?: { uid?: string; modelId?: string; work?: string; tier?: string; brand?: string }): void {
  const uid = (args && args.uid) || '';
  const modelId = (args && args.modelId) || '';
  let prev: MpickPrefs | null = null;
  try {
prev = getMpickPrefsSlice() || {};
  } catch (e) {
safe(e);
  }
  const nextDefaults: Record<string, string> = { ...((prev && prev.defaults) || {}) };
  if (uid && modelId) nextDefaults[uid] = modelId;
  try {
setMpickPrefsSlice({
work: (args && args.work) || 'all',
tier: (args && args.tier) || 'all',
brand: (args && args.brand) || '',
defaults: nextDefaults,
    });
  } catch (e) {
safe(e);
  }
  if (uid === 'term' && modelId) {
    try {
setTermSlice({ model: modelId });
    } catch (e) {
safe(e);
    }
  }
  if (uid === 'webChat' && modelId) {
    try {
wc().modelId = modelId;
    } catch (e) {
safe(e);
    }
    try {
setRoutingTask('Prototipos web', modelId);
    } catch (e) {
safe(e);
    }
  }
  if (uid === 'webAi' && modelId) {
    try {
setRoutingTask('Prototipos web', modelId);
    } catch (e) {
safe(e);
    }
  }
  if (uid === 'anaAi' && modelId) {
    try {
setRoutingTask('Análisis de identidad', modelId);
    } catch (e) {
safe(e);
    }
  }
persistNow();
toast('Preferencias de modelos guardadas');
}

const __mpickHandlers: Record<string, ((id: string) => void) | undefined> = {};
export function registerMpickHandlerData(uid: string, fn: (id: string) => void): void {
__mpickHandlers[uid] = fn;
}

export function mpickDispatchData(uid?: string, id?: string): boolean {
  try {
    if (uid && __mpickHandlers && __mpickHandlers[uid]) {
      try {
__mpickHandlers[uid](id as string);
      } catch (err) {
safe(err);
      }
      return true;
    }
  } catch (e) {
safe(e);
  }
  return false;
}

export function modelMatchesFiltersData(p: AipRow, onlyReady?: boolean, tierFilter?: string, brandFilter?: string, workFilter?: string): boolean {
  if (onlyReady && !readyOf(p && p[1])) return false;
  const tier = modelTierOf(p);
  if (tierFilter && tierFilter !== 'all') {
    const tList= String(tierFilter).split(',').filter(Boolean);
    let tierPass = false;
    for (let ti = 0; ti < tList.length; ti++) {
      const tf = tList[ti];
      let ok = true;
      if (tf === 'free' && tier !== 'free') ok = false;
      else if (tf === 'limited' && tier !== 'limited' && tier !== 'free') ok = false;
      else if (tf === 'cheap' && !(tier === 'free' || tier === 'limited')) ok = false;
      else if (tf === 'puter' && p[1] !== 'puter') ok = false;
      if (ok) {
tierPass = true;
        break;
      }
    }
    if (!tierPass) return false;
  }
  if (brandFilter && brandFilter !== 'all') {
    const bList= String(brandFilter).split(',').filter(Boolean);
    if (bList.length) {
      let bl = '';
      try {
bl = modelProviderLabel(p);
      } catch (e) {
safe(e);
        try {
bl = modelBrandOf(p);
        } catch (e2) {
safe(e2);
        }
      }
      let brandOf = '';
      try {
brandOf = modelBrandOf(p);
      } catch (e) {
safe(e);
      }
      let brandPass = false;
      for (let bi = 0; bi < bList.length; bi++) {
        if (bl === bList[bi] || brandOf === bList[bi]) {
brandPass = true;
          break;
        }
      }
      if (!brandPass) return false;
    }
  }
  if (workFilter && workFilter !== 'all') {
    const wList= String(workFilter).split(',').filter(Boolean);
    if (wList.length) {
      let workPass = false;
      for (let wi = 0; wi < wList.length; wi++) {
        const wf = wList[wi];
        let okW = false;
        try {
          if (wf === 'image') {
            if (isImageModel(p)) okW = true;
            else if (modelWorkScore(p, 'image') >= 5) okW = true;
          } else if (wf === 'video') {
            if (isVideoModel(p)) okW = true;
            else if (modelWorkScore(p, 'video') >= 5) okW = true;
          } else {
            const roles = modelWorkRoles(p);
            if (roles.indexOf(wf) >= 0 || modelWorkScore(p, wf) >= 5) okW = true;
          }
        } catch (e) {
safe(e);
        }
        if (okW) {
workPass = true;
          break;
        }
      }
      if (!workPass) return false;
    }
  }
  return true;
}

export function resolveProviderCardData(c: ProviderCard, opts?: ProviderCardOpts) {
opts = opts || {};
  const models = aipList().filter((p?) => p && p[1] === c.keyId);
  const chips = models.slice(0, 10).map((p: AipRow) => ({ id: String(p[0] == null ? '' : p[0]), label: String(p[3] == null ? '' : p[3]) }));
  const moreN = models.length > 10 ? models.length - 10 : 0;
  let logoSrc = (c && c.logo) || '';
  try {
    const pm = PROVIDER_META[c.keyId || ''];
    if (!logoSrc && pm && pm.logo) logoSrc = pm.logo;
  } catch (e) {
safe(e);
  }
  try {
    if (!logoSrc) logoSrc = brandLogoDirect((c && c.company) || (c && c.keyId)) || '';
  } catch (e) {
safe(e);
  }
  let fbUri = '';
  try {
fbUri = logoFallbackDataUriDirect(((c && c.company) || 'AI').slice(0, 2), (c && c.color) || '#3d9bff');
  } catch (e) {
safe(e);
  }
  const logo = logoSrc
? { src: logoSrc, alt: String((c && c.company) || ''), fb: true }
: { src: fbUri, alt: '', fb: false };
  const { ai, conn } = keys();
  let saveKeys = false;
  try {
saveKeys = !!saveKeysOptInDirect();
  } catch {
    /* noop */
  }
  if (c.keyId === 'puter') {
    const on = conn.puterEnabled === true;
    let ready = false;
    try {
ready = !!puterReadyDirect();
    } catch (e) {
safe(e);
    }
    const st = on && ready ? { cls: 'key-status ok', text: 'Activado' } : on ? { cls: 'key-status', text: 'Sin sesión Puter' } : { cls: 'key-status no', text: 'Desactivado' };
    return { variant: 'puter', on: on, modelsN: models.length, chips: chips, moreN: moreN, noChips: !!opts.noChips, stCls: st.cls, stText: st.text };
  }
  if (opts.withTest) {
    const id = c.keyId || '';
    const connected = !!((ai && ai[id]) || (conn && conn[id]));
    const border = c.color ? 'border-color:' + c.color + '55' : '';
    return {
variant: 'withTest', id: String(id == null ? '' : id), company: String(c.company == null ? '' : c.company),
sub: String((c.hint || c.placeholder || '') == null ? '' : c.hint || c.placeholder || ''),
placeholder: String(c.placeholder == null ? '' : c.placeholder),
keyVal: String(((ai && ai[id]) || (conn && conn[id]) || '') == null ? '' : (ai && ai[id]) || (conn && conn[id]) || ''),
logo: logo, border: border, connected: connected, modelsN: models.length, chips: chips, moreN: moreN,
saveKeys: saveKeys,
    };
  }
  const has = readyOf(c.keyId);
  return {
variant: 'default', id: String(c.keyId == null ? '' : c.keyId), company: String(c.company == null ? '' : c.company),
hint: String(c.hint == null ? '' : c.hint), placeholder: String(c.placeholder == null ? '' : c.placeholder),
keyVal: String(((ai && ai[c.keyId || '']) || '') == null ? '' : (ai && ai[c.keyId || '']) || ''),
logo: logo, modelsN: models.length, chips: chips, moreN: moreN, statusOk: !!has,
saveKeys: saveKeys,
  };
}

export function companiesOfData(): CompanyEntry[] {
  const seen: Record<string | number, number> = {};
  const list: CompanyEntry[] = [];
  (aipList() || []).forEach(function (p: AipRow) {
    if (!p || seen[p[1]]) return;
seen[p[1]] = 1;
    let meta: Record<string, string> = {};
    try {
      const pm = PROVIDER_META[p[1]];
meta = pm || {};
    } catch (e) {
safe(e);
    }
list.push({ keyId: p[1], company: String(p[2] || p[1]), placeholder: meta.placeholder || p[6] || 'API key', hint: meta.hint || '', color: meta.color || '#3d9bff', logo: meta.logo || '' });
  });
  try {
    const order = PROVIDER_ORDER || [];
    const labels = PROVIDER_LABELS || {};
order.forEach(function (id: string) {
      if (seen[id] || id === 'bedrock') return;
seen[id] = 1;
      let meta: Record<string, string> = {};
      try {
        const pm = PROVIDER_META[id];
meta = pm || {};
      } catch (e) {
safe(e);
      }
list.push({ keyId: id, company: labels[id] || meta.label || id, placeholder: meta.placeholder || 'API key', hint: meta.hint || '', color: meta.color || '#3d9bff', logo: meta.logo || '' });
    });
  } catch (e) {
safe(e);
  }
  return list.sort(function (a: CompanyEntry, b: CompanyEntry) {
    return String(a.company).localeCompare(String(b.company));
  });
}

export function resolveMpickShellData(uid?: string, selectedId?: string | number, onlyReady?: boolean, opts?: Record<string, unknown>) {
opts = opts || {};
  let label = '';
  try {
label = cleanModelTitle(modelDisplayNameOf(selectedId)) || 'Elegir modelo';
  } catch (e) {
safe(e);
label = 'Elegir modelo';
  }
  const clsExtra = typeof opts.className === 'string' && opts.className ? ' ' + opts.className : '';
  const cls = 'mpick' + (opts.compact ? ' compact' : '') + clsExtra;
  let works: Array<{ id: string; hint: string; label: string }> = [];
  try {
    const wr = WORK_ROLES || [];
works = wr.map(function (w: WorkRoleRef) {
      return { id: w.id || '', hint: w.hint || '', label: w.label || '' };
    });
  } catch (e) {
safe(e);
  }
  return { uid: uid || '', selected: String(selectedId || ''), onlyReady: onlyReady !== false, cls: cls, label: label, works: works };
}

export function mpickItemOfData(p?: unknown, selected?: unknown, workFilter?: unknown) {
  const row = p as AipRow;
  const tier = modelTierOf(row);
  let tm = { cls: '', label: '' };
  try {
tm = tierMeta(tier) || tm;
  } catch (e) {
safe(e);
  }
  let title = '';
  try {
title = shortModelTitle(row);
  } catch (e) {
safe(e);
  }
  let roles: string[] = [];
  try {
roles = modelWorkRoles(row) || [];
  } catch (e) {
safe(e);
  }
  let roleHints = '';
  try {
    const wr = WORK_ROLES || [];
roleHints = roles.slice(0, 3).map(function (r: string) {
      const w = wr.find(function (x: WorkRoleRef) {
        return x && x.id === r;
      });
      return w ? w.label : r;
    }).join(' · ');
  } catch (e) {
safe(e);
  }
  let biz = 0;
  try {
biz = isBizAnalysisModel(row) || 0;
  } catch (e) {
safe(e);
  }
  let recCls = '', recText = '';
  try {
    if (biz >= 3) {
recCls = 'rec';
recText = 'Agente gratis';
    } else if (workFilterHas(workFilter, 'biz') && biz >= 2) {
recCls = 'rec';
recText = 'Top análisis';
    } else if (workFilterHas(workFilter, 'biz') && biz >= 1) {
recCls = 'rec-soft';
recText = 'Análisis';
    } else if (workFilter !== 'all' && modelWorkScoreAny(row, workFilter) >= 15) {
recCls = 'rec';
recText = 'Recomendado';
    } else if (workFilter !== 'all' && modelWorkScoreAny(row, workFilter) >= 10) {
recCls = 'rec-soft';
recText = 'Encaja';
    }
  } catch (e) {
safe(e);
  }
  return {
id: row[0], on: row[0] === selected, fav: isModelFavData(row[0]), rec: recText !== '', recCls: recCls, recText: recText,
name: title, tierCls: tm.cls, tierLabel: tm.label, roles: roleHints,
  };
}

export function mpickFavData(matched?: AipRow[], selected?: unknown): Array<ReturnType<typeof mpickItemOfData>> {
  try {
    const favs = getModelFavsData();
    if (!favs.length) return [];
    const out: Array<ReturnType<typeof mpickItemOfData>> = [];
    for (const id of favs) {
      const row = (matched || []).find(function (p) {
        return p && String(p[0]) === id;
      });
      if (row) out.push(mpickItemOfData(row, selected, 'all'));
    }
    return out;
  } catch (e) {
safe(e);
    return [];
  }
}

export function resolveFamGroupsData(seriesMap?: unknown, selected?: unknown, workFilter?: unknown) {
  const map = (seriesMap || {}) as Record<string, AipRow[]>;
  const groups: Array<{ series: string | null; n: number; items: MpickItem[] }> = [];
  let cnt = 0;
  const seriesKeys = Object.keys(map).sort(function (a: string, b: string) {
    if (a === 'Otros' || a === 'General') return 1;
    if (b === 'Otros' || b === 'General') return -1;
    return a.localeCompare(b);
  });
  const showSeries = seriesKeys.length > 1;
seriesKeys.forEach(function (series: string) {
    const items = (map[series] || []).slice().sort(function (a: AipRow, b: AipRow) {
      try {
        const tr = tierRank(modelTierOf(a)) - tierRank(modelTierOf(b));
        if (tr) return tr;
        return shortModelTitle(a).localeCompare(shortModelTitle(b));
      } catch {
        return 0;
      }
    });
    const grp: { series: string | null; n: number; items: MpickItem[] } = { series: null, n: items.length, items: [] };
    if (showSeries && series !== 'General' && series !== 'Otros') grp.series = series;
items.forEach(function (p: AipRow) {
cnt++;
grp.items.push(mpickItemOfData(p, selected, workFilter));
    });
groups.push(grp);
  });
  return { groups: groups, count: cnt };
}

export type MpickItem = ReturnType<typeof mpickItemOfData>;
export function mpickActiveChipsData(args?: { works?: string[]; tiers?: string[]; brands?: string[] }): MpickChip[] {
  const chips: MpickChip[] = [];
  try {
    const wr = WORK_ROLES || [];
    ((args && args.works) || []).forEach(function (work: string) {
      const w = wr.find(function (x: WorkRoleRef) {
        return x && x.id === work;
      });
chips.push({ kind: 'work', val: work, label: 'Uso: ' + (w ? w.label : work) + ' ×' });
    });
  } catch (e) {
safe(e);
  }
  const tl: Record<string, string> = { free: 'Free', limited: 'Con límite', cheap: 'Cheap', puter: 'Solo Puter' };
  ((args && args.tiers) || []).forEach(function (tier: string) {
chips.push({ kind: 'tier', val: tier, label: 'Coste: ' + (tl[tier] || tier) + ' ×' });
  });
  ((args && args.brands) || []).forEach(function (brand: string) {
chips.push({ kind: 'brand', val: brand, label: 'Marca: ' + brand + ' ×' });
  });
  return chips;
}

export interface MpickFilterArgs {
q?: string;
onlyReady?: boolean;
tierFilter?: string;
brandFilter?: string;
workFilter?: string;
chatOnly?: boolean;
}

export function mpickBrandCountsData(args?: MpickFilterArgs): { keys: string[]; brands: Record<string, number>; total: number } {
  const onlyReady = !args || args.onlyReady !== false;
  const tierFilter = (args && args.tierFilter) || 'all';
  const workFilter = (args && args.workFilter) || 'all';
  const chatOnly = !!(args && args.chatOnly);
  const brands: Record<string, number> = {};
aipList().forEach(function (p) {
    try {
      if (chatOnly && workFilter !== 'image' && workFilter !== 'video' && isMediaModel(p)) {
        const pk= String(p[1] || '');
        if (pk !== 'orcarouter' && pk !== 'openrouter') return;
      }
      if (chatOnly && workFilter === 'image' && !isImageModel(p) && modelWorkScore(p, 'image') < 5) return;
      if (chatOnly && workFilter === 'video' && !isVideoModel(p) && modelWorkScore(p, 'video') < 5) return;
    } catch (e) {
safe(e);
    }
    if (!modelMatchesFiltersData(p, onlyReady, tierFilter, '', workFilter)) return;
    let b = '';
    try {
b = modelProviderLabel(p);
    } catch (e) {
safe(e);
    }
    if (!b) {
      try {
b = modelBrandOf(p);
      } catch (e) {
safe(e);
      }
    }
brands[b] = (brands[b] || 0) + 1;
  });
  let keys: string[] = [];
  try {
    const labels = PROVIDER_LABELS || {};
    const order = PROVIDER_ORDER || [];
keys = Object.keys(brands).sort(function (a: string, b: string) {
      const ka = Object.keys(labels).find(function (k: string) {
        return labels[k] === a;
      }) || '';
      const kb = Object.keys(labels).find(function (k: string) {
        return labels[k] === b;
      }) || '';
      const ia = order.indexOf(ka), ib = order.indexOf(kb);
      if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      return a.localeCompare(b);
    });
  } catch (e) {
safe(e);
keys = Object.keys(brands).sort();
  }
  const total = keys.reduce(function (s: number, k: string) {
    return s + brands[k];
  }, 0);
  return { keys, brands, total };
}

export function mpickFilterRowsData(args?: MpickFilterArgs): AipRow[] {
  const onlyReady = !args || args.onlyReady !== false;
  const tierFilter = (args && args.tierFilter) || 'all';
  const brandFilter = (args && args.brandFilter) || '';
  const workFilter = (args && args.workFilter) || 'all';
  const chatOnly = !!(args && args.chatOnly);
  const query= String((args && args.q) || '').trim().toLowerCase();
  const matched: AipRow[] = [];
aipList().forEach(function (p) {
    try {
      if (chatOnly && workFilter !== 'image' && workFilter !== 'video' && isMediaModel(p)) {
        const pk= String(p[1] || '');
        if (pk !== 'orcarouter' && pk !== 'openrouter' && pk !== 'puter') return;
        if (pk === 'puter' && isMediaModel(p)) return;
      }
      if (chatOnly && workFilter === 'image' && !isImageModel(p) && modelWorkScore(p, 'image') < 5) return;
      if (chatOnly && workFilter === 'video' && !isVideoModel(p) && modelWorkScore(p, 'video') < 5) return;
    } catch (e) {
safe(e);
    }
    if (!modelMatchesFiltersData(p, onlyReady, tierFilter, brandFilter, workFilter)) return;
    if (query) {
      let roleTxt = '';
      try {
        const wr = WORK_ROLES || [];
roleTxt = modelWorkRoles(p).map(function (r: string) {
          const w = wr.find(function (x: WorkRoleRef) {
            return x && x.id === r;
          });
          return w ? w.label + ' ' + w.id : '';
        }).join(' ');
      } catch (e) {
safe(e);
      }
      let hay = '';
      try {
hay = (p[0] + ' ' + p[2] + ' ' + p[3] + ' ' + modelBrandOf(p) + ' ' + shortModelTitle(p) + ' ' + modelSeriesOf(p) + ' ' + roleTxt).toLowerCase();
      } catch (e) {
safe(e);
      }
      if (hay.indexOf(query) < 0) return;
    }
matched.push(p);
  });
matched.sort(function (a: AipRow, b: AipRow) {
    try {
      if (workFilterHas(workFilter, 'biz')) {
        const bb = isBizAnalysisModel(b) - isBizAnalysisModel(a);
        if (bb) return bb;
      }
      const ws = modelWorkScoreAny(b, workFilter) - modelWorkScoreAny(a, workFilter);
      if (ws) return ws;
      const tr = tierRank(modelTierOf(a)) - tierRank(modelTierOf(b));
      if (tr) return tr;
      return shortModelTitle(a).localeCompare(shortModelTitle(b));
    } catch (e) {
safe(e);
      return 0;
    }
  });
  return matched;
}

export function mpickRecData(matched?: AipRow[], workFilter?: unknown, tierFilter?: unknown, selected?: unknown): MpickItem[] {
  if (workFilter === 'all' && tierFilter !== 'free') return [];
  const recM = (matched || []).filter(function (p: AipRow) {
    try {
      if (workFilter !== 'all') {
        if (workFilterHas(workFilter, 'biz') && isBizAnalysisModel(p) >= 2) return true;
        return modelWorkScoreAny(p, workFilter) >= 12;
      }
      return modelTierOf(p) === 'free';
    } catch (e) {
safe(e);
      return false;
    }
  }).slice(0, 8);
  return recM.map(function (p: AipRow) {
    return mpickItemOfData(p, selected, workFilter);
  });
}

export function mpickTreeData(matched?: AipRow[]) {
  const tree: Record<string, Record<string, Record<string, AipRow[]>>> = {};
  (matched || []).forEach(function (p: AipRow) {
    try {
      let prov = 'Other';
      try {
prov = modelProviderLabel(p) || 'Other';
      } catch (e) {
safe(e);
      }
      let fam = 'Otros';
      try {
fam = modelFamilyBrand(p) || 'Otros';
      } catch (e) {
safe(e);
      }
      let series = 'General';
      try {
series = (typeof modelSeriesOf === 'function' ? modelSeriesOf(p) : null) || 'General';
      } catch (e) {
safe(e);
      }
      if (!tree[prov]) tree[prov] = {};
      if (!tree[prov][fam]) tree[prov][fam] = {};
      if (!tree[prov][fam][series]) tree[prov][fam][series] = [];
tree[prov][fam][series].push(p);
    } catch (e) {
safe(e);
    }
  });
  return tree;
}

export function mpickProvKeysData(tree?: Record<string, unknown>): string[] {
  try {
    const labels = PROVIDER_LABELS || {};
    const order = PROVIDER_ORDER || [];
    return Object.keys(tree || {}).sort(function (a: string, b: string) {
      const ka = Object.keys(labels).find(function (k: string) {
        return labels[k] === a;
      }) || '';
      const kb = Object.keys(labels).find(function (k: string) {
        return labels[k] === b;
      }) || '';
      const ia = order.indexOf(ka), ib = order.indexOf(kb);
      if (ia >= 0 || ib >= 0) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
      return a.localeCompare(b);
    });
  } catch (e) {
safe(e);
    return Object.keys(tree || {}).sort();
  }
}
