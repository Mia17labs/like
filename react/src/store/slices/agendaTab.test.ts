import { describe, expect, it, beforeEach } from 'vitest';
import {
getAgendaTab, setAgendaTabSlice, subscribeAgendaTab,
syncAgendaTabFromS, __resetAgendaTabForTests,
} from './agendaTab';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('agendaTab slice', () => {
beforeEach(() => {
seedS({});
__resetAgendaTabForTests();
  });
it('default hoy sin S', () => {
expect(getAgendaTab()).toBe('hoy');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setAgendaTabSlice('semana')).toBe('semana');
expect(mirrorS()?.agendaTab).toBe('semana');
  });
it('sync adopta S tras load directo + notifica', () => {
seedS({ agendaTab: 'hoy' });
setAgendaTabSlice('semana');
    let n = 0;
    const off = subscribeAgendaTab(() => { n++; });
seedSField('agendaTab', 'mes');
expect(syncAgendaTabFromS()).toBe('mes');
expect(n).toBe(1);
off();
  });
it('entrada inválida conserva', () => {
setAgendaTabSlice('semana');
expect(setAgendaTabSlice('')).toBe('semana');
  });
});
