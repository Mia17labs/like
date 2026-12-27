import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
agendaCountData, agendaEnsureData, setAgendaTabData, agendaGroups,
agendaActionData, weekEnsureData, weekBumpData, calShiftMonthData,
calGoTodayData, calSelectDayData, usersForSelect, calAddEventData,
calDeleteEventData, selectNotesUserData, saveUserNoteData,
} from '../agenda-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetUsersForTests } from '../../../store/slices/users';
import { __resetCalForTests, getCal } from '../../../store/slices/cal';
import { __resetUserNotesForTests, getUserNotes } from '../../../store/slices/userNotes';
import { __resetTeamChatForTests } from '../../../store/slices/teamChat';
import { __resetAgendaTabForTests, getAgendaTab } from '../../../store/slices/agendaTab';
import { __resetNotesUserIdForTests, getNotesUserId } from '../../../store/slices/notesUserId';
import { __resetWeekForTests, getWeek } from '../../../store/slices/week';

import { __resetGoalForTests } from '../../../store/slices/goal';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '', rating: 0, reviews: 0, stage: 'nuevo' },
  { id: 'b', name: 'Won', sector: 'Bar', city: 'C1', country: 'ES', stage: 'ganado', setup: 100 },
];
const USERS = [
  { id: 'u1', name: 'Uno', role: 'comercial', active: true },
  { id: 'u2', name: 'Dos', role: 'admin', active: false },
];

const seen = vi.hoisted(() => ({
toasts: [] as string[],
shown: [] as string[],
userImpl: null as null | (() => any),
visImpl: null as null | (() => any),
hotImpl: null as null | ((b: any) => boolean),
weekImpl: null as null | (() => string),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../auth-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, currentUser: () => (seen.userImpl ? seen.userImpl() : null) };
});
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null,
visible: () => (seen.visImpl ? seen.visImpl() : []),
  };
});
vi.mock('../bizpred', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, isHotBiz: (b: any) => (seen.hotImpl ? seen.hotImpl(b) : false) };
});
vi.mock('../hub-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, showView: (v: string) => { seen.shown.push(v); } };
});
vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, weekIdNow: () => (seen.weekImpl ? seen.weekImpl() : '') };
});

function resetAll() {
seedS({});
seen.toasts = [];
seen.shown = [];
seen.userImpl = null;
seen.visImpl = null;
seen.hotImpl = null;
seen.weekImpl = null;
__resetBizForTests(BIZ as any);
__resetUsersForTests(USERS as any);
__resetCalForTests({ ym: '', day: '', events: [] } as any);
__resetUserNotesForTests({} as any);
__resetTeamChatForTests([]);
__resetAgendaTabForTests('' as any);
__resetNotesUserIdForTests(null);
__resetWeekForTests({} as any);
__resetGoalForTests({} as any);

}

beforeEach(resetAll);

describe('ensure/count/tab', () => {
it('ensure rellena defaults (1:1)', () => {
seen.userImpl = () => ({ id: 'u1' });
agendaEnsureData();
expect(getCal().ym).toMatch(/^\d{4}-\d{2}$/);
expect(getCal().day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
expect(getAgendaTab()).toBe('hoy');
expect(getNotesUserId()).toBe('u1');
  });
it('count = due + calientes (1:1)', () => {
seen.visImpl = () => getBiz();
seen.hotImpl = (b: any) => b.id === 'a';
expect(agendaCountData()).toBe(1);
  });
it('setTab persiste el tab (1:1)', () => {
setAgendaTabData('cal');
expect(getAgendaTab()).toBe('cal');
  });
});

describe('groups/action', () => {
it('grupos prop/seg/proto/nuevos (1:1)', () => {
seen.visImpl = () => getBiz();
seen.hotImpl = () => false;
    const g = agendaGroups();
expect(g.proto.map((b: any) => b.id)).toEqual(['a']);
expect(g.nuevos).toEqual([]);
expect(g.due).toEqual([]);
expect(g.soon).toEqual([]);
  });
it('actions contactado/ganado/note (1:1)', () => {
expect(agendaActionData('zz', 'contactado')).toMatchObject({ ok: false });
expect(agendaActionData('a', 'contactado')).toMatchObject({ ok: true });
expect(getBiz()[0].stage).toBe('contactado');
expect(agendaActionData('b', 'ganado')).toMatchObject({ ok: true });
    (globalThis as any).prompt = () => ' mi nota ';
expect(agendaActionData('a', 'note')).toMatchObject({ ok: true });
expect(getBiz()[0].note).toBe('mi nota');
expect(seen.toasts.join('|')).toContain('Nota guardada');
  });
it('analisis navega (1:1)', () => {
expect(agendaActionData('a', 'analisis')).toMatchObject({ ok: true });
expect(seen.shown).toEqual(['analisis']);
  });
});

describe('week/cal', () => {
it('ensure/bump semana (1:1)', () => {
seen.weekImpl = () => '2026-W37';
    const w = weekEnsureData();
expect(w!.id).toBe('2026-W37');
weekBumpData('touch');
expect(getWeek().touches).toBe(1);
  });
it('shift/today/select día (1:1)', () => {
agendaEnsureData();
calShiftMonthData(1);
expect(getCal().ym).toMatch(/^\d{4}-\d{2}$/);
calGoTodayData();
expect(getCal().day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
calSelectDayData('2026-01-02');
expect(getCal().day).toBe('2026-01-02');
  });
it('add/del evento (1:1)', () => {
expect(calAddEventData({ title: '' })).toMatchObject({ ok: false });
expect(calAddEventData({ title: 'Llamar', time: '11:00' })).toMatchObject({ ok: true });
expect(getCal().events.length).toBe(1);
expect(getCal().events[0]).toMatchObject({ title: 'Llamar', time: '11:00' });
calDeleteEventData(getCal().events[0].id);
expect(getCal().events).toEqual([]);
  });
it('notas por usuario (1:1)', () => {
expect(usersForSelect().map((u: any) => u.id)).toEqual(['u1']);
selectNotesUserData('u1');
expect(getNotesUserId()).toBe('u1');
expect(saveUserNoteData('hola')).toMatchObject({ ok: true });
expect(getUserNotes()['u1'].text).toBe('hola');
  });
});
