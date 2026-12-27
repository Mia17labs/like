import { describe, expect, it, beforeEach } from 'vitest';
import {
getTeamChat, setTeamChatSlice, pushTeamMsgSlice, subscribeTeamChat,
syncTeamChatFromS, __resetTeamChatForTests,
} from './teamChat';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

const M = (id: string) => ({ id, userId: 'u', userName: 'U', text: 't', ts: 1 });

describe('teamChat slice', () => {
beforeEach(() => {
seedS({});
__resetTeamChatForTests();
  });
it('default vacío sin S', () => {
expect(getTeamChat()).toEqual([]);
  });
it('push + espejo (copias) + cap 200', () => {
seedS({});
pushTeamMsgSlice(M('a'));
expect(getTeamChat().length).toBe(1);
expect((mirrorS()?.teamChat as unknown[] | undefined)?.length).toBe(1);
    const big = Array.from({ length: 205 }, (_, i) => M('m' + i));
setTeamChatSlice(big);
pushTeamMsgSlice(M('z'));
expect(getTeamChat().length).toBe(200);
expect(getTeamChat()[199].id).toBe('z');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeTeamChat(() => { n++; });
setTeamChatSlice([]);
expect(mirrorS()?.teamChat).toEqual([]);
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ teamChat: [] });
pushTeamMsgSlice(M('a'));
    let n = 0;
    const off = subscribeTeamChat(() => { n++; });
seedSField('teamChat', [M('b')]);
expect(syncTeamChatFromS().map((m) => m.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
pushTeamMsgSlice(M('a'));
    const a = getTeamChat();
a[0].text = 'x';
expect(getTeamChat()[0].text).toBe('t');
  });
it('norm conserva el avatar y normaliza basura', () => {
    
    const good = { id: 'a', userId: 'u1', userName: 'U', text: 't', ts: 1, avatar: 'assets/avatars/pfp-03.svg' };
    const trash = { id: 'b', userId: 'u2', userName: 'U', text: 't', ts: 2, avatar: 7 };
    const none = { id: 'c', userId: 'u3', userName: 'U', text: 't', ts: 3 };
seedSField('teamChat', [good, trash, none]);
syncTeamChatFromS();
    const got = getTeamChat();
expect(got[0].avatar).toBe('assets/avatars/pfp-03.svg');
expect(got[1].avatar).toBeUndefined();
expect(got[2].avatar).toBeUndefined();
    
    const mirrored = (mirrorS()?.teamChat as unknown[]) || [];
    expect((mirrored[0] as { avatar?: string }).avatar).toBe('assets/avatars/pfp-03.svg');
syncTeamChatFromS();
expect(getTeamChat()[0].avatar).toBe('assets/avatars/pfp-03.svg');
  });
});
