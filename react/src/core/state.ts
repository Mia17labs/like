import type { AppStateShape } from '../store/types';

import { safeCatch, setMirrorSource } from '../lib/utils';
export let listeners: Array<(store?: unknown, hint?: unknown) => unknown> = [];

export let store: AppStateShape | null = null;
export const AppState = {

init: function (seed?: unknown) {
store = (seed as AppStateShape | null) || store || {};
    return store;
  },

getState: function () {
    return store;
  },

get: function (path?: string, fallback?: unknown) {
    if (!path) return store;
    const parts = String(path).split('.');
    let cur: unknown = store;
    for (let i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== 'object') return fallback;
cur = (cur as Record<string, unknown>)[parts[i]];
    }
    return cur === undefined ? fallback : cur;
  },

patch: function (partial?: Record<string, unknown>) {
    if (!store || !partial) return store;
    const st = store as unknown as Record<string, unknown>;
Object.keys(partial).forEach(function (k: string) {
st[k] = partial[k];
    });
AppState.notify(partial);
    return store;
  },

update: function (path?: string, value?: unknown) {
    const parts = String(path).split('.');
    let cur = (store || {}) as unknown as Record<string, unknown>;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object')
cur[parts[i]] = {};
cur = cur[parts[i]] as Record<string, unknown>;
    }
cur[parts[parts.length - 1]] = value;
AppState.notify({ path: path, value: value });
    return store;
  },
subscribe: function (fn?: () => void) {
    if (typeof fn !== 'function') return function () {};
listeners.push(fn);
    return function unsubscribe() {
listeners = listeners.filter(function (x) {
        return x !== fn;
      });
    };
  },
notify: function (hint?: unknown) {
listeners.forEach(function (fn) {
      try {
fn(store, hint);
      } catch (e) {
        if (typeof safeCatch === 'function') safeCatch(e, 'state');
      }
    });
  },
};

export function snapState(): AppStateShape | null {
  return S;
}
export function patchState(patch: Partial<AppStateShape>): void {
  if (patch && typeof patch === 'object') Object.assign(S, patch);
}

export {};

export const S: AppStateShape = {
puterModels: [],
media: { mode: 'image', model: '', prompt: '', busy: false, items: [] },
bots: { list: [], activeId: null, testMsgs: [], rulesView: null, testView: null },
scanners: { tab: 'gbp', results: [], busy: false, status: 'Ready', scope: 'visible' },
cal: { ym: null, day: null, events: [] },
userNotes: {},
teamChat: [],
bugReports: [],
agendaTab: 'hoy',
term: {
msgs: [],
model: 'puter-auto',
busy: false,
abort: false,
chats: [],
chatId: null,
project: 'ventas',
artifacts: [],
pendingFiles: [],
effort: 'medium',
skills: [],
mode: 'agency',
  },
view: 'connect',
market: 'ALL',
mapCountry: 'ALL',
biz: [],
goal: { target: 12000, closed: 0 },
pack: [],
packBiz: null,
propBiz: null,
propIncludeWeb: true,
variant: 'A',
outbox: [],
inbox: [],
pipeApprovals: [],
tasks: [],
webSkill: { ids: ['frontend-design'], brief: '', repoUrl: '' },
webMulti: { models: [], synth: '', count: 4 },
webGenMode: 'standard',
w: { resenas: 25, cercania: 20, ficha: 20, social: 20, demanda: 15 },
aiKeys: {},
routing: {},
mpickPrefs: { work: 'all', tier: 'all', brand: '', defaults: {} },
leadsMo: 120,
radar: {
tool: 'places',
scanning: false,
stop: false,
zone: '',
source: 'auto',
depth: 10,
lastAdded: [],
  },
mapQuery: '',
protoSel: null,
anaSel: null,
ov: [],
panelTab: 'top',
auto: {
on: false,
running: false,
timer: null,
interval: 60000,
perCycle: 5,
threshold: 70,
cycles: 0,
captured: 0,
protos: 0,
sent: 0,
ci: 0,
log: [],
  },
smm: {
url: '',
key: '',
retail: {},
providers: [],
services: [],
platFilter: 'all',
  },
conn: {
puterEnabled: true,
mistralEu: false,

geoOpenMeteo: true,
geoNominatim: true,
geoPlaces: false,
openrouter: '',
qwen: '',
google: '',
hunter: '',
iplogger: '',
anymail: '',
builtwith: '',
wappalyzer: '',
clearbit: '',
apollo: '',
emailUrl: '',
waUrl: '',
emailJsKey: '',
emailJsService: '',
emailJsTemplate: '',
tgBotToken: '',
tgDefaultChat: '',
elevenKey: '',
openaiTtsKey: '',
  },
aws: {
accessKey: '',
secretKey: '',
sessionToken: '',
region: 'eu-south-2',
models: [],
  },
serv: {
scope: 'top',
country: '',
steps: {
analizar: true,
web: true,
pack: true,
propuesta: true,
enviar: true,
    },
threshold: 70,
limit: 10,
delay: 600,
running: false,
stop: false,
lastRun: [],
lastStats: { ana: 0, web: 0, pack: 0, prop: 0 },
log: [],
  },
voice: {
provider: 'eleven',
voiceId: '21m00Tcm4TlvDq8ikWAM',
lastBlob: null,
lastUrl: '',
  },
auth: { userId: 'u-admin', backendReady: false, loggedIn: false },
campaigns: [],
campFilter: 'all',
apps: {
canva: {},
figma: {},
notion: {},
capcut: {},
meta: {},
googleDrive: {},
slack: {},
zapier: {},
googleAds: {},
tiktok: {},
  },
users: [
    {
id: 'u-admin',
name: 'Administrador',
email: 'admin@mialike.local',
role: 'admin',
active: true,
createdAt: Date.now(),
lastLogin: Date.now(),
phone: '',
zone: 'ALL',
workMode: 'full',
notes: 'Usuario local por defecto · listo para backend',
    },
  ],
admin: {
agencyName: 'MiaLike',
features: {
osint: true,
guia: true,
connect: true,
panel: true,
agenda: true,
radar: true,
analisis: true,
term: true,
media: true,
bots: true,
scanners: true,
clientes: true,
mapa: true,
score: true,
datos: true,
ia: true,
webs: true,
webbook: true,
shops: true,
smm: true,
blockchain: true,
auto: true,
servicio: true,
servicios: true,
taller: true,
propuestas: true,
campanas: true,
pipeline: true,
smspool: true,
apps: true,
users: true,
admin: true,
tools: true,
    },
catalog: {},
globalKeys: {
googlePlaces: '',
qwen: '',
openai: '',
anthropic: '',
notes: '',
    },
limits: {
maxLeads: 2000,
maxPerCycle: 20,
allowExport: true,
allowImport: true,
    },
audit: [],
  },
};

try {
setMirrorSource(S as unknown as Record<string, unknown>);
} catch {
  /* eval sin holder: mirrorS dará null */
}

const initialState = JSON.stringify(S);
export function freshState(): AppStateShape {
  return JSON.parse(initialState) as AppStateShape;
}
