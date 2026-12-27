import { describe, expect, it, beforeEach } from 'vitest';
import {
getAuth, setAuthSlice, subscribeAuth, syncAuthFromS, __resetAuthForTests,
} from './auth';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('auth slice', () => {
beforeEach(() => {
seedS({});
__resetAuthForTests();
  });
it('default deslogueado sin S', () => {
expect(getAuth()).toEqual({ loggedIn: false, userId: null });
  });
it('login espeja', () => {
seedS({});
expect(setAuthSlice({ loggedIn: true, userId: 'u-admin' })).toEqual({ loggedIn: true, userId: 'u-admin' });
expect(mirrorS()?.auth).toEqual({ loggedIn: true, userId: 'u-admin' });
  });
it('logout conserva userId y notifica', () => {
seedS({});
setAuthSlice({ loggedIn: true, userId: 'u1' });
    let n = 0;
    const off = subscribeAuth(() => { n++; });
setAuthSlice({ loggedIn: false, userId: 'u1' });
expect(getAuth()).toEqual({ loggedIn: false, userId: 'u1' });
expect(n).toBe(1);
off();
  });
it('normaliza (loggedIn estricto, userId string-o-null)', () => {
expect(setAuthSlice({ loggedIn: 1, userId: 5 } as any)).toEqual({ loggedIn: false, userId: null });
  });
it('sync adopta S + notifica', () => {
seedS({ auth: { loggedIn: false, userId: null } });
setAuthSlice({ loggedIn: true, userId: 'u1' });
    let n = 0;
    const off = subscribeAuth(() => { n++; });
seedSField('auth', { loggedIn: false, userId: 'u1' });
expect(syncAuthFromS()).toEqual({ loggedIn: false, userId: 'u1' });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setAuthSlice({ loggedIn: true, userId: 'u1' });
    const a = getAuth();
a.userId = 'x';
expect(getAuth().userId).toBe('u1');
  });
});
