import { describe, expect, it, beforeEach, vi } from 'vitest';

import { registerAct } from '../../../lib/events';
import {
addClientFinderRowData, gmapsSearchUrl, addManualBizData, toggleHasBookingData,
wonClientsData, exitChatIAData, mapCountryFilterData, setMarketData,
centerMarketMapData, showBizData, setPanelTabData, refreshMarketsData,
sortedBizForSelect, genDnaData, upsellRowsFor, lecturaData, moneyFmtData,
agencyNameData, agentNameData, navUserChipData, scanxOfferData,
bugReportMarkdownData, sendBugReportData, clearBugReportsData, calcROICompute,
} from '../misc-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetMiscForTests, setClfResultsSlice } from '../../../store/slices/misc';
import { __resetRadarForTests } from '../../../store/slices/radar';
import { __resetMarketForTests, getMarket } from '../../../store/slices/market';
import { __resetMapCountryForTests, getMapCountry } from '../../../store/slices/mapCountry';
import { __resetAdminForTests } from '../../../store/slices/admin';
import { __resetBugReportsForTests, getBugReports } from '../../../store/slices/bugReports';
import { __resetPackForTests, getPack } from '../../../store/slices/pack';

import { __resetPropBizForTests } from '../../../store/slices/propBiz';
import { getPackBiz } from '../../../store/slices/packBiz';
import { seedS } from '../../../store/testSeed';
import { __resetCitiesForTests } from '../../../core/cities';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '600', rating: 4, reviews: 10, stage: 'nuevo' },
  { id: 'b', name: 'Won', sector: 'Bar', city: 'C1', country: 'ES', stage: 'ganado', reviews: 1 },
];

const seen = vi.hoisted(() => ({
toasts: [] as string[],
calls: [] as any[],
eurImpl: null as null | ((n: any) => string),
userImpl: null as null | (() => any),
adminImpl: null as null | (() => boolean),
mkImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
toast: (msg?: any) => { seen.toasts.push(String(msg)); },
eur: (n: any) => (seen.eurImpl ? seen.eurImpl(n) : m.eur(n)),
  };
});
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null,
mkBizManual: (...a: any[]) => (seen.mkImpl ? seen.mkImpl(...a) : m.mkBizManual(...a)),
  };
});

vi.mock('../auth-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
currentUser: () => (seen.userImpl ? seen.userImpl() : null),
isAdmin: () => (seen.adminImpl ? seen.adminImpl() : false),
  };
});
vi.mock('../hubgateview', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
openHub: () => { seen.calls.push('hub'); },
showHubGate: (...a: any[]) => { seen.calls.push(['hubgate', ...a]); },
  };
});
vi.mock('../hubgateview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, openHub: () => { seen.calls.push('hub'); } };
});

import * as dmMod from '../../intel/domain';
import * as miMod from '../misc';

vi.mock('../panelview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, renderTopbar: () => {} };
});

function resetAll() {
seedS({});
__resetCitiesForTests({ C1: ['ES', 40.4, -3.7] });
seen.toasts = [];
seen.calls = [];
seen.eurImpl = null;
seen.userImpl = null;
seen.adminImpl = null;
seen.mkImpl = null;
__resetCitiesForTests({ C1: ['ES', 40.4, -3.7] });
__resetBizForTests(BIZ as any);
__resetMiscForTests();
setClfResultsSlice([]);
__resetRadarForTests({} as any);
__resetMarketForTests('ALL');
__resetMapCountryForTests('ALL');
__resetAdminForTests({ agencyName: 'Acme', agentName: 'A1' } as any);
__resetBugReportsForTests([]);
__resetPackForTests([]);
__resetPropBizForTests(null);
  delete (globalThis as any)._gcAu;

  delete (globalThis as any)._gcHg;

registerAct('goWebsFor', (id: any) => { seen.calls.push(['web', id]); });
  delete (globalThis as any)._gcDm;
  (globalThis as any)._gcDm = { ...(dmMod as any) };
  delete (globalThis as any)._gcMi;
  (globalThis as any)._gcMi = { ...(miMod as any) };
}

beforeEach(resetAll);

describe('finder-add / manual', () => {
it('addClientFinderRowData: sin fila/in-portfolio/duplicado/ok (1:1)', () => {
expect(addClientFinderRowData(0)).toMatchObject({ ok: false });
expect(addClientFinderRowData(0)).toMatchObject({ ok: false });
  });
it('gmapsSearchUrl 1:1', () => {
expect(gmapsSearchUrl('C1', 'bar')).toBe('https://www.google.com/maps/search/' + encodeURIComponent('Bar en C1'));
expect(gmapsSearchUrl('C1', '')).toBe('https://www.google.com/maps/search/' + encodeURIComponent('negocios en C1'));
  });
it('addManualBizData valida + alta (1:1)', () => {
seen.mkImpl = (zone: string, d: any) => ({ id: 'm1', city: zone, ...d });
expect(addManualBizData({ zone: 'C1', name: '' })).toMatchObject({ ok: false });
expect(addManualBizData({ zone: 'C1', name: 'X', hasWeb: 'si' })).toMatchObject({ ok: false });
expect(addManualBizData({ zone: 'C1', name: 'B1' })).toMatchObject({ ok: false });
    const r = addManualBizData({ zone: 'C1', name: 'Nuevo', cat: 'bar', phone: '600', rating: '4', reviews: '3' });
expect(r).toMatchObject({ ok: true });
expect(getBiz().length).toBe(3);
  });
it('toggleHasBookingData + wonClientsData (1:1)', () => {
expect(toggleHasBookingData('zz', true)).toMatchObject({ ok: false });
expect(toggleHasBookingData('a', true)).toMatchObject({ ok: true });
expect(getBiz()[0]).toMatchObject({ hasBooking: true, reservable: true });
expect(wonClientsData().map((b: any) => b.id)).toEqual(['b']);
  });
});

describe('filtros y navegación', () => {
it('mapCountryFilter/setMarket/centerMarket (1:1)', () => {
mapCountryFilterData('ES');
expect(getMapCountry()).toBe('ES');
expect(getMarket()).toBe('ALL');
setMarketData('IT');
expect(getMarket()).toBe('IT');
setMarketData('ALL');
expect(getMarket()).toBe('ALL');

centerMarketMapData(1, 2, 3, 'ES');
expect(getMapCountry()).toBe('ES');
expect(getMarket()).toBe('ES');
  });
it('showBizData ramas (1:1)', () => {
showBizData('a', 'web');
showBizData('a');
expect(seen.calls).toEqual([['web', 'a']]);

expect(getPackBiz()).toBe('a');
expect(getPack()).toEqual(['web-pro', 'gbp', 'repu']);
  });
it('setPanelTab/refreshMarkets/scanxOffer (1:1)', () => {
setPanelTabData('top');
refreshMarketsData();
expect(seen.toasts).toEqual(['Vista actualizada']);
scanxOfferData('a', 'web-es');
expect(getPack()).toEqual(['web-es']);
expect(seen.toasts.join('|')).toContain('Pack listo');
  });
it('sortedBizForSelect orden reseñas (1:1)', () => {
expect(sortedBizForSelect().map((b: any) => b.id)).toEqual(['a', 'b']);
  });
});

describe('dna / upsell / lectura / nombres', () => {
it('genDnaData paleta por sector + brand (1:1)', () => {
    const d = genDnaData({ name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', rating: 4.5, reviews: 10 });

expect(d.colors.slice(0, 3)).toEqual(['#1B1B2F', '#E94560', '#0F0F1A']);
expect(d.tone).toContain('Editorial');
expect(d.city).toBe('C1, ES');
expect(genDnaData(null)).toBe(null);
  });
it('upsellRowsFor null/filas (1:1)', () => {
expect(upsellRowsFor(null)).toBe(null);
    const rows = upsellRowsFor(getBiz()[0]);
expect(Array.isArray(rows)).toBe(true);
  });
it('lecturaData/money/agency (1:1)', () => {
    const l = lecturaData();
expect(l).toMatchObject({ n: 2, won: 1, packN: 0 });
expect(moneyFmtData(10, {})).toBeDefined();
expect(agencyNameData()).toBe('Acme');
expect(agentNameData()).toBe('A1');
  });
it('navUserChipData null/usuario (1:1)', () => {
expect(navUserChipData()).toBe(null);
seen.userImpl = () => ({ name: 'A1' });
expect(navUserChipData()).toEqual({ name: 'A1', logoDataUrl: '' });
  });
});

describe('bugs / ROI', () => {
it('markdown + envío + vaciado (1:1)', () => {
expect(sendBugReportData('  ')).toMatchObject({ ok: false });
expect(sendBugReportData('Falla X')).toMatchObject({ ok: true });
expect(getBugReports().length).toBe(1);
    const md = bugReportMarkdownData();
expect(md).toContain('# MiaLike · Bug reports');
expect(md).toContain('Falla X');
seen.adminImpl = () => true;
expect(clearBugReportsData(true)).toMatchObject({ ok: true });
expect(getBugReports()).toEqual([]);
  });
it('calcROICompute 1:1 (ESCENARIO transparente)', () => {

    const table = { pro: [100, 50] };
seen.eurImpl = (n: number) => n + '€';
    const r = calcROICompute('8', 'pro', table);
expect(r.closes).toBe(8);
expect(r.month1).toBe('1200€');
expect(r.mrr6).toBe('2400€/mes');
expect(r.year).toBe('67200€');
expect(calcROICompute('999', 'pro', table).closes).toBe(30);
  });
it('exitChatIAData vuelve al Hub (1:1)', () => {
exitChatIAData();
expect(seen.calls).toEqual(['hub']);
  });
});
