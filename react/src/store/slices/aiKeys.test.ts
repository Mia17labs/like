import { describe, expect, it, beforeEach } from 'vitest';
import {
getAiKeys, setAiKeysSlice, setAiKeySlice, subscribeAiKeys,
syncAiKeysFromS, __resetAiKeysForTests,
} from './aiKeys';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('aiKeys slice', () => {
beforeEach(() => {
seedS({});
__resetAiKeysForTests();
  });
it('default vacío sin S', () => {
expect(getAiKeys()).toEqual({});
  });
it('setKey + espejo', () => {
seedS({});
expect(setAiKeySlice('google', 'sk-FAKE')).toEqual({ google: 'sk-FAKE' });
expect(mirrorS()?.aiKeys).toEqual({ google: 'sk-FAKE' });
  });
it('vaciar conserva clave con string vacío', () => {
seedS({});
setAiKeySlice('google', 'sk-FAKE');
setAiKeySlice('google', '');
expect(getAiKeys()).toEqual({ google: '' });
  });
it('replace suelda + ignora no-strings', () => {
setAiKeySlice('a', 'x');
expect(setAiKeysSlice({ b: 'y', n: 5 } as any)).toEqual({ b: 'y' });
  });
it('sync adopta S + notifica', () => {
seedS({ aiKeys: {} });
setAiKeySlice('a', 'x');
    let n = 0;
    const off = subscribeAiKeys(() => { n++; });
seedSField('aiKeys', { m: 'k' });
expect(syncAiKeysFromS()).toEqual({ m: 'k' });
expect(n).toBe(1);
off();
  });
it('migra la clave antigua opencodezen a opencodego', () => {
setAiKeysSlice({ opencodezen: 'sk-OLD' });
expect(getAiKeys()).toEqual({ opencodego: 'sk-OLD' });
setAiKeysSlice({ opencodezen: 'sk-OLD', opencodego: 'sk-NEW' });
expect(getAiKeys()).toEqual({ opencodego: 'sk-NEW' });
  });
it('get devuelve copia', () => {
setAiKeySlice('a', 'x');
    const o = getAiKeys();
o.a = 'z';
expect(getAiKeys().a).toBe('x');
  });
});
