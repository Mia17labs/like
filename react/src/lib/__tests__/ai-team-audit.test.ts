import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../lib/audit-log', () => ({ auditServerFire: vi.fn() }));
vi.mock('../../lib/ai-edge', () => ({
  edgeCall: vi.fn(),
  hasServerKey: vi.fn(),
  __resetAiEdgeForTests: vi.fn(),
}));

import { auditServerFire } from '../../lib/audit-log';
import { edgeCall } from '../../lib/ai-edge';
import { teamDelete, teamInvite, teamKeyDel, teamKeySet, teamSetActive, teamSetRole } from '../../lib/ai-team';

const fire = auditServerFire as unknown as ReturnType<typeof vi.fn>;
const call = edgeCall as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  call.mockResolvedValue({ ok: true, id: 'u9' });
});

describe('acciones de equipo dejan rastro (sin secretos)', () => {
  it('alta/rol/activo/baja emiten cat team al confirmar', async () => {
    await expect(teamInvite('alta@x.com', '12345678', 'comercial', 'Alta')).resolves.toMatchObject({ ok: true });
    await expect(teamSetRole('u9', 'jefe')).resolves.toMatchObject({ ok: true });
    await expect(teamSetActive('u9', false)).resolves.toMatchObject({ ok: true });
    await expect(teamDelete('u9')).resolves.toMatchObject({ ok: true });
    expect(fire).toHaveBeenCalledTimes(4);
    expect(fire.mock.calls[0][0]).toBe('team');
    expect(fire.mock.calls[1][1]).toContain('jefe');
  });
  it('subir/quitar team-key emiten proveedor sin el valor', async () => {
    await expect(teamKeySet('openrouter', 'sk-or-v1-xxx12345')).resolves.toMatchObject({ ok: true });
    await expect(teamKeyDel('openrouter')).resolves.toMatchObject({ ok: true });
    expect(fire).toHaveBeenCalledTimes(2);
    expect(fire.mock.calls[0][0]).toBe('connect');
    expect(fire.mock.calls[0][1]).toContain('openrouter');
    expect(fire.mock.calls[0][1]).not.toContain('sk-or-v1');
    expect(fire.mock.calls[1][1]).toContain('openrouter');
  });
  it('si el servidor dice no, no hay rastro', async () => {
    call.mockResolvedValue({ ok: false, error: 'prohibido' });
    await expect(teamSetRole('u9', 'jefe')).resolves.toMatchObject({ ok: false });
    await expect(teamKeyDel('openrouter')).resolves.toMatchObject({ ok: false });
    expect(fire).not.toHaveBeenCalled();
  });
});
