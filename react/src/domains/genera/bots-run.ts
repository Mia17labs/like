import type { ActName } from '../../lib/actNames';
import { getBots, setBotsSlice, syncBotsFromS } from '../../store/slices/bots';
import type { StoredBot } from '../../store/slices/bots';
import type { TestMsg } from '../../store/slices/bots';
import { getTerm, syncTermFromS } from '../../store/slices/term';
import { pushBizSlice } from '../../store/slices/biz';
import { botsLocalReply } from './botslogic';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';

import { resolveAct } from '../../lib/events';
function viewFn(name: ActName) {
  try {
    const r = resolveAct(name);

    if (typeof r === 'function') return r;
  } catch { /* sin vista: se omite el render */ }
  return null;
}
import { callAIData as callAIDirect } from './ai-run';



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function bots() {
  try {
syncBotsFromS();
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
  try {
    return getBots() || { list: [], activeId: null, testMsgs: [] };
  } catch (e) {
safeCatchDirect(e, 'bots');
    return { list: [], activeId: null, testMsgs: [] };
  }
}

export function botsUidData(): string {
  return 'bot-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function botsActiveData() {
  const st = bots();
  return (st.list || []).find(function (b?) {
    return b && b.id === st.activeId;
  }) || null;
}

export function botsNewData() {
bots();
  let model = 'puter-auto';
  try {
syncTermFromS();
model = (getTerm()?.model as string) || 'puter-auto';
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
  const b = {
id: botsUidData(),
name: 'Nuevo bot',
sector: 'Negocio local',
lang: 'es',
model: model,
welcome: '¡Hola! ¿En qué puedo ayudarte?',
system: 'Eres un asistente virtual de un negocio local. Responde breve y amable, pide teléfono para continuar. PROHIBIDO inventar horarios, precios, disponibilidad o datos del negocio: si no lo sabes, di que el equipo lo confirmará.',
tone: 'cercano',
status: 'draft',
captureLead: true,
hours: '24',
escalate: 'hablar con persona,reclamación,urgente',
faqs: 'horario | Consulta nuestros horarios en la web\nprecio | Te paso información si me dejas tu teléfono',
rules: [{
id: 1,
trigger: 'cita',
action: 'reply',
value: 'Puedo ayudarte a reservar. ¿Qué día te viene mejor?' }],
channels: { web: true, wa: false, tg: false },
updated: Date.now() };
  try {
    const st = bots();
setBotsSlice({ list: [b, ...(st.list || [])], activeId: b.id, testMsgs: [] });
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
persistNow();
  try {
    { const f = viewFn('renderBots'); if (f) f(); }
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
toastDirect('Bot creado');
  return b;
}

export function botsSelectData(id: string): void {
bots();
  try {
setBotsSlice({ activeId: id, testMsgs: [] });
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
persistNow();
  try {
    { const f = viewFn('renderBots'); if (f) f(); }
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
}

export function botsDeleteData(): boolean {
  const b = botsActiveData();
  if (!b) return false;
  const bl = (bots().list || []).filter(function (x?) {
    return x && x.id !== b.id;
  });
  try {
setBotsSlice({ list: bl, activeId: bl[0] ? bl[0].id : null });
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
persistNow();
  try {
    { const f = viewFn('renderBots'); if (f) f(); }
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
toastDirect('Bot eliminado');
  return true;
}

export function botsDuplicateData() {
  const b = botsActiveData();
  if (!b) return null;
  const c = JSON.parse(JSON.stringify(b));
c.id = botsUidData();
c.name = b.name + ' (copia)';
c.status = 'draft';
c.updated = Date.now();
  try {
    const st = bots();
setBotsSlice({ list: [c, ...(st.list || [])], activeId: c.id });
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
persistNow();
  try {
    { const f = viewFn('renderBots'); if (f) f(); }
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
toastDirect('Bot duplicado');
  return c;
}

export interface BotsFields {
name?: string;
sector?: string;
lang?: string;
welcome?: string;
system?: string;
tone?: string;
status?: string;
captureLead?: boolean;
hours?: string;
escalate?: string;
faqs?: string;
channels?: { web?: boolean; wa?: boolean; tg?: boolean };
model?: string;
rules?: { id?: number; trigger?: string; action?: string; value?: string }[];
}

export interface BotsEditable extends BotsFields {
id?: string | number;
updated?: number;
}

export function botsApplyFormData(b: BotsEditable | null, f?: BotsFields) {
  if (!b) return b;
  const F = f || {};
b.name = String(F.name ?? b.name).trim() || b.name;
b.sector = String(F.sector ?? '').trim();
b.lang = F.lang || 'es';
b.welcome = F.welcome ?? '';
b.system = F.system ?? '';
b.tone = F.tone || 'cercano';
b.status = F.status || 'draft';
b.captureLead = F.captureLead === true;
b.hours = F.hours || '24';
b.escalate = F.escalate ?? '';
b.faqs = F.faqs ?? '';
b.channels = {
web: !!(F.channels && F.channels.web),
wa: !!(F.channels && F.channels.wa),
tg: !!(F.channels && F.channels.tg) };
  if (F.model) b.model = F.model;
b.rules = [];
  (F.rules || []).forEach(function (r?, i?: number) {
    if (r && String(r.trigger || '').trim())
      (b.rules || []).push({ id: (i ?? 0) + 1, trigger: String(r.trigger).trim(), action: r.action || 'reply', value: r.value || '' });
  });
b.updated = Date.now();
  return b;
}

export function botsSaveData(f?: BotsFields): boolean {
  const b = botsActiveData();
  if (!b) {
toastDirect('No hay bot seleccionado', 'warn');
    return false;
  }
botsApplyFormData(b, f);
  try {
    const st = bots();
setBotsSlice({ list: ((st.list || []).map((x?) => (x && x.id === b.id ? b : x)) as StoredBot[]) });
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
persistNow();
  try {
    { const f = viewFn('renderBotsList'); if (f) f(); }

  } catch (e) {
safeCatchDirect(e, 'bots');
  }
toastDirect('Bot guardado');
  return true;
}

export async function botsTestSendData(text: string): Promise<boolean> {
  const b = botsActiveData();
  if (!b) return false;
  const msg = String(text || '').trim();
  if (!msg) return false;
  const push = (role: string, t: string): void => {
    try {
      const st = bots();
setBotsSlice({ testMsgs: [...(st.testMsgs || []), { role, text: t }] });
    } catch (e) {
safeCatchDirect(e, 'bots');
    }
  };
  const render = (): void => {
    try {
      { const f = viewFn('botsRenderTest'); if (f) f(); }
    } catch (e) {
safeCatchDirect(e, 'bots');
    }
  };
push('user', msg);
render();
  let local = null;
  try {
local = botsLocalReply(b, msg);
  } catch (e) {
safeCatchDirect(e, 'bots');
  }
  if (local) {
push('bot', local.text);
render();
    if (local.leadPhone) {
      try {
pushBizSlice({
id: 'L' + Date.now(),
name: b.name + ' · lead bot',
sector: b.sector,
city: '—',
country: '',
phone: local.leadPhone,
prob: null,
stage: 'nuevo',
source: 'bot',
rating: 0,
reviews: 0 });
persistNow();
toastDirect('Lead capturado desde el bot');
      } catch (e) {
safeCatchDirect(e, 'bots');
      }
    }
    return true;
  }
push('bot', '…');
render();
  try {
    const sys = (b.system || '') + '\nTono: ' + (b.tone || 'cercano') + '. Idioma: ' + (b.lang || 'es') + '. Sector: ' + (b.sector || '') + '. PROHIBIDO inventar horarios, precios o disponibilidad: si no consta, remite al equipo.';
    let reply = '';
    try {

reply = await callAIDirect(b.model || 'puter-auto', sys, [{ role: 'user', content: msg }]);
    } catch (e0) {
      if (/sin proveedor/i.test(String(errTextH(e0)))) {
reply = 'Gracias por tu mensaje. Un agente te responderá pronto.';
      } else {
        throw e0;
      }
    }
    let tm: TestMsg[] = [];
    try {
tm = bots().testMsgs || [];
    } catch (e) {
safeCatchDirect(e, 'bots');
    }
tm = tm.slice(0, -1).concat([{ role: 'bot', text: String(reply || '').slice(0, 2000) }]);
    try {
setBotsSlice({ testMsgs: tm });
    } catch {
      /* noop */
    }
  } catch {
    let tm2: TestMsg[] = [];
    try {
tm2 = bots().testMsgs || [];
    } catch (e2) {
safeCatchDirect(e2, 'bots');
    }
tm2 = tm2.slice(0, -1).concat([{ role: 'bot', text: '(Sin modelo disponible) ' + (b.welcome || '¿En qué te ayudo?') }]);
    try {
setBotsSlice({ testMsgs: tm2 });
    } catch (e3) {
safeCatchDirect(e3, 'bots');
    }
  }
render();
  return true;
}
