import { afterEach, describe, expect, it, vi } from 'vitest';
import { __resetSupabaseForTests } from '../../lib/supabase';
import { __resetAiEdgeForTests } from '../../lib/ai-edge';
import { teamDelete, teamErrText, teamInvite, teamKeyDel, teamKeySet, teamList, teamSetActive, teamSetRole, renameUserData, changeOwnPasswordData } from '../../lib/ai-team';

afterEach(() => {
  vi.unstubAllEnvs();
  __resetSupabaseForTests();
  __resetAiEdgeForTests();
});

describe('ai-team (SB4)', () => {
it('sin env todo falla honesto sin red', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    await expect(teamList()).resolves.toMatchObject({ ok: false });
    await expect(teamInvite('a@b.com', '12345678', 'comercial', '')).resolves.toMatchObject({ ok: false });
    await expect(teamSetRole('x', 'comercial')).resolves.toMatchObject({ ok: false });
    await expect(teamSetActive('x', false)).resolves.toMatchObject({ ok: false });
    await expect(teamDelete('x')).resolves.toMatchObject({ ok: false });
    await expect(teamKeySet('openrouter', 'sk-or-v1-xxx12345')).resolves.toMatchObject({ ok: false });
    await expect(teamKeyDel('openrouter')).resolves.toMatchObject({ ok: false });
    await expect(teamKeySet('openrouter', 'corta')).resolves.toMatchObject({ ok: false, error: 'clave demasiado corta' });
  });
it('sin env el error es honesto (no red genérico)', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    await expect(teamList()).resolves.toMatchObject({ ok: false, error: 'Supabase no configurado' });
  });
});

describe('validación (sin red)', () => {
it('rename rechaza vacío y ajeno sin admin', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    await expect(renameUserData('', 'Nombre', { id: 'a1', admin: true })).resolves.toMatchObject({ ok: false });
    await expect(renameUserData('u1', '  ', { id: 'a1', admin: true })).resolves.toMatchObject({ ok: false });
    await expect(renameUserData('u2', 'Nombre', { id: 'u1', admin: false })).resolves.toMatchObject({ ok: false, error: 'Solo puedes cambiar tu nombre' });
    await expect(renameUserData('u2', 'Nombre', { id: 'a1', admin: true })).resolves.toMatchObject({ ok: false, error: 'Supabase no configurado' });
  });
it('password exige mínimo y entorno', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    await expect(changeOwnPasswordData('corta')).resolves.toMatchObject({ ok: false, error: 'Mínimo 8 caracteres' });
    await expect(changeOwnPasswordData('largacorrecta1')).resolves.toMatchObject({ ok: false, error: 'Supabase no configurado' });
  });
});

describe('teamErrText', () => {
it('mapea códigos a humano sin filtrar secretos', () => {
    expect(teamErrText('Sin sesión')).toContain('caducada');
    expect(teamErrText('red')).toContain('red');
    expect(teamErrText('HTTP 503')).toContain('503');
    expect(teamErrText('Supabase no configurado')).toContain('Servidor');
    expect(teamErrText('prohibido')).toBe('prohibido');
    expect(teamErrText()).toBe('error');
    expect(teamErrText('red · Failed to fetch')).toContain('Failed to fetch');
  });
});
