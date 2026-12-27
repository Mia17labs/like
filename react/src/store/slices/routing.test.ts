import { describe, expect, it, beforeEach } from 'vitest';
import {
getRouting, setRoutingSlice, setRoutingTask, subscribeRouting,
syncRoutingFromS, __resetRoutingForTests,
} from './routing';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('routing slice', () => {
beforeEach(() => {
seedS({});
__resetRoutingForTests();
  });
it('default vacío sin S', () => {
expect(getRouting()).toEqual({});
  });
it('setTask + espejo', () => {
seedS({});
expect(setRoutingTask('T', 'm1')).toEqual({ T: 'm1' });
expect(mirrorS()?.routing).toEqual({ T: 'm1' });
  });
it('replace suelda + no-válidos fuera', () => {
setRoutingTask('T', 'm1');
expect(setRoutingSlice({ U: 'm2', bad: 5 } as any)).toEqual({ U: 'm2' });
  });
it('sync adopta S + notifica', () => {
seedS({ routing: {} });
setRoutingTask('T', 'm1');
    let n = 0;
    const off = subscribeRouting(() => { n++; });
seedSField('routing', { Z: 'mz' });
expect(syncRoutingFromS()).toEqual({ Z: 'mz' });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setRoutingTask('T', 'm1');
    const a = getRouting();
a.T = 'x';
expect(getRouting().T).toBe('m1');
  });
});
