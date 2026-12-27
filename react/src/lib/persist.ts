import { beginSnapshotTransaction } from './snapshot-transaction';
import { validateSnapshot } from './snapshot-validation';

import type { AppStateShape } from '../store/types';

import { S } from '../core/state';

import { resolveAct } from './events';
import { cacheSnapshot } from './persist-cache';
import { _loaded, saveKeysOptIn, serializeState, setPersistLoaded } from './persist-serialize';
interface PersistGlobals {
__DEV__?: unknown;
  [k: string]: unknown;
}
const global = globalThis as unknown as PersistGlobals;
export { saveKeysOptIn, serializeState, setPersistLoaded, setSaveKeysOptIn } from './persist-serialize';

import { setAiKeysSlice, syncAiKeysFromS } from '../store/slices/aiKeys';

import { setAgendaTabSlice, syncAgendaTabFromS } from '../store/slices/agendaTab';
import { syncAnaSelFromS } from '../store/slices/anaSel';
import { setCampFilterSlice, syncCampFilterFromS } from '../store/slices/campFilter';
import { syncHubModeFromS } from '../store/slices/hubMode';
import { syncLeadsMoFromS } from '../store/slices/leadsMo';
import { syncMapQueryFromS } from '../store/slices/mapQuery';
import { syncMarketFromS } from '../store/slices/market';
import { syncMpickPrefsFromS } from '../store/slices/mpickPrefs';
import { syncPackBizFromS } from '../store/slices/packBiz';
import { syncPropBizFromS } from '../store/slices/propBiz';
import { syncProtoSelFromS } from '../store/slices/protoSel';
import { getRadar, setRadarSlice, syncRadarFromS } from '../store/slices/radar';
import { syncUiFromS } from '../store/slices/ui';
import { setWorkModeSlice, syncWorkModeFromS } from '../store/slices/workMode';

import { getConn, replaceConnSlice, setConnSlice, syncConnFromS } from '../store/slices/conn';

import { getTaller, setTallerSlice, syncTallerFromS } from '../store/slices/taller';

import { getAdmin, setAdminSlice, syncAdminFromS } from '../store/slices/admin';

import {
setWebGenModeSlice,
setWebMultiSlice,
setWebSkillSlice,
syncWebGenAbortFromS,
syncWebGenModeFromS,
syncWebMultiFromS,
syncWebSkillFromS,
} from '../store/slices/websGen';

import { getCustomCities, setCustomCitiesSlice, syncCustomCitiesFromS } from '../store/slices/commerce';

import type { CustomCity } from '../store/slices/commerce';

import { getApps, setAppsSlice, syncAppsFromS } from '../store/slices/appstate';

import { getSmm, setSmmSlice } from '../store/slices/misc';

import {
syncGeminiQuotaFromS,
syncHubCacheFromS,
syncMapSelectedFromS,
syncMistralQuotaFromS,
syncPipeFilterFromS,
} from '../store/slices/sysstate';

import { syncBizFromS } from '../store/slices/biz';
import { syncProspectosFromS } from '../store/slices/prospectos';

import { getAuto, setAutoSlice, syncAutoFromS } from '../store/slices/auto';

import { setPackSlice, syncPackFromS } from '../store/slices/pack';

import { getAws, setAwsSlice, syncAwsFromS } from '../store/slices/aws';
import { setBotsSlice, syncBotsFromS } from '../store/slices/bots';
import { setCalSlice, syncCalFromS } from '../store/slices/cal';
import { setChatSlice, syncChatFromS } from '../store/slices/chat';
import { syncDeliveryBizFromS } from '../store/slices/deliveryBiz';
import { syncMediaFromS } from '../store/slices/media';
import { syncOfferFromS } from '../store/slices/offer';
import type { Pack } from '../store/slices/pack';
import { setScannersSlice, syncScannersFromS } from '../store/slices/scanners';
import { setScoreSlice } from '../store/slices/score';
import { setClfResultsSlice } from '../store/slices/misc-keys';
import { getServ, setServSlice, syncServFromS } from '../store/slices/serv';
import { setUserNotesSlice, syncUserNotesFromS } from '../store/slices/userNotes';
import { getVoice, setVoiceSlice, syncVoiceFromS } from '../store/slices/voice';
import { getW, setWSlice, syncWFromS } from '../store/slices/w';
import { syncWeekFromS } from '../store/slices/week';

import { getAuth, setAuthSlice, syncAuthFromS } from '../store/slices/auth';
import { setCampaignsSlice, syncCampaignsFromS } from '../store/slices/campaigns';
import { getGoal, syncGoalFromS } from '../store/slices/goal';
import { setInboxSlice, syncInboxFromS } from '../store/slices/inbox';
import { syncOutboxFromS } from '../store/slices/outbox';
import { getPipeApprovals, setPipeApprovalsSlice, syncPipeApprovalsFromS } from '../store/slices/pipeApprovals';
import { syncRoutingFromS } from '../store/slices/routing';
import { getSmspool, setSmspoolSlice, syncSmspoolFromS } from '../store/slices/smspool';
import { getHubCache } from '../store/slices/sysstate';
import { getTasks, setTasksSlice, syncTasksFromS } from '../store/slices/tasks';
import { setTeamChatSlice, syncTeamChatFromS } from '../store/slices/teamChat';
import { getTerm, setTermSlice, syncTermFromS } from '../store/slices/term';
import type { UserNotes } from '../store/slices/userNotes';
import type { UserItem } from '../store/slices/users';
import { setUsersSlice, syncUsersFromS } from '../store/slices/users';

import { safeCatch } from './utils';
import { supabaseReady } from './supabase';

import { toast } from './dom';

const _persistPushers = new Set<() => void>();

export function registerPersistPush(fn: () => void): () => void {
  try {
    if (typeof fn === 'function') _persistPushers.add(fn);
  } catch { /* noop */ }
  return function () {
    try { _persistPushers.delete(fn); } catch { /* noop */ }
  };
}
const SK = 'mialike.state.v7';
const KK = 'mialike.keys.v7'; 

let _ns = '';
export function setPersistNamespace(ns: string): void {
_ns = String(ns || '');
}
export function persistNamespace(): string {
    return _ns;
}
function stateKey(): string {
    return _ns ? SK + '@' + _ns : SK;
}
export function keysKey(): string {
    return _ns ? KK + '@' + _ns : KK;
}

export function clearNamespaceCache(): void {
    if (!_ns) return;
    try {
localStorage.removeItem(stateKey());
localStorage.removeItem(keysKey());
    }
    catch (e) {
safeCatch(e, 'persist:clear-ns');
    }
}

export function hydrateSnapshot(d: unknown): void {
validateSnapshot(d);
    const wasLoaded = _loaded;
    const rollback = beginSnapshotTransaction(true);
    try {
load(d);
    } catch (e) {
rollback();
setPersistLoaded(wasLoaded);
        throw e;
    }

let sbSnap = false;
try {
sbSnap = supabaseReady();
} catch { sbSnap = false; }
if (sbSnap) {
storeDel(stateKey());
} else {
cacheSnapshot(stateKey(), JSON.stringify(d));
}
}
let _persistTimer: ReturnType<typeof setTimeout> | null = null;
const PERSIST_DEBOUNCE_MS = 280;

export function persist(forceSecrets = false) {
    if (!_loaded) return;
    try {

        let keep = false;
        let sb = false;
        try {
            sb = supabaseReady();
            keep = (forceSecrets || saveKeysOptIn()) && !sb;
        } catch { keep = false; }
        
        if (!sb) {
cacheSnapshot(stateKey(), JSON.stringify(serializeState({ withSecrets: keep, forPersist: true })));
        }
        try {
            _persistPushers.forEach(function (fn) {
                try { fn(); } catch { /* */ }
            });
        } catch { /* */ }
    } catch (e) {
safeCatch(e, 'persist');
    }
}

export function persistDebounced() {
    if (_persistTimer)
clearTimeout(_persistTimer);
_persistTimer = setTimeout(function () {
_persistTimer = null;
persist();
    }, PERSIST_DEBOUNCE_MS);
}

export { registerFlushHook as registerPersistFlush } from './flush-hooks';
import { runFlushHooks } from './flush-hooks';

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
window.addEventListener('pagehide', function () {
        if (_persistTimer) {
clearTimeout(_persistTimer);
_persistTimer = null;
            try {
persist();
            }
            catch (ePh) {
                if (typeof safeCatch === "function")
safeCatch(ePh, "persist");
            }
        }
        runFlushHooks();
    });
}

export function persistKeys() {

    if (!_loaded) return;
    try {
        
        if (supabaseReady()) {
            
            try { localStorage.removeItem(keysKey()); } catch { /* noop */ }
            return;
        }

        const state: AppStateShape = S;

        if (!(((state.prefs as { saveKeys?: unknown } | null | undefined) || {}).saveKeys))
            return;
localStorage.setItem(keysKey(), JSON.stringify(state.aiKeys));
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'persistKeys');
        if (typeof toast === 'function')
toast('No se pudo guardar claves AI (quota)', 'warn');
        if (global.__DEV__)
console.warn('[persistKeys]', e);
    }
}

interface _MigTerm { msgs?: unknown; chats?: unknown; artifacts?: unknown; skills?: unknown }
interface _MigState {
schemaVersion?: unknown;
term?: _MigTerm | null;
radar?: { recentZones?: unknown; tool?: unknown; zone?: unknown; source?: unknown; depth?: unknown; lastAdded?: unknown } | null;
smm?: { providers?: unknown } | null;
inbox?: unknown;
tasks?: unknown;
pipeApprovals?: unknown;
prefs?: { saveKeys?: unknown } | null;

webSkill?: { ids?: unknown; id?: string } | null;
webMulti?: { models?: unknown } | null;
chat?: { learning?: { entries?: unknown } } | null;
smspool?: { orders?: unknown } | null;
bots?: { list?: unknown } | null;
cal?: { events?: unknown } | null;
admin?: { features?: unknown; catalog?: unknown; globalKeys?: unknown; limits?: unknown } | null;
taller?: { pack?: unknown; biz?: unknown; hist?: unknown; step?: unknown; catFilter?: unknown; lang?: unknown; tone?: unknown } | null;

    [k: string]: unknown;
}
export function upgradeState(d?: unknown): _MigState {
    const s = d as _MigState;
    if (!s || typeof s !== 'object')
        return s || {};

    const _sv = s.schemaVersion || 0;
    let v: number;
    if (typeof _sv === 'number') v = _sv;
    else if (typeof _sv === 'string' && _sv !== '' && !Number.isNaN(Number(_sv))) v = Number(_sv);
    else if (typeof _sv === 'boolean' || Array.isArray(_sv)) v = Number(_sv);
    else v = NaN;

    if (v > 9)
v = 9;
    if (s.term && typeof s.term === 'object') {
        if (!Array.isArray(s.term.msgs))
s.term.msgs = [];
        if (!Array.isArray(s.term.chats))
s.term.chats = [];
        if (!Array.isArray(s.term.artifacts))
s.term.artifacts = [];
    }
    if (v < 8) {
s.schemaVersion = 8;
        if (s.radar && !Array.isArray(s.radar.recentZones))
s.radar.recentZones = s.radar.recentZones || [];
        if (s.smm && !Array.isArray(s.smm.providers))
s.smm.providers = s.smm.providers || [];
    }
    if (v < 9) {
s.schemaVersion = 9;
        if (!s.inbox)
s.inbox = [];
        if (!s.tasks)
s.tasks = [];
        if (!s.pipeApprovals)
s.pipeApprovals = [];
    }
    return s;
}

export function load(source?: unknown) {

setPersistLoaded();

    let d = source === undefined ? null : upgradeState(source);
    
    let sbLoad = false;
    try {
sbLoad = supabaseReady();
    } catch { sbLoad = false; }
    const readLocal = source === undefined && !sbLoad;
    try {
        const r0 = readLocal ? localStorage.getItem(stateKey()) : null;
        if (r0)
d = upgradeState(JSON.parse(r0));
    }
    catch (e0) {
safeCatch(e0, "persist");
    }
    try {
        const k = readLocal ? localStorage.getItem(keysKey()) : null;
        if (k) {
            if (d && d.prefs && d.prefs.saveKeys === false) {
                try {
localStorage.removeItem(keysKey());
                }
                catch (eDel) {
safeCatch(eDel, "persist");
                }
            }
            else {
setAiKeysSlice(JSON.parse(k) || {});
            }
        }
    }
    catch (e) {
safeCatch(e, "persist");
    }
    try {
        const r = source === undefined ? (readLocal ? localStorage.getItem(stateKey()) : null) : JSON.stringify(source);
        if (!r) {

            { const f = resolveAct('ensureAdminCatalog'); if (typeof f === 'function') f(); }
            return;
        }
        if (!d)
d = upgradeState(JSON.parse(r));

        if (!d || typeof d !== 'object') {

            { const f = resolveAct('ensureAdminCatalog'); if (typeof f === 'function') f(); }
            return;
        }
validateSnapshot(d);
        if (!Array.isArray(d.biz))
d.biz = [];

        const state: AppStateShape = S;
        if (d.aiKeys && typeof d.aiKeys === 'object') setAiKeysSlice(Object.fromEntries(Object.entries(d.aiKeys).filter((entry): entry is [string, string] => typeof entry[1] === 'string')));
        if (d.term) {
setTermSlice(Object.assign(getTerm(), d.term, {
busy: false,
abort: false,
pendingFiles: [],
chats: d.term.chats || [],
artifacts: d.term.artifacts || [],
skills: Array.isArray(d.term.skills) ? d.term.skills : [],
            }));
        }

Object.assign(S as unknown as Record<string, unknown>, {
biz: d.biz,
prospectos: d.prospectos,
goal: d.goal || (syncGoalFromS(), getGoal()),
pack: setPackSlice((d.pack || []) as Pack),
outbox: d.outbox || [],
w: setWSlice(Object.assign(getW(), d.w || {})),
leadsMo: d.leadsMo || 120,
market: d.market || 'ALL',
mapQuery: d.mapQuery || '',
protoSel: d.protoSel || null,
packBiz: d.packBiz || null,
propBiz: d.propBiz || null,
anaSel: d.anaSel || null,
deliveryBiz: d.deliveryBiz || null,
routing: d.routing || {},
mpickPrefs: Object.assign({ work: 'all', tier: 'all', brand: '', defaults: {} }, d.mpickPrefs || {}),
prefs: Object.assign({ saveKeys: false }, d.prefs || {}),
smm: setSmmSlice(Object.assign(getSmm(), d.smm || {})),
smspool: setSmspoolSlice(Object.assign({ key: '', balance: null, countries: [], services: [], orders: [] }, getSmspool(), d.smspool || {}, { orders: (((d.smspool && d.smspool.orders) || []) as unknown[]) })),
conn: replaceConnSlice(Object.assign({}, getConn(), d.conn || {})),
geminiQuota: d.geminiQuota || {},
ui: Object.assign({ topbarCompact: true, lang: 'es' }, d.ui || {}),
chain: d.chain || null,
hubMode: d.hubMode || 'marketing',
mistralQuota: d.mistralQuota || {},
customCities: setCustomCitiesSlice((d.customCities || getCustomCities()) as CustomCity[]),
hubCache: d.hubCache || (syncHubCacheFromS(), getHubCache()) || {},
        });
        if (d.chat && d.chat.learning && Array.isArray(d.chat.learning.entries)) {
setChatSlice({ learning: { version: 1, entries: d.chat.learning.entries } });
        }
        if (d.radar && typeof d.radar === 'object') {
setRadarSlice(Object.assign(getRadar(), d.radar, {
tool: d.radar.tool || 'places',
zone: d.radar.zone || '',
source: d.radar.source || 'auto',
depth: d.radar.depth || 10,
lastAdded: Array.isArray(d.radar.lastAdded) ? d.radar.lastAdded : [],
recentZones: Array.isArray(d.radar.recentZones) ? d.radar.recentZones : [],
scanning: false,
stop: false,
            }));
        }
        if (d.taller && typeof d.taller === 'object') {
setTallerSlice(Object.assign({ pack: null, biz: null, hist: [], step: 1, catFilter: [], lang: 'auto', tone: 'profesional' }, getTaller(), {
pack: d.taller.pack != null ? d.taller.pack : null,
biz: d.taller.biz != null ? d.taller.biz : null,
hist: Array.isArray(d.taller.hist) ? d.taller.hist : [],
step: d.taller.step == null ? 1 : d.taller.step,
catFilter: Array.isArray(d.taller.catFilter) ? d.taller.catFilter : [],
lang: d.taller.lang || 'auto',
tone: d.taller.tone || 'profesional'
            }));
        }
        else if (!getTaller() || !Object.keys(getTaller()).length) {
setTallerSlice({ pack: null, biz: null, hist: [], step: 1, catFilter: [], lang: 'auto', tone: 'profesional' });
        }
setAwsSlice(Object.assign(getAws(), d.aws || {}));
syncConnFromS();
setConnSlice({
geoOpenMeteo: getConn().geoOpenMeteo === true,
geoNominatim: getConn().geoNominatim === true,
geoPlaces: getConn().geoPlaces === true,
        });

        const adminKeys = (state.admin as { globalKeys?: { googlePlaces?: unknown } } | null | undefined)?.globalKeys;
        const placesKeyOk = !!(getConn().google && String(getConn().google).trim()) ||
            !!(adminKeys && adminKeys.googlePlaces);
        
        if (getConn().geoPlaces && !placesKeyOk && !supabaseReady())
setConnSlice({ geoPlaces: false });
        if (d.serv)
setServSlice(Object.assign(getServ(), d.serv, { running: false, stop: false, log: [] }));
        if (d.auto)
setAutoSlice(Object.assign(getAuto(), d.auto, { timer: null, running: false }));
        if (d.voice)
setVoiceSlice(Object.assign(getVoice(), d.voice, { lastBlob: null, lastUrl: '' }));
        if (Array.isArray(d.users) && d.users.length)
setUsersSlice(d.users);
setPipeApprovalsSlice(Array.isArray(d.pipeApprovals) ? d.pipeApprovals : getPipeApprovals());
setTasksSlice(Array.isArray(d.tasks) ? d.tasks : getTasks());
        const _ws = Object.assign({ ids: ['frontend-design'], brief: '', repoUrl: '' }, d.webSkill || {});
        if (!Array.isArray(_ws.ids) || !_ws.ids.length)
_ws.ids = [_ws.id || 'frontend-design'];
setWebSkillSlice(_ws);
        const _wm = Object.assign({ models: [], synth: '', count: 4 }, d.webMulti || {});
        if (!Array.isArray(_wm.models))
_wm.models = [];
setWebMultiSlice(_wm);
setWebGenModeSlice(d.webGenMode === 'pro' ? 'pro' : 'standard');
        if (d.auth)
setAuthSlice(Object.assign(getAuth(), d.auth, { loggedIn: false }));
setAuthSlice({ ...getAuth(), loggedIn: false });
        if (d.apps)
setAppsSlice(Object.assign(getApps(), d.apps));
        if (Array.isArray(d.campaigns))
setCampaignsSlice(d.campaigns);
        if (d.campFilter)
setCampFilterSlice(d.campFilter);
        if (d.bots)
setBotsSlice(Object.assign({ list: [], activeId: null, testMsgs: [] }, d.bots, {
list: ((d.bots.list || []) as unknown[]).slice(),
            }));
        if (d.cal)
setCalSlice(Object.assign({ ym: null, day: null, events: [] }, d.cal, {
events: Array.isArray(d.cal.events) ? d.cal.events : [],
            }));
        if (d.userNotes && typeof d.userNotes === 'object')
setUserNotesSlice(d.userNotes as UserNotes);
        if (Array.isArray(d.teamChat))
setTeamChatSlice(d.teamChat);
        if (d.scanners)
setScannersSlice(Object.assign({ tab: 'gbp', results: [], busy: false }, d.scanners, { busy: false }));
        
        if (d.score && typeof d.score === 'object')
setScoreSlice(d.score as Record<string, unknown>);
        if (Array.isArray(d.clfResults))
setClfResultsSlice(d.clfResults);
        if (Array.isArray(d.tasks))
setTasksSlice(d.tasks);
        if (Array.isArray(d.pipeApprovals))
setPipeApprovalsSlice(d.pipeApprovals);
        if (Array.isArray(d.inbox))
setInboxSlice(d.inbox);
        if (d.agendaTab)
setAgendaTabSlice(d.agendaTab);
        if (d.workMode)
setWorkModeSlice(d.workMode);
        if (d.admin) {
setAdminSlice(Object.assign(getAdmin(), d.admin, {
features: Object.assign({}, getAdmin().features, d.admin.features || {}),
catalog: Object.assign({}, getAdmin().catalog, d.admin.catalog || {}),
globalKeys: Object.assign({}, getAdmin().globalKeys, d.admin.globalKeys || {}),
limits: Object.assign({}, getAdmin().limits, d.admin.limits || {}),
            }));
        }

        { const f = resolveAct('ensureAdminCatalog'); if (typeof f === 'function') f(); }
        if (!(state.users || []).some(function (u?: UserItem) {
            return u && u.id === ((state.auth as { userId?: unknown } | null | undefined) || {}).userId && u.active !== false;
        })) {
setAuthSlice({ userId: null, loggedIn: false });
        }

        try {
syncCampFilterFromS();
syncAgendaTabFromS();
syncHubModeFromS();
syncMarketFromS();
syncUiFromS();
syncWorkModeFromS();
syncMapQueryFromS();
syncLeadsMoFromS();
syncProtoSelFromS();
syncAnaSelFromS();
syncPackBizFromS();
syncPropBizFromS();
syncMpickPrefsFromS();
syncPipeFilterFromS();
syncMapSelectedFromS();
syncHubCacheFromS();
syncMistralQuotaFromS();
syncGeminiQuotaFromS();
syncBizFromS();
syncProspectosFromS();
syncAutoFromS();
syncAppsFromS();
syncCustomCitiesFromS();
syncWebGenAbortFromS();
syncWebGenModeFromS();
syncWebSkillFromS();
syncWebMultiFromS();
syncPackFromS();
syncAdminFromS();
syncConnFromS();
syncTallerFromS();
syncRadarFromS();
syncServFromS();
syncCalFromS();
syncDeliveryBizFromS();
syncUserNotesFromS();
syncTeamChatFromS();
syncGoalFromS();
syncTasksFromS();
syncOutboxFromS();
syncInboxFromS();
syncAuthFromS();
syncRoutingFromS();
syncPipeApprovalsFromS();
syncSmspoolFromS();
syncUsersFromS();
syncCampaignsFromS();
syncTermFromS();
syncOfferFromS();
syncWFromS();
syncWeekFromS();
syncChatFromS();
syncVoiceFromS();
syncBotsFromS();
syncScannersFromS();
syncMediaFromS();
syncAiKeysFromS();
syncAwsFromS();
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'persist:load-sync');
            if (source !== undefined) throw e;
        }

    }
    catch (e) {
setPersistLoaded(false);
        if (source !== undefined) throw e;
toast('La copia local no se pudo cargar. Guardado bloqueado para conservarla; restaura un backup válido.', 'warn');
safeCatch(e, 'persist:load');

        { const f = resolveAct('ensureAdminCatalog'); if (typeof f === 'function') f(); }

    }
}

export function storeGet(k: string, fb?: string | null) {
    try {
        const v = localStorage.getItem(k);
        return v === null || v === undefined ? fb : v;
    }
    catch {
        return fb;
    }
}
export function storeSet(k: string, v: string) {
    try {
localStorage.setItem(k, v);
    }
    catch { /* */ }
}
export function storeDel(k: string) {
    try {
localStorage.removeItem(k);
    }
    catch { /* */ }
}

export { };
