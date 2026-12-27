import { followsDueData, followsUpcomingData } from './ops-data';
import { hasRealWeb, isHotBiz } from './bizpred';
import { isoDate } from './dates';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { getUsers, syncUsersFromS } from '../../store/slices/users';
import { getCal, setCalSlice } from '../../store/slices/cal';
import { setUserNoteSlice } from '../../store/slices/userNotes';

import { setAgendaTabSlice } from '../../store/slices/agendaTab';
import { getNotesUserId, setNotesUserIdSlice } from '../../store/slices/notesUserId';
import { addGoalClosed } from '../../store/slices/goal';
import { setAnaSelSlice } from '../../store/slices/anaSel';

import { goProposalForData } from '../comercial/propuesta-nav';

import { toast as toastDirect } from '../../lib/dom';
import { noteBizMove } from '../../lib/team-leads';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { esc as escDirect, eur as eurDirect } from '../../lib/dom';
import { bizById as bizByIdDirect, visible as visibleDirect } from '../intel/domain';

import { goWebsForData as goWebsForDirect } from '../genera/webs-run';
import { showView as showViewDirect } from './hub-run';
import { renderAnalisis as renderAnalisisDirect } from '../intel/intel';
import { recalc as recalcDirect } from '../intel/domain';

import { resolveAct } from '../../lib/events';
function renderTopbarDirect(): void {
  try {

    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
import { renderNavUser as renderNavUserDirect } from './misc';



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function visibleGuard(): BizItem[] {
  try {
    return visibleDirect() || [];
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
syncBizFromS();
  return getBiz() || [];
}

export function agendaCountData(): number {
  try {
    const due = followsDueData().length;
    const hot = visibleGuard().filter((b) => {
      try {
        return isHotBiz(b);
      } catch {
        return false;
      }
    }).length;
    return due + hot;
  } catch (e) {
safeCatchDirect(e, 'agenda');
    return 0;
  }
}

import { agendaEnsureData, weekEnsureData, weekBumpData } from './agenda-ensure';
export { agendaEnsureData, weekEnsureData, weekBumpData };

export function setAgendaTabData(tab?: string): void {
agendaEnsureData();
  try {
setAgendaTabSlice(tab || 'hoy');
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
persistNow();
}

export function agendaGroups(): { prop: BizItem[]; seg: BizItem[]; proto: BizItem[]; nuevos: BizItem[]; due: BizItem[]; soon: BizItem[] } {
  const due = followsDueData();
  let soon: BizItem[] = [];
  try {
soon = followsUpcomingData(48);
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
  const g: Record<string, BizItem[]> = { prop: [], seg: [], proto: [], nuevos: [] };
visibleGuard().forEach((b) => {
    let hot = false;
    try {
hot = !!isHotBiz(b);
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    if (hot) g.prop.push(b);
    else if (b.stage === 'propuesta' || b.stage === 'reunion' || b.stage === 'negociacion') g.seg.push(b);
    else if (!hasRealWeb(b) && !b.prototype && b.stage === 'nuevo') g.proto.push(b);
    else if (b.stage === 'nuevo') g.nuevos.push(b);
  });
  return { prop: g.prop, seg: g.seg, proto: g.proto, nuevos: g.nuevos, due, soon };
}

export function agendaActionData(id?: string, action?: string): { ok: boolean } {
  let b = null;
  try {
b = bizByIdDirect(id ?? '');
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
  if (!b) return { ok: false };
  const escFn = (s: unknown): string => {
    try {
      return escDirect(s);
    } catch (e) {
safeCatchDirect(e, 'agenda');
      return String(s);
    }
  };
  if (action === 'contactado') {
b.stage = 'contactado';
noteBizMove(b);
toastDirect(escFn(b.name) + ' → Contactado');
  } else if (action === 'propuesta') {
    try {

goProposalForData(id);
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    return { ok: true };
  } else if (action === 'reunion') {
b.stage = 'reunion';
noteBizMove(b);
toastDirect(escFn(b.name) + ' → Reunión');
  } else if (action === 'ganado') {
    const prev = b.stage;
b.stage = 'ganado';
noteBizMove(b);
    if (prev !== 'ganado') {
addGoalClosedGuard(b.setup || 1460);
      let eurS = '';
      try {
eurS = eurDirect(b.setup || 1460);
      } catch (e) {
safeCatchDirect(e, 'agenda');
      }
toastDirect(escFn(b.name) + ' ganado · +' + eurS);
    }
  } else if (action === 'perdido') {
b.stage = 'perdido';
noteBizMove(b);
toastDirect(escFn(b.name) + ' marcado como perdido', 'warn');
  } else if (action === 'web') {
    try {
goWebsForDirect(id);
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    return { ok: true };
  } else if (action === 'analisis') {
    try {
setAnaSelSlice(id);
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    try {
showViewDirect('analisis');
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    try {
renderAnalisisDirect();
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    return { ok: true };
  } else if (action === 'note') {
    let n = null;
    try {
      const pf = (globalThis).prompt;
      if (typeof pf === 'function') n = pf('Nota rápida para ' + b.name + (b.note ? ' (actual: ' + b.note + ')' : ''), '');
    } catch (e) {
safeCatchDirect(e, 'agenda');
    }
    if (n != null) {
b.note = String(n).trim();
toastDirect('Nota guardada');
    }
  }
persistNow();

  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
  return { ok: true };
}

function addGoalClosedGuard(n: number): void {
  try {
addGoalClosed(n);
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
}

export function calShiftMonthData(delta?: number): void {
agendaEnsureData();
  const cur = getCal() || {};
  const p= String(cur.ym || '').split('-');
  const y = parseInt(p[0], 10);
  const m = parseInt(p[1], 10) - 1 + (delta || 0);
  const d = new Date(y, m, 1);
  try {
setCalSlice({ ...cur, ym: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') });
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
persistNow();
}

export function calGoTodayData(): void {
agendaEnsureData();
  const n = new Date();
  const cur = getCal() || {};
  try {
setCalSlice({ ...cur, ym: n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0'), day: isoDate(n) });
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
persistNow();
}

export function calSelectDayData(iso: string): void {
agendaEnsureData();
  try {
setCalSlice({ ...(getCal() || {}), day: iso });
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
persistNow();
}

export function usersForSelect(): Array<{ id: string | undefined; label: string }> {
syncUsersFromS();
  return (getUsers() || [])
    .filter((u) => u && u.active !== false)
    .map((u) => ({ id: u.id, label: u.name || u.email || u.id || '' }));
}

export function calAddEventData(form?: { title?: string; time?: string; userId?: string; note?: string }): { ok: boolean } {
agendaEnsureData();
  const title = String((form && form.title) || '').trim();
  if (!title) {
toastDirect('Pon un título', 'warn');
    return { ok: false };
  }
  const cc = getCal() || {};
  try {
setCalSlice({
      ...cc,
events: [...(cc.events || []), {
id: 'ev_' + Date.now().toString(36),
date: cc.day,
time: (form && form.time) || '10:00',
title,
userId: (form && form.userId) || '',
note: String((form && form.note) || '').trim(),
createdAt: Date.now() }] });
  } catch (e) {
safeCatchDirect(e, 'agenda');
    return { ok: false };
  }
persistNow();
toastDirect('Evento guardado');
  return { ok: true };
}

export function calDeleteEventData(id?: string): void {
agendaEnsureData();
  try {
    const cc = getCal() || {};
setCalSlice({ ...cc, events: (cc.events || []).filter((e) => e && e.id !== id) });
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
persistNow();
}

export function selectNotesUserData(id: string | null): void {
  try {
setNotesUserIdSlice(id);
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
}

export function saveUserNoteData(text: string): { ok: boolean } {
agendaEnsureData();
  let uid: string | null = null;
  try {
uid = getNotesUserId();
  } catch (e) {
safeCatchDirect(e, 'agenda');
  }
  try {
setUserNoteSlice(uid as string, { text: String(text || ''), updatedAt: Date.now() });
  } catch (e) {
safeCatchDirect(e, 'agenda');
    return { ok: false };
  }
persistNow();
toastDirect('Nota guardada');
  return { ok: true };
}
