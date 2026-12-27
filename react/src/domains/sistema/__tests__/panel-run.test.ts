import { describe, expect, it, beforeEach, vi } from 'vitest';
import { topbarBadges } from '../panel-run';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetPackForTests } from '../../../store/slices/pack';
import { __resetTasksForTests } from '../../../store/slices/tasks';
import { __resetMarketForTests } from '../../../store/slices/market';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'A', stage: 'nuevo', country: 'ES' },
  { id: 'b', name: 'B', stage: 'ganado', country: 'ES' },
  { id: 'c', name: 'C', stage: 'perdido', country: 'IT' },
];

const seen = vi.hoisted(() => ({
statsImpl: null as null | (() => any),
userImpl: null as null | (() => any),
}));

vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, stats: () => (seen.statsImpl ? seen.statsImpl() : { n: 0, mrrPot: 0 }) };
});
vi.mock('../auth-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, currentUser: () => (seen.userImpl ? seen.userImpl() : null) };
});

function resetAll() {
seedS({});
seen.statsImpl = null;
seen.userImpl = null;
__resetBizForTests(BIZ as any);
__resetPackForTests(['p1', 'p2'] as any);
__resetTasksForTests([]);
__resetMarketForTests('ALL');

}

beforeEach(resetAll);

describe('topbarBadges', () => {
it('pipe/mapa/pack/market por slices; stats por guard, agenda por slices (1:1)', () => {
seen.statsImpl = () => ({ n: 7, mrrPot: 900 });

__resetBizForTests([
      { id: 'a', name: 'A', stage: 'nuevo', country: 'ES', phone: '600123456', nextFollowAt: 1 },
      { id: 'b', name: 'B', stage: 'ganado', country: 'ES' },
      { id: 'c', name: 'C', stage: 'perdido', country: 'IT' },
    ] as any);
    const b = topbarBadges();
expect(b).toMatchObject({ leads: 7, mrrPot: 900, pipe: 1, pack: 2, agenda: 2, mapa: 3, tasks: 0, market: 'ALL' });
  });
it('tasks abiertas del usuario actual (1:1)', () => {
seen.userImpl = () => ({ id: 'u1' });
__resetTasksForTests([
      { id: 't1', status: 'open', toUserId: 'u1' },
      { id: 't2', status: 'done', toUserId: 'u1' },
      { id: 't3', status: 'open', toUserId: 'u2' },
    ] as any);
expect(topbarBadges().tasks).toBe(1);
  });
it('sin guards → ceros honestos (sin S en node)', () => {
    const b = topbarBadges();
expect(b).toMatchObject({ leads: 0, mrrPot: 0, agenda: 0, tasks: 0, mapa: 3, pipe: 1 });
  });
it('market del slice (mchips)', () => {
__resetMarketForTests('ES');
expect(topbarBadges().market).toBe('ES');
  });
});
