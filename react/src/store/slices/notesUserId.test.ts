import { describe, expect, it, beforeEach } from 'vitest';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getNotesUserId, setNotesUserIdSlice, subscribeNotesUserId,
__resetNotesUserIdForTests,
} from './notesUserId';

describe('notesUserId slice', () => {
beforeEach(() => {
seedS({});
__resetNotesUserIdForTests();
  });
it('default null sin S', () => {
expect(getNotesUserId()).toBe(null);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setNotesUserIdSlice('b1')).toBe('b1');
expect(mirrorS()?.notesUserId).toBe('b1');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeNotesUserId(() => { n++; });
expect(setNotesUserIdSlice(null)).toBe(null);
expect(mirrorS()?.notesUserId).toBe(null);
expect(n).toBe(0);
off();
  });
it('vacío limpia a null', () => {
setNotesUserIdSlice('u1');
expect(setNotesUserIdSlice('')).toBe(null);
expect(setNotesUserIdSlice(undefined)).toBe(null);
  });
});
