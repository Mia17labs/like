import { describe, expect, it, beforeEach, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
import { validateEmailFind, runEmailFindData } from '../enrich-run';
import { __resetConnForTests } from '../../../store/slices/conn';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({
toasts: [] as string[],
hdsImpl: null as null | ((...a: any[]) => any),
hefImpl: null as null | ((...a: any[]) => any),
afpImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  const fakeFetchJson = async (url: string) => {
      if (String(url).includes('domain-search')) {
        if (!seen.hdsImpl) return { data: { emails: [] } };
        const r: any = await seen.hdsImpl();
        if (r && r.data) return r;
        return { data: { emails: (r && r.emails || []).map((e: any) => (typeof e === 'string' ? { value: e } : { value: e.email, first_name: '', last_name: '', position: '', confidence: '', type: '' })) } };
      }
      if (String(url).includes('email-finder')) {
        if (!seen.hefImpl) return { data: {} };
        const r: any = await seen.hefImpl();
        return r && r.data ? r : { data: {} };
      }
      if (String(url).includes('anymailfinder')) {
        if (!seen.afpImpl) return { data: {} };
        const r: any = await seen.afpImpl();
        return r && r.data ? r : { data: {} };
      }
      return { data: {} };
    };
  return { ...m, fetchJson: fakeFetchJson, fetchJsonFriendly: fakeFetchJson };
});

function resetAll() {
seedS({});
seen.toasts = [];
seen.hdsImpl = null;
seen.hefImpl = null;
seen.afpImpl = null;
__resetConnForTests({} as any);
}

beforeEach(resetAll);

describe('validateEmailFind', () => {
it('dominio + claves por prov (1:1)', () => {
expect(validateEmailFind({ domain: '', prov: 'auto' })).toMatchObject({ ok: false, msg: 'Indica un dominio' });
expect(validateEmailFind({ domain: 'x.io', prov: 'hunter' })).toMatchObject({ ok: false, msg: 'Guarda la API de Hunter' });
expect(validateEmailFind({ domain: 'x.io', prov: 'auto' })).toMatchObject({ ok: false, msg: 'Guarda Hunter o Anymail en Conexiones' });
__resetConnForTests({ hunter: 'k' } as any);
expect(validateEmailFind({ domain: 'https://x.io/p', prov: 'hunter' })).toMatchObject({ ok: true, domain: 'x.io' });

__resetConnForTests({ anymail: 'k' } as any);
expect(validateEmailFind({ domain: 'x.io', prov: 'anymail' })).toMatchObject({ ok: false, clear: true });
  });
});

describe('runEmailFindData', () => {
it('hunter encuentra (1:1)', async () => {
__resetConnForTests({ hunter: 'k' } as any);
seen.hdsImpl = async () => ({ provider: 'hunter', emails: [{ email: 'a@x.io' }] });
    const r = await runEmailFindData({ domain: 'x.io', prov: 'hunter' });
expect(r.ok).toBe(true);
expect(r.ok && r.result.emails.length).toBe(1);
expect(seen.toasts.join('|')).toContain('1 email(s)');
  });
it('vacío honesto + fatal con provider fijo (1:1)', async () => {
__resetConnForTests({ hunter: 'k' } as any);
seen.hdsImpl = async () => ({ provider: 'hunter', emails: [] });
    const r = await runEmailFindData({ domain: 'x.io', prov: 'hunter' });
expect(r).toMatchObject({ ok: false, warn: 'empty' });
seen.hdsImpl = async () => { throw new Error('boom'); };
    const f = await runEmailFindData({ domain: 'x.io', prov: 'hunter' });
expect(f).toMatchObject({ ok: false });
expect(String((f as any).fatal)).toContain('boom');
  });
});
