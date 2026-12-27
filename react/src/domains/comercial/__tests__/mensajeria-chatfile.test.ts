import { describe, expect, it, vi, beforeEach } from 'vitest';

const staged = vi.hoisted(() => ({
  file: null as { path: string; name: string; mime: string; size: number } | null,
  sent: [] as Array<{ id: string; error?: string }>,
}));

vi.mock('../../../lib/team-chat', () => ({
  newChatId: () => 'F-STAGED',
  sessionUid: () => '',
  sendTeamChatSb: async () => ({ ok: true }),
  uploadTeamFile: async () => (staged.file
    ? { ok: true, file: staged.file }
    : { ok: false, error: 'red' }),
}));

import {
  clearTeamChatFile,
  peekTeamChatFile,
  stageTeamChatFile,
} from '../chat-files';
import { sendTeamChatData } from '../mensajeria-run';
import { __resetTeamChatForTests, getTeamChat } from '../../../store/slices/teamChat';
import { __resetUsersForTests } from '../../../store/slices/users';
import { seedS } from '../../../store/testSeed';

function resetAll() {
  seedS({});
  __resetUsersForTests([{ id: 'u1', name: 'A1', role: 'comercial', active: true }] as never);
  __resetTeamChatForTests([]);
  clearTeamChatFile();
  staged.file = null;
  staged.sent = [];
}

beforeEach(resetAll);

describe('Archivos adjuntos en mensajes', () => {
  it('stage fallido no deja resto y enviar exige texto o fichero', async () => {
    resetAll();
    expect(await stageTeamChatFile({} as File)).toBe(false);
    expect(peekTeamChatFile()).toBeNull();
    expect(sendTeamChatData({ text: '', fromId: 'u1' })).toMatchObject({ ok: false });
    expect(getTeamChat().length).toBe(0);
  });
  it('stage ok + enviar solo-fichero lo consume', async () => {
    resetAll();
    staged.file = { path: 'u1/a.png', name: 'a.png', mime: 'image/png', size: 10 };
    expect(await stageTeamChatFile({} as File)).toBe(true);
    expect(peekTeamChatFile()?.path).toBe('u1/a.png');
    expect(sendTeamChatData({ text: '', fromId: 'u1' })).toMatchObject({ ok: true });
    const msgs = getTeamChat();
    expect(msgs.length).toBe(1);
    expect(msgs[0].file).toMatchObject({ path: 'u1/a.png' });
    expect(peekTeamChatFile()).toBeNull();
  });
});
