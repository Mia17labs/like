import { describe, expect, it, beforeEach } from 'vitest';
import {
getUserNotes, setUserNotesSlice, setUserNoteSlice, subscribeUserNotes,
syncUserNotesFromS, __resetUserNotesForTests,
} from './userNotes';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('userNotes slice', () => {
beforeEach(() => {
seedS({});
__resetUserNotesForTests();
  });
it('default vacío sin S', () => {
expect(getUserNotes()).toEqual({});
  });
it('set nota + espejo (copias)', () => {
seedS({});
    const v = setUserNoteSlice('u1', { text: 'hola', updatedAt: 7 });
expect(v).toEqual({ u1: { text: 'hola', updatedAt: 7 } });
expect(mirrorS()?.userNotes).toEqual(v);
expect(mirrorS()?.userNotes).not.toBe(v);
  });
it('set dict conserva otras + notifica', () => {
seedS({});
setUserNoteSlice('u1', { text: 'a', updatedAt: 1 });
    let n = 0;
    const off = subscribeUserNotes(() => { n++; });
setUserNotesSlice({ ...getUserNotes(), u2: { text: 'b', updatedAt: 2 } });
expect(getUserNotes().u2).toEqual({ text: 'b', updatedAt: 2 });
expect(n).toBe(1);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ userNotes: {} });
setUserNoteSlice('u1', { text: 'a', updatedAt: 1 });
    let n = 0;
    const off = subscribeUserNotes(() => { n++; });
seedSField('userNotes', { u9: { text: 'z', updatedAt: 9 } });
expect(syncUserNotesFromS()).toEqual({ u9: { text: 'z', updatedAt: 9 } });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setUserNoteSlice('u1', { text: 'a', updatedAt: 1 });
    const a = getUserNotes();
a.u1.text = 'x';
expect(getUserNotes().u1.text).toBe('a');
  });
});
