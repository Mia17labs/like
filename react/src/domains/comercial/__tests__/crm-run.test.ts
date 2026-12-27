import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
crmListData, openDetailData, saveDetailData, removeBizData,
exportJSONData, exportCSVData, importRowsData,
} from '../crm-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({ toasts: [] as string[] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '600', reviews: 10, updated: 30 },
  { id: 'b', name: 'Café Roma', sector: 'Café', city: 'Roma', country: 'IT', reviews: 4, updated: 10 },
];

function resetAll() {
seedS({});
  delete (globalThis as any).confirm;
seen.toasts = [];
__resetBizForTests(BIZ as any);
}

beforeEach(resetAll);

describe('crmListData', () => {
it('filtros + órdenes 1:1 (reviews por defecto)', () => {
expect(crmListData({}).map((b: any) => b.id)).toEqual(['a', 'b']);
expect(crmListData({ q: 'roma' }).map((b: any) => b.id)).toEqual(['b']);
expect(crmListData({ cc: 'ES' }).map((b: any) => b.id)).toEqual(['a']);
expect(crmListData({ minP: '5' }).map((b: any) => b.id)).toEqual(['a']);
expect(crmListData({ sort: 'name' }).map((b: any) => b.id)).toEqual(['a', 'b']);
expect(crmListData({ sort: 'updated' }).map((b: any) => b.id)).toEqual(['a', 'b']);
  });
});

describe('openDetailData / saveDetailData', () => {
it('lookup estricto + shape (1:1)', () => {
expect(openDetailData('zz')).toEqual({ found: false });
    const r = openDetailData('a');
expect(r.found).toBe(true);
expect(r.detail).toMatchObject({ id: 'a', name: 'B1', phone: '600' });
  });
it('guarda campos + updated (1:1)', () => {
expect(saveDetailData('zz', {})).toMatchObject({ ok: false });
expect(saveDetailData('a', { phone: ' 611 ', notes: 'n' })).toMatchObject({ ok: true });
expect(getBiz()[0]).toMatchObject({ phone: '611', notes: 'n' });
expect(seen.toasts).toEqual(['Client saved']);
  });
});

describe('removeBizData', () => {
it('quita por ids existentes y devuelve el recuento (lo usa LC y «Borrar elegidos»)', () => {
expect(removeBizData(['999'])).toBe(0);
expect(removeBizData(['a'])).toBe(1);
expect(getBiz().map((b: any) => b.id)).toEqual(['b']);
  });
});

describe('exports/import', () => {
it('JSON con cabecera (1:1)', () => {
    const d = exportJSONData(123);
expect(d.filename).toBe('mialike-clients-123.json');
    const j = JSON.parse(d.content);
expect(j).toMatchObject({ count: 2 });
expect(j.clients.length).toBe(2);
  });
it('CSV con escape de comillas (1:1)', () => {
__resetBizForTests([{ id: 'x', name: 'A"B', sector: '', city: '', country: '', phone: '', email: '', website: '', reviews: 1, source: '', rating: 0, notes: '' }] as any);
    const d = exportCSVData(7);
expect(d.filename).toBe('mialike-clients-7.csv');
expect(d.content.split('\n')[1]).toContain('"A""B"');
  });
it('importRowsData dedupe + números con coma (1:1)', () => {
    const r = importRowsData([
      { name: 'Nuevo', city: 'C1', rating: '4,5' },
      { name: 'B1', city: 'C1' },
      { name: '' },
    ]);
expect(r.added).toBe(1);
expect(getBiz().length).toBe(3);
expect(getBiz()[2]).toMatchObject({ name: 'Nuevo', rating: 4.5, source: 'import', prob: null });
  });
});
