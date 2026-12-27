import { MODES, safeMode, modeMeta, skillById, projectById, buildSystemPrompt } from './chatprompt';
import { SKILLS_CATALOG } from './tallerskills';
import { TERM_PROJECTS } from './termprojects';
import { getChat, setChatSlice, syncChatFromS } from '../../store/slices/chat';

import { fetchWithTimeout, safeCatch } from '../../lib/utils';

import { publishHarness } from '../../core/harness';

import { persistDebounced, storeDel, storeGet } from '../../lib/persist';

export const LEARN_KEY = 'mialike.chat.learning';
export const LEARN_MAX = 200;

export interface LearnEntry {
id?: string;
at?: number;
mode?: string;
model?: string;
project?: string;
skills?: string[];
user?: string;
assistant?: string;
feedback?: number | null;
tags?: string[];
synced?: boolean; 
}
export function learningSummary(limit?: number) {
limit = limit || 6;
    const store = readLearning();
    let rows = (store.entries || []).filter(function (e: LearnEntry) {
        return e && e.mode === 'agency';
    });
rows = rows.slice(0, limit * 2);
    const out = [];
    for (let i = 0; i < rows.length && out.length < limit; i++) {
        const e = rows[i];
        if (e.feedback === -1)
            continue;
        const u= String(e.user || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        const a= String(e.assistant || '').replace(/\s+/g, ' ').trim().slice(0, 160);
        if (!u && !a)
            continue;
out.push('- U: ' + u + (a ? ' → A: ' + a : ''));
    }
    return out.join('\n');
}

export function isAgencyMode(m?: string) {
    return safeMode(m) === 'agency';
}
export function learnStore() {

syncChatFromS();
    return getChat().learning;
}
export function readLearning() {
    let st = learnStore();
    try {

        const raw = storeGet(LEARN_KEY, null);
        if (raw) {
            const d = JSON.parse(raw);
            if (d && Array.isArray(d.entries) && d.entries.length > st.entries.length) {
setChatSlice({ learning: { version: 1, entries: d.entries.slice(0, LEARN_MAX) } });
st = getChat().learning;
            }
storeDel(LEARN_KEY);
            if (typeof persistDebounced === 'function')
persistDebounced();
        }
    }
    catch (e) {
safeCatch(e, "chat-engine");
    }
    return st;
}
export interface LearnStore {
version?: number;
entries?: LearnEntry[];
}
export function writeLearning(data?: LearnStore) {
    try {
setChatSlice({ learning: { version: 1, entries: ((data && data.entries) || []).slice(0, LEARN_MAX) } });
        if (typeof persistDebounced === 'function')
persistDebounced();
    }
    catch (e) {
safeCatch(e, "chat-engine");
    }
}

export interface TurnEntry {
id?: string;
at?: number;
mode?: string;
model?: string;
project?: string;
skills?: string[];
user?: string;
assistant?: string;
feedback?: number | null;
tags?: string[];
force?: boolean;
}
export function logTurn(entry?: TurnEntry) {
entry = entry || {};
    const mode = safeMode(entry.mode);
    if (mode !== 'agency' && !entry.force)
        return null;
    const store = readLearning();
    const row = {
id: entry.id || 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
at: entry.at || Date.now(),
mode: mode,
model: entry.model || '',
project: entry.project || '',
skills: entry.skills || [],
user: String(entry.user || '').slice(0, 800),
assistant: String(entry.assistant || '').slice(0, 2000),
feedback: entry.feedback != null ? entry.feedback : null,
tags: entry.tags || []
    };
store.entries.unshift(row);
store.entries = store.entries.slice(0, LEARN_MAX);
writeLearning(store);
    return row;
}
export function setFeedback(id?: string, feedback?: number) {
    const store = readLearning();
    for (let i = 0; i < store.entries.length; i++) {
        if (store.entries[i].id === id) {
store.entries[i].feedback = feedback;
writeLearning(store);
            return store.entries[i];
        }
    }
    return null;
}
export function exportLearning() {
    return readLearning();
}
export function clearLearning() {
writeLearning({ version: 1, entries: [] });
}

export function syncLearning(endpoint?: string, opts?: { onlyUnsynced?: boolean }) {
opts = opts || {};
    const store = readLearning();
    if (!endpoint) {
        return Promise.resolve({ ok: false, reason: 'no-endpoint', count: store.entries.length });
    }
    
    try {
        const u = new URL(String(endpoint));
        if (u.protocol !== 'https:') return Promise.resolve({ ok: false, reason: 'no-https', count: store.entries.length });
    } catch {
        return Promise.resolve({ ok: false, reason: 'bad-endpoint', count: store.entries.length });
    }
    const payload = {
version: store.version,
source: 'mialike-spa',
count: store.entries.length,
entries: opts.onlyUnsynced
? store.entries.filter(function (e) {
                return !e.synced;
            })
: store.entries
    };
    return fetchWithTimeout(endpoint, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
    })
        .then(function (r: Response) {
        return r.json().catch(function () {
            return { ok: r.ok };
        });
    })
        .then(function (res: { ok?: unknown; accepted?: unknown }) {
        if (res && (res.ok || res.accepted)) {
store.entries.forEach(function (e) {
e.synced = true;
            });
writeLearning(store);
        }
        return res;
    });
}
export function welcomeCopy(mode?: string) {
mode = safeMode(mode);
    if (mode === 'agency') {
        return {
h2: '¿Qué cerramos hoy?',
p: 'MiaLike Chat · agencia · proyectos, skills y artefactos descargables',
suggs: [
                {
label: 'Email pack ficha',
sub: '249 € · cierre rápido',
text: 'Escribe un email de prospección ofreciendo el Pack Ficha que vende a 249€'
                },
                {
label: 'Landing HTML',
sub: 'Restaurante · Milano',
text: 'Genera una landing HTML completa para un restaurante italiano en Milano'
                },
                {
label: 'Propuesta one-shot',
sub: '1 página lista para enviar',
text: 'Propuesta de 1 página: Pack Ficha que vende, 249€, entrega en 10 días'
                },
                {
label: 'Sprint lunes',
sub: 'Plan comercial 5 días',
text: 'Plan de 5 días para cerrar 8 packs ficha desde el Radar MiaLike'
                }
            ]
        };
    }
    return {
h2: 'How can I help?',
p: 'Chat IA · native model signal · no agency skills injected',
suggs: [
            {
label: 'Explain clearly',
sub: 'Any topic, step by step',
text: 'Explícame de forma clara y estructurada cómo funciona un CRM local para marketing'
            },
            {
label: 'Write code',
sub: 'HTML / JS / Python',
text: 'Escribe un ejemplo corto de HTML + CSS de una tarjeta de producto responsive'
            },
            {
label: 'Summarize',
sub: 'Long text → bullets',
text: 'Resume en 5 viñetas las ventajas de usar varios modelos de IA en un mismo producto'
            },
            {
label: 'Brainstorm',
sub: 'Ideas sin sesgo comercial',
text: 'Dame 8 ideas creativas para mejorar la UX de un chat multi-modelo'
            }
        ]
    };
}
export const api = {
MODES: MODES,
PROJECTS: TERM_PROJECTS,
SKILLS: SKILLS_CATALOG,
LEARN_KEY: LEARN_KEY,
safeMode: safeMode,
modeMeta: modeMeta,
isAgencyMode: isAgencyMode,
skillById: skillById,
projectById: projectById,
buildSystemPrompt: buildSystemPrompt,
learningSummary: learningSummary,
logTurn: logTurn,
setFeedback: setFeedback,
exportLearning: exportLearning,
clearLearning: clearLearning,
syncLearning: syncLearning,
welcomeCopy: welcomeCopy,
version: '1.1.0'
};

if (typeof document !== 'undefined') {
try {

readLearning();
document.addEventListener('DOMContentLoaded', function () {
        try {
readLearning();
            }
            catch (e2) {
safeCatch(e2, "chat-engine");
            }
        });
}
catch (e) {
safeCatch(e, "chat-engine");
}
}

publishHarness({ MiaChatEngine: api });
