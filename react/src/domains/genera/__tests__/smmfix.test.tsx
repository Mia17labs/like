// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/utils', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../../lib/utils')>();
  return { ...orig, fetchWithTimeout: vi.fn() };
});

const seenToasts: string[] = [];
vi.mock('../../../lib/dom', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../../lib/dom')>();
  return { ...orig, toast: (msg?: unknown) => { seenToasts.push(String(msg)); } };
});

import { fetchWithTimeout as fetchStub } from '../../../lib/utils';
import { getSmm, setSmmSlice, __resetMiscForTests } from '../../../store/slices/misc';
import { seedS } from '../../../store/testSeed';
import { smmSaveProvider, smmTestProvider, smmLoadServices } from '../smmview';

function stub(): ReturnType<typeof vi.fn> {
  return fetchStub as unknown as ReturnType<typeof vi.fn>;
}

function mkInputs(id: string, name: string, url: string, key: string): void {
  const mk = (suf: string, v: string, type?: string): void => {
    const el = document.createElement('input');
el.id = 'smmProv' + suf + '_' + id;
el.value = v;
    if (type) el.type = type;
document.body.appendChild(el);
  };
mk('Name', name);
mk('Url', url);
mk('Key', key, 'password');
}

function rmInputs(id: string): void {
  for (const suf of ['Name', 'Url', 'Key']) {
    const el = document.getElementById('smmProv' + suf + '_' + id);
    if (el) el.remove();
  }
}

beforeEach(() => {
seedS({});
__resetMiscForTests();
stub().mockReset();
});

afterEach(() => {
rmInputs('p1');
__resetMiscForTests();
});

describe('smmfix', () => {
it('guardar persiste + notifica + limpia la key tecleada', () => {
setSmmSlice({ providers: [{ id: 'p1', name: '', url: '', key: '', ok: false }] });
mkInputs('p1', 'Panel', 'https://panel.test/api/v2', 'SECRET');
smmSaveProvider('p1');
    const provs = (getSmm().providers || []) as Array<{ name: string; url: string; key: string }>;
expect(provs[0].name).toBe('Panel');
expect(provs[0].url).toBe('https://panel.test/api/v2');
expect(provs[0].key).toBe('SECRET');
expect((document.getElementById('smmProvKey_p1') as HTMLInputElement).value).toBe('');
  });
it('probar OK marca ok en el slice (badge se entera)', async () => {
setSmmSlice({ providers: [{ id: 'p1', name: 'Panel', url: 'https://panel.test/api/v2', key: 'K', ok: false }] });
stub().mockResolvedValue({ ok: true, status: 200, text: async () => '{"balance":"10.5"}' });
    await smmTestProvider('p1');
    const provs = (getSmm().providers || []) as Array<{ ok: boolean }>;
expect(provs[0].ok).toBe(true);
  });
it('probar caído marca ok=false en el slice (no stale)', async () => {
setSmmSlice({ providers: [{ id: 'p1', name: 'Panel', url: 'https://panel.test/api/v2', key: 'K', ok: true }] });
stub().mockRejectedValue(new Error('Failed to fetch'));
    await smmTestProvider('p1');
    const provs = (getSmm().providers || []) as Array<{ ok: boolean }>;
expect(provs[0].ok).toBe(false);
  });
it('cargar anuncia N post-carga en el toast', async () => {
setSmmSlice({ providers: [{ id: 'p1', name: 'Panel', url: 'https://panel.test/api/v2', key: 'K', ok: true }] });
stub().mockResolvedValue({
ok: true,
status: 200,
text: async () => JSON.stringify({ services: [{ service: '1', name: 'Likes', category: 'IG', rate: '0.5', min: '10', max: '1000' }] }),
    });
seenToasts.length = 0;
    await smmLoadServices('p1');
expect(seenToasts.join('|')).toContain('Loaded 1 services');
  });
});
