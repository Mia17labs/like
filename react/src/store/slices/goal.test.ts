import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getGoal, setGoalSlice, addGoalClosed, subscribeGoal,
syncGoalFromS, __resetGoalForTests,
} from './goal';

describe('goal slice', () => {
beforeEach(() => {
seedS({});
__resetGoalForTests();
  });
it('defaults sin S', () => {
expect(getGoal()).toEqual({ target: 12000, closed: 0 });
  });
it('addClosed suma + espejo', () => {
seedS({});
expect(addGoalClosed(1460).closed).toBe(1460);
expect((mirrorS()?.goal as { closed?: unknown } | undefined)?.closed).toBe(1460);
addGoalClosed(500);
expect(getGoal().closed).toBe(1960);
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeGoal(() => { n++; });
setGoalSlice({ target: 12000, closed: 0 });
expect(mirrorS()?.goal).toEqual({ target: 12000, closed: 0 });
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ goal: { target: 12000, closed: 0 } });
addGoalClosed(100);
    let n = 0;
    const off = subscribeGoal(() => { n++; });
seedSField('goal', { target: 20000, closed: 500 });
expect(syncGoalFromS()).toEqual({ target: 20000, closed: 500 });
expect(n).toBe(1);
off();
  });
it('normaliza parciales', () => {
expect(setGoalSlice({} as any)).toEqual({ target: 12000, closed: 0 });
  });
});
