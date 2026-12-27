import { getBiz, syncBizFromS, type BizItem } from '../../store/slices/biz';
import { getPack, syncPackFromS } from '../../store/slices/pack';
import { getTasks, syncTasksFromS } from '../../store/slices/tasks';

import { getMarket } from '../../store/slices/market';

import { agendaCountData } from './agenda-run';

import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { stats as statsDirect } from '../intel/domain';
import { currentUser as currentUserDirect } from './auth-run';

function safe(e: unknown, ctx = 'panel'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

export interface TopbarBadges {
leads: number;
mrrPot: number;
pipe: number;
pack: number;
agenda: number;
mapa: number;
tasks: number;
market: string;
}

export function topbarBadges(): TopbarBadges {
syncBizFromS();
syncPackFromS();
syncTasksFromS();
  const biz: BizItem[] = (getBiz() as BizItem[]) || [];
  let leads = 0;
  let mrrPot = 0;
  try {
    const r = statsDirect() || {};
leads = r.n || 0;
mrrPot = r.mrrPot || 0;
  } catch (e) {
safe(e);
  }
  const pipe = biz.filter((b?) => b && b.stage !== 'ganado' && b.stage !== 'perdido').length;
  let pack = 0;
  try {
    const p = getPack();
pack = Array.isArray(p) ? p.length : 0;
  } catch (e) {
safe(e);
  }
  let agenda = 0;
  try {

agenda = agendaCountData() || 0;
  } catch (e) {
safe(e);
  }
  let tasks = 0;
  try {
    const u = currentUserDirect();
    const uid = u ? String(u.id || '') : '';
tasks = (getTasks() || []).filter(
      (t?) => t && t.status !== 'done' && String(t.toUserId || '') === uid,
    ).length;
  } catch (e) {
safe(e);
  }
  return { leads, mrrPot, pipe, pack, agenda, mapa: biz.length, tasks, market: getMarket() };
}
