import { describe, expect, it } from 'vitest';
import { applyPlaceContactRoute, contactRoutes, isContactable, mergeOsmIntoGoogle, placeItemsMatch, rescueOsmEmailOnSameName } from '../contactability';
import type { BizItem } from '../../../store/slices/biz';

const biz = (o: Partial<BizItem>): BizItem => o as BizItem;

describe('contactability', () => {
  it('rutas de contacto reales: tel ≥7 dígitos, email con @, web', () => {
    expect(contactRoutes(biz({ phone: '600 111 222' }))).toMatchObject({ tel: true, email: false, web: false });
    expect(contactRoutes(biz({ phone: '123' })).tel).toBe(false);
    expect(contactRoutes(biz({ email: 'a@b.es' })).email).toBe(true);
    expect(contactRoutes(biz({ email: 'noat' })).email).toBe(false);
    expect(contactRoutes(biz({ website: 'x.es' })).web).toBe(true);
    expect(contactRoutes(biz({ websiteUri: 'https://x.es' })).web).toBe(true);
    expect(contactRoutes(biz({}))).toMatchObject({ tel: false, email: false, web: false });
  });

  it('isContactable: basta una vía real', () => {
    expect(isContactable(biz({ phone: '600111222' }))).toBe(true);
    expect(isContactable(biz({ phone: '60' }))).toBe(false);
    expect(isContactable(null)).toBe(false);
  });

  it('match place↔item: nombre (igual o prefijo) y proximidad', () => {
    expect(placeItemsMatch({ displayName: { text: 'Peluquería Lola' }, location: { latitude: 40.4, longitude: -3.7 } }, { name: 'Taller Paco', lat: 40.4, lng: -3.7 })).toBe(false);
    expect(placeItemsMatch({ displayName: { text: 'Café Peñón' } }, { name: 'cafe penon' })).toBe(true);
    expect(placeItemsMatch({ displayName: { text: 'Bar Pepe' }, location: { latitude: 40.42, longitude: -3.7 } }, { name: 'Bar Pepe', lat: 41.39, lng: 2.17 })).toBe(false);
    expect(placeItemsMatch({ displayName: { text: 'Bar Pepe' }, location: { latitude: 40.4201, longitude: -3.7001 } }, { name: 'Bar Pepe', lat: 40.42, lng: -3.7 })).toBe(true);
    expect(placeItemsMatch({ displayName: { text: 'Bar Pepe' } }, { name: 'Bar' })).toBe(false);
    expect(placeItemsMatch({ displayName: { text: 'Bar Pepe' }, location: { latitude: 40.4201, longitude: -3.7001 } }, { name: 'Bar', lat: 40.42, lng: -3.7 })).toBe(true);
  });

  it('applyPlaceContactRoute: solo une el teléfono si falta y avisa si recupera vía', () => {
    const a = biz({ name: 'A' });
    expect(applyPlaceContactRoute(a, { nationalPhoneNumber: '600111222', rating: 4, userRatingCount: 9, googleMapsUri: 'm', location: { latitude: 1, longitude: 2 } })).toBe(true);
    expect(a.phone).toBe('600111222');
    expect(a.reviews).toBe(9);
    expect(a.mapsUri).toBe('m');
    const b = biz({ name: 'B', phone: '650000000' });
    expect(applyPlaceContactRoute(b, { nationalPhoneNumber: '600111222' })).toBe(false);
    expect(b.phone).toBe('650000000');
  });

  it('mergeOsmIntoGoogle: Google manda en tel, hereda email OSM y marca linaje', () => {
    const g = biz({ phone: '600111222', name: 'G' });
    const o = biz({ phone: '999', email: 'o@x.es', sources: { osm: { id: 'node:1' } } });
    mergeOsmIntoGoogle(g, o);
    expect(g.phone).toBe('600111222');
    expect(g.email).toBe('o@x.es');
    const srcs = g.sources || {};
    expect((srcs.osm as { merged: boolean }).merged).toBe(true);
    expect((srcs.osm as { id?: string }).id).toBe('node:1');
    const g2 = biz({ name: 'G2' });
    mergeOsmIntoGoogle(g2, biz({ name: 'O2', phone: '961000111' }));
    expect(g2.phone).toBe('961000111');
  });

  it('rescueOsmEmailOnSameName: completa el email y marca la fuente sin pisar lo previo', () => {
    const g = biz({ name: 'N' });
    rescueOsmEmailOnSameName(g, { email: 'norte@bar.es' }, 'node:2');
    expect(g.email).toBe('norte@bar.es');
    const srcs = g.sources || {};
    expect((srcs.osm as { email?: boolean }).email).toBe(true);
    expect((srcs.osm as { id?: string }).id).toBe('node:2');
    const g2 = biz({ name: 'M', email: 'x@x.es' });
    rescueOsmEmailOnSameName(g2, { email: 'o@x.es' });
    expect(g2.email).toBe('x@x.es');
  });
});
