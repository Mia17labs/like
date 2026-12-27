import { getCal, setCalSlice, syncCalFromS } from '../../store/slices/cal';
import { syncUserNotesFromS } from '../../store/slices/userNotes';
import { syncTeamChatFromS } from '../../store/slices/teamChat';
import { getAgendaTab, setAgendaTabSlice } from '../../store/slices/agendaTab';
import { getNotesUserId, setNotesUserIdSlice } from '../../store/slices/notesUserId';
import { getUsers, syncUsersFromS } from '../../store/slices/users';
import { getWeek, setWeekSlice, bumpWeekSlice, syncWeekFromS } from '../../store/slices/week';
import type { WeekState } from '../../store/slices/week';
import { isoDate } from './dates';
import { currentUser as currentUserDirect } from './auth-run';
import { safeCatch as safeCatchDirect, weekIdNow as weekIdNowDirect } from '../../lib/utils';

function safe(e: unknown): void {
  try {
safeCatchDirect(e, 'agenda');
  } catch {
    /* noop */
  }
}

export function agendaEnsureData(): void {
syncCalFromS();
  const cc = getCal() || ({});
  const evs = Array.isArray(cc.events) ? cc.events : [];
  let ym = cc.ym;
  let day = cc.day;
  if (!ym) {
    const n = new Date();
ym = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0');
  }
  if (!day) day = isoDate(new Date());
  try {
setCalSlice({ ym, day, events: evs });
  } catch (e) {
safe(e);
  }
syncUserNotesFromS();
syncTeamChatFromS();
  try {
    if (!getAgendaTab()) setAgendaTabSlice('hoy');
  } catch (e) {
safe(e);
  }
  try {
    if (!getNotesUserId()) {
      let u = null;
      try {
u = currentUserDirect();
      } catch (e) {
safe(e);
      }
      if (u && u.id) {
setNotesUserIdSlice(u.id);
      } else {
syncUsersFromS();
        const active = (getUsers() || []).find((x) => x && x.active !== false);
setNotesUserIdSlice(active ? active.id : null);
      }
    }
  } catch (e) {
safe(e);
  }
}

export function weekEnsureData(): WeekState | null {
  let id = '';
  try {
id = weekIdNowDirect();
  } catch (e) {
safe(e);
  }
syncWeekFromS();
  try {
    const w = getWeek() || {};
    if (!w.id || w.id !== id) setWeekSlice({ id, touches: 0, target: 30, props: 0, won: 0 });
    return getWeek();
  } catch (e) {
safe(e);
    return null;
  }
}

export function weekBumpData(kind: string): void {
weekEnsureData();
  try {
bumpWeekSlice(kind);
  } catch (e) {
safe(e);
  }
}
