import { describe, expect, it, beforeEach } from 'vitest';
import {
getServ, setServSlice, subscribeServ, syncServFromS, __resetServForTests,
} from './serv';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('serv slice', () => {
beforeEach(() => {
seedS({});
__resetServForTests();
  });
it('defaults sin S', () => {
expect(getServ()).toEqual({
scope: 'top', country: '', steps: { analizar: true, web: true, pack: true, propuesta: true, enviar: true },
threshold: 70, limit: 10, delay: 600, running: false, stop: false, log: [], lastRun: [], lastStats: {}, channel: '',
    });
  });
it('patch fusiona + espejo', () => {
seedS({});
setServSlice({ scope: 'es', threshold: 80 });
expect(getServ().scope).toBe('es');
expect(getServ().threshold).toBe(80);
expect(getServ().limit).toBe(10);
expect((mirrorS()?.serv as Record<string, unknown> | undefined)?.scope).toBe('es');
  });
it('sync adopta S + notifica', () => {
seedS({ serv: { scope: 'top', country: '', steps: {}, threshold: 70, limit: 10, delay: 600, running: false, stop: false, log: [], lastRun: [], lastStats: {} } });
    let n = 0;
    const off = subscribeServ(() => { n++; });
seedSField('serv', { scope: 'it', country: '', steps: {}, threshold: 70, limit: 10, delay: 600, running: false, stop: false, log: [], lastRun: [], lastStats: {} });
expect(syncServFromS().scope).toBe('it');
expect(n).toBe(1);
off();
  });
it('get devuelve copia profunda de un nivel', () => {
    const a = getServ();
a.steps.analizar = false;
expect(getServ().steps.analizar).toBe(true);
  });
});
