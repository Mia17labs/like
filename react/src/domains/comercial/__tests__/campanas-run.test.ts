import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
campCreateData, campGenerateAIData, campSetStatusData, campDeleteData,
campPlatformTarget,
} from '../campanas-run';
import { __resetCampaignsForTests, getCampaigns } from '../../../store/slices/campaigns';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({ toasts: [] as string[], aiImpl: null as null | ((...a: any[]) => any) }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../genera/iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, callAI: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : '') };
});

vi.mock('../../genera/ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, callAIData: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : '') };
});

function resetAll() {
seedS({});

seen.toasts = [];
seen.aiImpl = null;
__resetCampaignsForTests([]);
}

beforeEach(resetAll);

describe('campCreateData', () => {
it('valida tipo + crea borrador (1:1)', () => {
expect(campCreateData({ typeId: 'zz' })).toMatchObject({ ok: false });
    const r = campCreateData({ typeId: 'gads-search', bizId: 'b1', budget: '100', days: '7', channel: 'google', notes: ' n ' });
expect(r.ok).toBe(true);
expect(r.entry).toMatchObject({ status: 'borrador', budget: 100, days: 7, notes: 'n' });
expect(getCampaigns().length).toBe(1);
  });
});

describe('campGenerateAIData', () => {
it('crea si falta + plan con IA fake (1:1)', async () => {
seen.aiImpl = async () => 'Plan X';
    const r = await campGenerateAIData('zz');
expect(r.ok).toBe(true);
expect(getCampaigns().length).toBe(1);
expect(getCampaigns()[0].plan).toBe('Plan X');
expect(getCampaigns()[0].status).toBe('planificada');
expect(seen.toasts.join('|')).toContain('Plan de campaña generado');
  });
it('fallo IA honesto (1:1)', async () => {
seen.aiImpl = async () => { throw new Error('down'); };
    const r = await campGenerateAIData(undefined);
expect(r.ok).toBe(false);
expect(r.error).toBe('down');
  });
});

describe('status/delete/platform', () => {
it('setStatus/delete (1:1)', () => {
campCreateData({ typeId: 'gads-search' });
    const id = getCampaigns()[0].id;
expect(campSetStatusData('zz', 'x')).toMatchObject({ ok: false });
expect(campSetStatusData(id, 'activa')).toMatchObject({ ok: true });
expect(getCampaigns()[0].status).toBe('activa');
expect(campDeleteData(id)).toMatchObject({ ok: true });
expect(getCampaigns()).toEqual([]);
  });
it('campPlatformTarget mapa puro (1:1)', () => {
expect(campPlatformTarget('zz')).toMatchObject({ url: 'https://ads.google.com/' });
  });
});
