import type { AppStateShape } from '../store/types';
import { S } from '../core/state';
import { redactSmm, redactConn, redactAws, redactAdmin, redactUsers } from '../domains/io/redact';
import { resolveAct } from './events';
import { getAiKeys } from '../store/slices/aiKeys';
import { getRadar } from '../store/slices/radar';
import { getConn } from '../store/slices/conn';
import { getTaller } from '../store/slices/taller';
import { getAdmin } from '../store/slices/admin';
import { getCustomCities } from '../store/slices/commerce';
import { getApps } from '../store/slices/appstate';
import { getSmm } from '../store/slices/misc';
import { getAuto } from '../store/slices/auto';
import { getServ } from '../store/slices/serv';
import { getCal } from '../store/slices/cal';
import { getOffer } from '../store/slices/offer';
import { getW } from '../store/slices/w';
import { getWeek } from '../store/slices/week';
import { getChat } from '../store/slices/chat';
import { getVoice } from '../store/slices/voice';
import { getBots } from '../store/slices/bots';
import { getScanners } from '../store/slices/scanners';
import { getScore } from '../store/slices/score';
import { getClfResults } from '../store/slices/misc-keys';
import { getAws } from '../store/slices/aws';
import { getDeliveryBiz } from '../store/slices/deliveryBiz';
import { getUserNotes } from '../store/slices/userNotes';
import { getTeamChat } from '../store/slices/teamChat';
import { getGoal } from '../store/slices/goal';
import { getTasks } from '../store/slices/tasks';
import { getOutbox } from '../store/slices/outbox';
import { getInbox } from '../store/slices/inbox';
import { getAuth } from '../store/slices/auth';
import { getRouting } from '../store/slices/routing';
import { getPipeApprovals } from '../store/slices/pipeApprovals';
import { getSmspool } from '../store/slices/smspool';
import { getTerm } from '../store/slices/term';
import type { ChatMsg } from '../store/slices/term';

import { syncAllSlicesFromS } from '../store/slices/index';
import { getBiz } from '../store/slices/biz';
import { getProspectos } from '../store/slices/prospectos';
import { getLeadsMo } from '../store/slices/leadsMo';
import { getMapCountry } from '../store/slices/mapCountry';
import { getMapQuery } from '../store/slices/mapQuery';
import { getProtoSel } from '../store/slices/protoSel';
import { getPackBiz } from '../store/slices/packBiz';
import { getPropBiz } from '../store/slices/propBiz';
import { getAnaSel } from '../store/slices/anaSel';
import { getMpickPrefs } from '../store/slices/mpickPrefs';
import { getCampaigns } from '../store/slices/campaigns';
import { getCampFilter } from '../store/slices/campFilter';
import { getAgendaTab } from '../store/slices/agendaTab';
import { getWorkMode } from '../store/slices/workMode';
import { getGeminiQuota, getMistralQuota, getHubCache } from '../store/slices/sysstate';
import { getUi } from '../store/slices/ui';
import { getChain } from '../store/slices/appstate';
import { getHubMode } from '../store/slices/hubMode';
import { getUsers } from '../store/slices/users';
import { getWebSkill, getWebMulti, getWebGenMode } from '../store/slices/websGen';
import { getPack } from '../store/slices/pack';
import { safeCatch, mirrorS } from './utils';

export let _loaded = false;
export function setPersistLoaded(loaded = true): void {
_loaded = loaded;
}
export const LEARN_CAP = 200;

export function serializeState(opts?: { withSecrets?: boolean; forBackup?: boolean; forPersist?: boolean }) {
opts = opts || {};
    let withSecrets = opts.withSecrets !== false; 
    if (opts.forBackup)
withSecrets = !!opts.withSecrets;

    const gS: AppStateShape = S;

    if (!_loaded) return null;

syncAllSlicesFromS();

    { const f = resolveAct('ensureAdminCatalog'); if (typeof f === 'function') { try { f(); } catch (eA) { if (typeof safeCatch === "function") safeCatch(eA, "persist"); } } }
    const autoS = getAuto();
    const a = Object.assign({}, autoS || {}, { timer: null, running: false });
    const servS = getServ();
    const sv = Object.assign({}, servS || {}, { running: false, stop: false, log: [] });
    const voiceS = getVoice();
    const vo = {
provider: voiceS?.provider,
voiceId: voiceS?.voiceId
    };
    const smspoolS = getSmspool();
    const smspool = (function () {
        type Pool = { key?: unknown; balance?: unknown; countries?: unknown; services?: unknown; orders?: unknown[] };
        let s = (smspoolS || { key: '', balance: null, countries: [], services: [], orders: [] }) as Pool;
        if (!withSecrets && s.key)
s = Object.assign({}, s, { key: '' });
        return s;
    })();
    let smmObj: unknown = getSmm();
    let connObj: unknown = getConn();
    let awsObj: unknown = getAws();
    let usersObj: unknown = getUsers();
    let adminObj: unknown = getAdmin();
    if (!withSecrets) {
        if (typeof redactSmm === 'function')
smmObj = redactSmm(getSmm() as Record<string, unknown> | null | undefined);
        if (typeof redactConn === 'function')
connObj = redactConn(getConn() as Record<string, unknown> | null | undefined);
        if (typeof redactAws === 'function')
awsObj = redactAws(getAws() as unknown as Record<string, unknown> | null | undefined);
        if (typeof redactUsers === 'function')
usersObj = redactUsers(getUsers());
        if (typeof redactAdmin === 'function')
adminObj = redactAdmin(getAdmin() as Record<string, unknown> | null | undefined);
    }

    const term = getTerm() as {
model?: unknown; msgs?: ChatMsg[]; chats?: unknown[]; chatId?: unknown;
project?: unknown; artifacts?: unknown[]; effort?: unknown; skills?: unknown[];
mode?: unknown;
    } | null | undefined;
    const payload: Record<string, unknown> = {
schemaVersion: 9,
version: 9,
exportedAt: new Date().toISOString(),
secretsIncluded: !!withSecrets,
term: {
model: term && term.model,
msgs: (term && term.msgs) || [],
chats: ((term && term.chats) || []),
chatId: (term && term.chatId) || null,
project: (term && term.project) || 'ventas',
artifacts: ((term && term.artifacts) || []),
effort: (term && term.effort) || 'medium',
skills: (term && term.skills) || [],
mode: (term && term.mode) || 'agency'
        },
chat: (function () {
            const ch = getChat() as { learning?: { entries?: unknown[] } } | null | undefined;
            return (ch && ch.learning && Array.isArray(ch.learning.entries))
? { learning: { version: 1, entries: ch.learning.entries } }
: null;
        })(),
biz: getBiz() || [],
prospectos: getProspectos() || [],
goal: getGoal(),
pack: getPack(),
outbox: (function () { const o = getOutbox(); return Array.isArray(o) ? o : o; })(),
inbox: (function () { const i = getInbox(); return Array.isArray(i) ? i : (i || []); })(),
w: getW(),
leadsMo: getLeadsMo(),
market: 'ALL',
mapCountry: getMapCountry() || 'ALL',

mapQuery: getMapQuery() || '',
protoSel: getProtoSel() || null,
packBiz: getPackBiz() || null,
propBiz: getPropBiz() || null,
anaSel: getAnaSel() || null,
deliveryBiz: getDeliveryBiz() || null,
routing: getRouting(),
mpickPrefs: getMpickPrefs() || {},
auto: a,
smm: smmObj,
smspool: smspool,
conn: connObj,
aws: awsObj,
serv: sv,
voice: vo,
auth: (function () { const au = getAuth(); return au
? Object.assign({}, au, { loggedIn: false })
: au; })(),
users: usersObj,
pipeApprovals: getPipeApprovals() || [],
tasks: (function () { const t = getTasks(); return Array.isArray(t) ? t : []; })(),
webSkill: getWebSkill() || { ids: ['frontend-design'], brief: '', repoUrl: '' },
webMulti: getWebMulti() || { models: [], synth: '', count: 4 },
webGenMode: getWebGenMode() || 'standard',
admin: adminObj,
apps: getApps(),
campaigns: getCampaigns() || [],
campFilter: getCampFilter() || 'all',
bots: getBots() || { list: [], activeId: null, testMsgs: [] },
scanners: (function () {
            const sc = getScanners() as { results?: unknown; cache?: unknown } | null | undefined;
            const base = sc
? Object.assign({}, sc, {
results: Array.isArray(sc.results) ? (sc.results as unknown[]) : [],
busy: false
            })
: { tab: 'gbp', results: [], busy: false };
            
            const cache = (sc && (sc as { cache?: unknown }).cache) || {};
            const sane: Record<string, unknown[]> = {};
            let n = 0;
            for (const k of Object.keys(cache as Record<string, unknown>)) {
              if (n >= 12) break;
              const arr = (cache as Record<string, unknown>)[k];
              if (Array.isArray(arr) && arr.length) { sane[k] = (arr as unknown[]).slice(0, 120); n++; }
            }
            return Object.assign({}, base, { cache: sane });
        })(),

score: (function () {
            const sc = getScore() as { models?: unknown; nModels?: unknown; last?: { results?: unknown; consensus?: unknown; bizIndex?: unknown; at?: unknown; ctx?: unknown } | null } | null | undefined;
            if (!sc || typeof sc !== 'object') return { models: [] };
            const last = (sc as { last?: { results?: unknown; consensus?: unknown; bizIndex?: unknown; at?: unknown; ctx?: unknown } }).last;
            const results = last && Array.isArray(last.results) ? (last.results as unknown[]).slice(0, 24) : [];
            
            return {
models: Array.isArray(sc.models) ? (sc.models as unknown[]).slice(0, 32) : [],
nModels: typeof sc.nModels === 'number' ? sc.nModels : 0,
last: results.length ? {
results: results,
consensus: typeof last!.consensus === 'number' ? last!.consensus : (last!.consensus == null ? null : Number(last!.consensus) || null),
bizIndex: typeof last!.bizIndex === 'number' ? last!.bizIndex : null,
at: typeof last!.at === 'number' ? last!.at : Date.now(),
ctx: typeof last!.ctx === 'string' ? last!.ctx.slice(0, 80) : ''
                } : null
            };
        })(),
clfResults: (function () {
            const arr = getClfResults();
            return Array.isArray(arr) ? arr.slice(0, 300) : [];
        })(),
cal: getCal() || { ym: null, day: null, events: [] },
userNotes: getUserNotes() || {},
teamChat: (function () { const tc = getTeamChat(); return Array.isArray(tc) ? tc : []; })(),
agendaTab: getAgendaTab() || 'hoy',
workMode: getWorkMode() || 'full',
week: getWeek() || null,
offer: getOffer() || null,
geminiQuota: getGeminiQuota() || {},
ui: getUi() || {},
chain: getChain() || null,
hubMode: getHubMode() || 'marketing',
mistralQuota: getMistralQuota() || {},
customCities: getCustomCities() || [],
hubCache: getHubCache() || {},
radar: (function () {
            const rd = getRadar() as {
tool?: unknown; zone?: unknown; source?: unknown; depth?: unknown;
recentZones?: unknown; lastAdded?: unknown;
            } | null | undefined;
            return rd
? {
tool: rd.tool || 'places',
zone: rd.zone || '',
source: rd.source || 'auto',
depth: rd.depth || 10,
recentZones: rd.recentZones || [],
lastAdded: Array.isArray(rd.lastAdded) ? (rd.lastAdded as unknown[]) : []
            }
: { tool: 'places', zone: '', source: 'auto', depth: 10, lastAdded: [] };
        })(),
taller: (function () {
            const th = (getTaller() || {}) as {
hist?: unknown; pack?: unknown; biz?: unknown; step?: unknown;
catFilter?: unknown; lang?: unknown; tone?: unknown;
            };
            const hist = Array.isArray(th.hist) ? (th.hist as unknown[]) : [];
            return {
pack: th.pack || null,
biz: th.biz || null,
hist: hist,
step: th.step == null ? 1 : th.step,
catFilter: Array.isArray(th.catFilter) ? th.catFilter : [],
lang: th.lang || 'auto',
tone: th.tone || 'profesional'
            };
        })()
    };
    if (withSecrets) {
payload.aiKeys = getAiKeys() || {};
    }
    else {
payload.aiKeys = {};
    }

payload.prefs = { saveKeys: !!(((gS.prefs as { saveKeys?: unknown } | null | undefined) || {}).saveKeys) };
    
    try {
      const raw = ((gS.prefs as { modelFavs?: unknown } | null | undefined) || {}).modelFavs;
      if (Array.isArray(raw)) {
        const favs: string[] = [];
        for (const v of raw) {
          const s = String(v || '').trim().slice(0, 160);
          if (s && favs.indexOf(s) < 0) favs.push(s);
          if (favs.length >= 24) break;
        }
        (payload.prefs as { modelFavs?: string[] }).modelFavs = favs;
      }
    } catch { /* sin favs: no viajan */ }
    return payload;
}

export function setSaveKeysOptIn(on: boolean): boolean {
  try {

    const st: AppStateShape = S;
    const prefs = (st.prefs as { saveKeys?: unknown } | null | undefined) || {};
prefs.saveKeys = !!on;
st.prefs = prefs;
    return !!on;
  } catch {
    return !!on;
  }
}

export function saveKeysOptIn(): boolean {
  try {
    return !!((mirrorS() as { prefs?: { saveKeys?: unknown } } | null)?.prefs?.saveKeys);
  } catch {
    return false;
  }
}
