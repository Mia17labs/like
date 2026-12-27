import { describe, expect, it, beforeEach } from 'vitest';
import {
getUi, setUiSlice, subscribeUi, syncUiFromS, __resetUiForTests,
} from './ui';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('ui slice', () => {
beforeEach(() => {
seedS({});
__resetUiForTests();
  });
it('defaults de boot sin S', () => {
expect(getUi()).toEqual({ topbarCompact: true, lang: 'es' });
  });
it('set/get + espejo (copia, no referencia)', () => {
seedS({});
    const v = setUiSlice({ topbarCompact: false, lang: 'ca' });
expect(v).toEqual({ topbarCompact: false, lang: 'ca' });
expect(mirrorS()?.ui).toEqual({ topbarCompact: false, lang: 'ca' });
expect(mirrorS()?.ui).not.toBe(v);
  });
it('toggle preserva lang', () => {
seedS({});
setUiSlice({ topbarCompact: true, lang: 'ca' });
    const cur = getUi();
setUiSlice({ ...cur, topbarCompact: !cur.topbarCompact });
expect(getUi()).toEqual({ topbarCompact: false, lang: 'ca' });
  });
it('sync crea ui si falta (= seed)', () => {
seedS({});
expect(syncUiFromS()).toEqual({ topbarCompact: true, lang: 'es' });
expect(mirrorS()?.ui).toEqual({ topbarCompact: true, lang: 'es' });
  });
it('sync adopta objeto parcial tal cual + notifica', () => {
seedS({ ui: { topbarCompact: true, lang: 'es' } });
    let n = 0;
    const off = subscribeUi(() => { n++; });
seedSField('ui', { topbarCompact: false });
expect(syncUiFromS()).toEqual({ topbarCompact: false, lang: 'es' });
expect(n).toBe(1);
off();
  });
it('getUi devuelve copia (inmutable desde fuera)', () => {
    const a = getUi();
a.lang = 'xx';
expect(getUi().lang).toBe('es');
  });
});
