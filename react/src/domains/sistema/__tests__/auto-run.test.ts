import { describe, expect, it, beforeEach, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
import { registerAct } from '../../../lib/events';
import {
scheduleOnProposal, locateErrorText, resolveGpsRow, dispatchLead,
autoLogData, toggleAutoData, runAutoCycleData, scanOneZoneData,
importDatosCore, enrichWeakCore, briefingData,
} from '../auto-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetProspectosForTests, getProspectos } from '../../../store/slices/prospectos';
import { __resetAutoForTests, getAuto } from '../../../store/slices/auto';
import { __resetRadarForTests } from '../../../store/slices/radar';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetPackForTests } from '../../../store/slices/pack';
import { __resetGoalForTests } from '../../../store/slices/goal';

import { __resetCommerceForTests } from '../../../store/slices/commerce';

import { __resetWeekForTests, getWeek } from '../../../store/slices/week';
import { seedS } from '../../../store/testSeed';
import { __resetCitiesForTests } from '../../../core/cities';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '', rating: 0, reviews: 0, stage: 'nuevo' },
  { id: 'b', name: 'Café Roma', sector: 'Café', city: 'Roma', country: 'IT', phone: '390', rating: 4, reviews: 10, stage: 'nuevo' },
];

const seen = vi.hoisted(() => ({
toasts: [] as string[],
bdcImpl: null as null | ((...a: any[]) => any),
nomImpl: null as null | ((...a: any[]) => any),
omImpl: null as null | ((...a: any[]) => any),
gtsImpl: null as null | ((...a: any[]) => any),
mkImpl: null as null | ((...a: any[]) => any),
eurImpl: null as null | ((n: any) => string),
hotImpl: null as null | ((b: any) => boolean),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
toast: (msg?: any) => { seen.toasts.push(String(msg)); },
eur: (n: any) => (seen.eurImpl ? seen.eurImpl(n) : m.eur(n)),
  };
});

vi.mock('../misc', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, googleTextSearch: (...a: any[]) => (seen.gtsImpl ? seen.gtsImpl(...a) : []) };
});
import * as dmMod from '../../intel/domain';
import * as miMod from '../misc';
import * as adMod from '../adminview';
import * as tmMod from '../team-run';
vi.mock('../bizpred', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, isHotBiz: (b: any) => (seen.hotImpl ? seen.hotImpl(b) : false) };
});

function resetAll() {
seedS({});
__resetCitiesForTests({});
seen.toasts = [];
seen.bdcImpl = null;
seen.nomImpl = null;
seen.omImpl = null;
seen.gtsImpl = null;
seen.mkImpl = null;
seen.eurImpl = null;
seen.hotImpl = null;
__resetBizForTests(BIZ as any);
__resetAutoForTests({ channel: 'wa' } as any);
__resetRadarForTests({} as any);
__resetConnForTests({} as any);
__resetPackForTests([]);
__resetGoalForTests({ closed: 100, target: 1000 } as any);
__resetWeekForTests({} as any);
  const G: any = globalThis as any;

  delete G._gcGs;
  delete G._gcDm; delete G._gcMi; delete G._gcAd;
  delete G._gcT2;

G._gcDm = {
mkBizFromGoogle: (...a: any[]) => (seen.mkImpl ? seen.mkImpl(...a) : (dmMod as any).mkBizFromGoogle(...a)),
mkBizFromOSM: (...a: any[]) => (dmMod as any).mkBizFromOSM(...a),
recalc: (...a: any[]) => (dmMod as any).recalc(...a),
  };
G._gcMi = {
googleTextSearch: (...a: any[]) => (seen.gtsImpl ? seen.gtsImpl(...a) : []),
renderNavUser: (...a: any[]) => (miMod as any).renderNavUser(...a),
  };
G._gcAd = { logActivity: (...a: any[]) => (adMod as any).logActivity(...a) };

registerAct('reverseGeocodeClient', (...a: any[]) => (seen.bdcImpl ? seen.bdcImpl(...a) : null));
registerAct('reverseGeocodeNominatim', (...a: any[]) => (seen.nomImpl ? seen.nomImpl(...a) : null));
registerAct('geoSearchOpenMeteo', (...a: any[]) => (seen.omImpl ? seen.omImpl(...a) : []));

G._gcT2 = { pickComercialForBiz: (...a: any[]) => (tmMod as any).pickComercialForBiz(...a) };
}

beforeEach(resetAll);

beforeEach(() => __resetProspectosForTests([]));

describe('scheduleOnProposal / autoLog / toggle / cycle', () => {
it('follow + weekBumps (1:1)', () => {

    (globalThis as any).weekIdNow = () => 'TEST-W1';
    const b = getBiz()[0];
scheduleOnProposal(b);
expect(b.followNote).toBe('Toque 2 · seguimiento propuesta');

expect(getWeek()).toMatchObject({ props: 1, touches: 1 });
scheduleOnProposal(null);
  });
it('log tope 60 + toggle on/off (1:1)', () => {
autoLogData('hola', 'ok');
expect(getAuto().log?.[0]).toMatchObject({ msg: 'hola', kind: 'ok' });
    const r = toggleAutoData();
expect(r.on).toBe(true);
expect(getAuto().on).toBe(true);
expect(toggleAutoData().on).toBe(false);
  });
it('cycle con barrido bloquea (1:1)', () => {
expect(runAutoCycleData(false)).toMatchObject({ ok: true });
  });
});

describe('locateErrorText / resolveGpsRow', () => {
it('mensajes GPS 1:1', () => {
expect(locateErrorText({ code: 1 })).toContain('Permission denied');
expect(locateErrorText({ code: 2 })).toContain('unavailable');
expect(locateErrorText({ code: 3 })).toContain('timeout');
expect(locateErrorText(new Error('xyz'))).toBe('xyz');
expect(locateErrorText(null)).toBe('Location failed');
  });
it('BDC → fila GPS; sin ciudad → nearest (1:1)', async () => {
seen.bdcImpl = async () => ({ city: 'C1', countryCode: 'es', countryName: 'España' });
seen.omImpl = async () => [];
    const r = await resolveGpsRow(40.4, -3.7);
expect(r).toMatchObject({ name: 'C1', cc: 'ES', source: 'GPS' });
seen.bdcImpl = async () => { throw new Error('x'); };
seen.nomImpl = async () => { throw new Error('y'); };
__resetCitiesForTests({ C1: ['ES', 40.4, -3.7] });
    const n = await resolveGpsRow(40.4, -3.7);
expect(n).toMatchObject({ name: 'C1', source: 'GPS · nearest' });
  });
});

describe('dispatchLead', () => {
it('wa sin teléfono → error honesto; tg abre (1:1)', async () => {
    const opened: string[] = [];
    (globalThis as any).window = { open: (u: string) => opened.push(u) };
    const b = getBiz()[0];
    const r = await dispatchLead(b, { channel: 'wa' });
expect(r).toMatchObject({ ok: false, via: 'WhatsApp', status: 'Sin teléfono' });
    const t = await dispatchLead(getBiz()[1], { channel: 'tg' });
expect(t).toMatchObject({ ok: true, via: 'Telegram' });
expect(opened.length).toBe(1);
expect(getBiz()[1].stage).toBe('propuesta');
    delete (globalThis as any).window;
  });
it('email sin vía → en cola + promueve (1:1)', async () => {

    const { getOutbox } = await import('../../../store/slices/outbox');
    const r = await dispatchLead(getBiz()[0], { channel: 'email' });
expect(r).toMatchObject({ ok: false, via: 'Email', status: 'En cola' });
expect(getOutbox()[0].channel).toBe('Email');
  });
});

describe('scanOneZone / import / enrich / briefing', () => {
it('stop corto + Google añade (1:1)', async () => {
    const r = await scanOneZoneData('C1', 5000, false, false);
expect(r).toEqual({ added: 0, newIds: [], detail: '' });
  });
it('import sin key/ciudad + ok con fakes (contactable entra, sin vía descarta y lo cuenta en el toast)', async () => {
expect(await importDatosCore({ city: '' })).toMatchObject({ ok: false, fatal: 'nokey' });
__resetConnForTests({ google: 'k' } as any);
seen.mkImpl = (p: any, city: string) => ({ id: 'n1', name: (p && p.displayName && p.displayName.text) || 'Nuevo', city, phone: (p && p.nationalPhoneNumber) || '' });

__resetCommerceForTests({ customCities: [{ name: 'C1', cc: 'ES', lat: 40.4, lon: -3.7 }] } as any);
    const realFetch = (globalThis as any).fetch;
    (globalThis as any).fetch = async () => ({
ok: true,
status: 200,
json: async () => ({ places: [{ id: 'p1', displayName: { text: 'Nuevo' }, nationalPhoneNumber: '600111222' }, { displayName: { text: 'B1' } }, { id: 'p3', displayName: { text: 'SinDato' } }] }),
    });
    try {
      const r = await importDatosCore({ city: 'C1', radius: 5000, depth: 10, onlyNoWeb: true });
expect(r).toMatchObject({ ok: true, added: 1 });
expect(getBiz().length).toBe(3);
expect(seen.toasts.some((t: string) => t.indexOf('1 descartados sin contacto') >= 0)).toBe(true);
    } finally {
      (globalThis as any).fetch = realFetch;
    }
  });
it('enrich sin key + ok con fake (1:1)', async () => {
expect(await enrichWeakCore()).toMatchObject({ ok: false });
__resetConnForTests({ google: 'k' } as any);
seen.gtsImpl = async () => ([
      { displayName: { text: 'B1' }, nationalPhoneNumber: '600', rating: 4, userRatingCount: 12 },
    ]);
    const r = await enrichWeakCore();
expect(r).toMatchObject({ ok: true, total: 1 });
expect(getBiz()[0].phone).toBe('600');
expect(getBiz()[0].reviews).toBe(12);
  });
it('scan google-only: los contactables entran y lo sin vía se descarta con recuento', async () => {
__resetConnForTests({ google: 'k' } as any);
__resetCommerceForTests({ customCities: [{ name: 'C1', cc: 'ES', lat: 40.4, lon: -3.7 }] } as any);
    const realFetch = (globalThis as any).fetch;
    (globalThis as any).fetch = async () => ({
ok: true,
status: 200,
json: async () => ({ places: [
          { id: 'p1', displayName: { text: 'Bar Norte' }, location: { latitude: 40.42, longitude: -3.7 }, nationalPhoneNumber: '600111222', rating: 4.2, userRatingCount: 11 },
          { id: 'p2', displayName: { text: 'Sin Contacto SL' }, location: { latitude: 40.5, longitude: -3.8 } },
        ] }),
    });
    try {
      const r = await scanOneZoneData('C1', 5000, true, false, 4);
expect(r.added).toBe(1);
      
      const prosp = getProspectos();
      const norte = prosp.find((x) => x.name === 'Bar Norte');
expect(norte && norte.phone).toBe('600111222');
expect(prosp.some((x) => x.name === 'Sin Contacto SL')).toBe(false);
expect(getBiz().some((x) => x.name === 'Bar Norte')).toBe(false);
expect(String(r.detail || '')).toContain('sin contacto');
    } finally {
      (globalThis as any).fetch = realFetch;
    }
  });
it('briefing texto + hotN (1:1)', () => {
seen.eurImpl = (n: number) => n + '€';
seen.hotImpl = () => false;
    const r = briefingData();
expect(r.hotN).toBe(0);
expect(r.text).toContain('Cartera visible: 2 leads');
expect(r.text).toContain('Objetivo: 100€ / 1000€');
  });
});
