import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
ensureBizOpsData, scheduleFollowData, completeFollowData, snoozeFollowData,
followsDueData, followsUpcomingData, buildDiagnosisData, resolveDiagData,
openDiagCore, bcStateData, payNoteText, previewPayNote, bcOnNetworkData,
bcSaveData, bcSha256Data, sealCore,
} from '../ops-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetAdminForTests } from '../../../store/slices/admin';
import { __resetMiscForTests, getLastDiag, getBcHash } from '../../../store/slices/misc';
import { __resetAppstateForTests, getChain } from '../../../store/slices/appstate';
import type { ChainState } from '../../../store/slices/appstate';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '600', rating: 4, reviews: 10, stage: 'nuevo', nextFollowAt: 0 },
  { id: 'b', name: 'Café Roma', sector: 'Café', city: 'Roma', country: 'IT', stage: 'ganado', nextFollowAt: 0 },
];

const seen = vi.hoisted(() => ({ toasts: [] as string[] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null };
});

function resetAll() {
seedS({});

seen.toasts = [];
__resetBizForTests(BIZ as any);
__resetAdminForTests({ agencyName: 'Acme' } as any);
__resetMiscForTests();
__resetAppstateForTests();
}

beforeEach(resetAll);

describe('follows', () => {
it('ensure defaults in situ (1:1)', () => {
    const b: any = {};
ensureBizOpsData(b);
expect(b).toMatchObject({ nextFollowAt: 0, followNote: '', hasBooking: false, delivery: { done: {}, note: '' } });
ensureBizOpsData(null);
  });
it('schedule/complete/snooze + toast crudo con days (1:1)', () => {
    const t0 = Date.now();
expect(scheduleFollowData('a', 2, 'Llamar')).toMatchObject({ ok: true });
    const a = getBiz().find((b: any) => b.id === 'a')!;
expect(a.nextFollowAt).toBeGreaterThan(t0);
expect(a.followNote).toBe('Llamar');
expect(seen.toasts).toEqual(['Seguimiento B1 · +2 días']);
expect(scheduleFollowData('zz', 1)).toMatchObject({ ok: false });
expect(snoozeFollowData('a')).toMatchObject({ ok: true });
expect(getBiz().find((b: any) => b.id === 'a')!.followNote).toBe('Pospuesto');
expect(completeFollowData('a')).toMatchObject({ ok: true });
expect(getBiz().find((b: any) => b.id === 'a')!.nextFollowAt).toBe(0);
  });
it('due/upcoming filtran y ordenan (1:1)', () => {
    const now = 1_000_000_000;
__resetBizForTests([
      { id: 'x', name: 'X', stage: 'nuevo', nextFollowAt: now - 10 },
      { id: 'y', name: 'Y', stage: 'nuevo', nextFollowAt: now + 3600000 },
      { id: 'z', name: 'Z', stage: 'ganado', nextFollowAt: now - 10 },
    ] as any);
expect(followsDueData(now).map((b: any) => b.id)).toEqual(['x']);
expect(followsUpcomingData(48, now).map((b: any) => b.id)).toEqual(['y']);
  });
});

describe('diagnosis', () => {
it('build con fallback de oferta + resolve con agencia (1:1)', () => {

    const b = getBiz()[0];
    const d = buildDiagnosisData(b);

expect(d.packs.length).toBeGreaterThan(0);
expect(typeof d.setup).toBe('number');
expect(d.offer.name).toBe('Diagnóstico 0€ → Pack Arranque');
    const r = resolveDiagData(d);
expect(r).toMatchObject({ ag: 'Acme', name: 'B1', offerName: 'Diagnóstico 0€ → Pack Arranque' });
expect(r.gapsN).toBe(d.gaps.length);
expect(r.noGaps).toBe(d.gaps.length === 0);
expect(r.meta).toContain('C1');
expect(r.price).toContain('setup');
expect(buildDiagnosisData(null)).toBe(null);
expect(resolveDiagData(null)).toBe(null);
  });
it('openDiagCore sin negocio avisa; con negocio guarda lastDiag', () => {
expect(openDiagCore('zz').ok).toBe(false);
expect(seen.toasts).toEqual(['Elige un negocio']);

    const r = openDiagCore('a');
expect(r.ok).toBe(true);
expect((getLastDiag() as { biz: { id: string } }).biz.id).toBe('a');
expect(r.ok && r.resolved.name).toBe('B1');
  });
});

describe('caja blockchain', () => {
it('state init + payNote 1:1', () => {
    const c = bcStateData();
expect(c).toMatchObject({ network: 'polygon', token: 'USDT', log: [] });
    const t = payNoteText({ network: 'eth', token: 'USDT', wallet: '0x1', amount: '10', client: 'Acme', memo: 'm' });
expect(t).toContain('Red: Ethereum');
expect(t).toContain('Dirección:\n0x1');
expect(t).toContain('Memo: m');
expect(payNoteText({})).toContain('[pega wallet]');
  });
it('onNetwork/save/preview con slice (1:1)', () => {
    const c = bcOnNetworkData('eth');
expect(c.network).toBe('eth');
expect((getChain() as ChainState).network).toBe('eth');
    const s = bcSaveData({ network: 'eth', token: 'USDT', memo: '', amount: '5', client: 'Acme', wallet: ' 0x2 ' });
expect(s.wallets.eth).toBe('0x2');
    const t = previewPayNote({});
expect(t).toContain('0x2');
expect(t).toContain('Acme');
  });
it('sha256 real + seal con log top-20 (1:1)', async () => {
    const h = await bcSha256Data('abc');
expect(h).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
expect(await sealCore('  ')).toMatchObject({ ok: false });
    const r = await sealCore('contenido', 'Acme');
expect(r.ok).toBe(true);
expect(r.hash).toBe(await bcSha256Data('contenido'));
expect(getBcHash()).toBe(r.hash);
    const c = getChain() as ChainState;
expect(c.log.length).toBe(1);
expect(c.log[0]).toMatchObject({ hash: r.hash, n: 9, client: 'Acme' });
  });
});
