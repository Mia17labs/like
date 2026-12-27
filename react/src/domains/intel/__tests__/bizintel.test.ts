import { describe, expect, it } from 'vitest';
import {
biNormText,
biNormDomain,
biNormPhone,
biRoundCoord,
canonicalBusinessKey,
emptyCanonical,
normalizeProviderRecord,
mergeBusinessRecords,
dedupeBusinessRecords,
aggregateReputation,
opportunitySignals,
sourceChips,
} from '../bizintel';

describe('normalización', () => {
it('texto: minúsculas, sin tildes ni ruido', () => {
expect(biNormText('Café BAR, S.L.')).toBe('cafe bar s l');
expect(biNormText(null)).toBe('');
  });
it('dominio: url/email con www/puerto/ruta fuera', () => {
expect(biNormDomain('https://WWW.Example.com:8080/a?b#c')).toBe('example.com');
expect(biNormDomain('user@mail.example.es')).toBe('mail.example.es');
expect(biNormDomain('')).toBe('');
  });
it('teléfono: dígitos, corta <7, últimos 11', () => {
expect(biNormPhone('+34 600 123 456')).toBe('34600123456');
expect(biNormPhone('123')).toBe('');
  });
it('coord: redondeo y null si no finita', () => {
expect(biRoundCoord(1.234567, 3)).toBe(1.235);
expect(biRoundCoord('x')).toBe(null);
  });
});

describe('identidad canónica', () => {
it('prioridad pid > tel > geo > nombre+ciudad > nombre (dominio solo confirmación)', () => {
expect(canonicalBusinessKey({ placeId: 'P1', website: 'https://bar.es', phone: '6001' })).toBe('pid:P1');
expect(canonicalBusinessKey({ website: 'https://bar.es', phone: '+34 600 123 456' })).toBe('tel:34600123456');
expect(canonicalBusinessKey({ placeId: 'P1' })).toBe('pid:P1');
expect(canonicalBusinessKey({ lat: 40.1, lng: -3.7, name: 'Bar' })).toBe('geo:40.1,-3.7|bar');
expect(canonicalBusinessKey({ name: 'Bar', city: 'C1' })).toBe('nc:bar|c1');
expect(canonicalBusinessKey({ name: 'Bar' })).toBe('n:bar');
expect(canonicalBusinessKey(null)).toBe('');
  });
it('normalize mapea proveedores y reputación google/yelp', () => {
    const o = normalizeProviderRecord({ provider: 'places', name: ' B ', rating: 4.5, reviews: 10, placeId: 'G1' });
expect(o.provider).toBe('google');
expect(o.name).toBe('B');
expect(o.reputation.google).toEqual({ rating: 4.5, reviews: 10, source: 'google' });
expect(emptyCanonical().social).toEqual({ instagram: '', facebook: '', linkedin: '', tiktok: '', youtube: '' });
  });
});

describe('merge + dedupe', () => {
it('merge prefiere más reseñas y une categorías/fuentes/contactos', () => {
    const m = mergeBusinessRecords(
      { name: 'Bar', rating: 4, reviews: 5, categories: ['a'] },
      { name: 'Bar Paco', rating: 5, reviews: 50, categories: ['a', 'b'] },
    );
expect(m.rating).toBe(5);
expect(m.reviews).toBe(50);
expect(m.categories).toEqual(['a', 'b']);
expect(m.provider).toBe('');

    const m2 = mergeBusinessRecords(
Object.assign(emptyCanonical(), { name: 'A', contacts: [{ email: 'a@x.es' }] }),
Object.assign(emptyCanonical(), { name: 'A', contacts: [{ email: 'c@y.es' }] }),
    );
expect(m2.contacts.length).toBe(2);
expect(m2.contacts.map((c: any) => c.email)).toEqual(['a@x.es', 'c@y.es']);
  });
it('dedupe colapsa por clave manteniendo orden', () => {
    const rows = dedupeBusinessRecords([
      { name: 'Bar', website: 'bar.es' },
      { name: 'Otro' },
      { name: 'BAR', website: 'http://bar.es/' },
    ]);
expect(rows.map((r: any) => r.name)).toEqual(['Bar', 'Otro']);
  });
});

describe('reputación y señales (solo hechos observados)', () => {
it('media ponderada + consistencia', () => {
    const agg = aggregateReputation({ reputation: { google: { rating: 5, reviews: 100 }, yelp: { rating: 3, reviews: 10 } } });
expect(agg.totalReviews).toBe(110);
expect(agg.consistency).toBe('inconsistent');
expect(aggregateReputation({})).toEqual({ average: null, totalReviews: 0, sources: {}, consistency: 'unknown' });
  });
it('señales: sin web/teléfono, volumen, rating, tamaño', () => {
    const s = opportunitySignals({ name: 'X', reviews: 60, rating: 3.5, employees: 10 });
expect(s.reasons.map((r: any) => r.id)).toEqual(['noWebsite', 'noPhone', 'volumeReviews', 'lowRating', 'smeSize']);
  });
it('chips capitalizan fuentes', () => {
expect(sourceChips({ provider: 'google', providerId: '1' })).toEqual(['Google']);
  });
});

describe('dedup distinct branches (same domain, different placeId)', () => {
it('franquicias: mismo dominio, distinto placeId y ubicación → 2 registros', () => {
    const r1 = {
name: 'Bar Franquicia',
website: 'https://bar-chain.es',
placeId: 'ChIJ1_madrid',
lat: 40.4168,
lng: -3.7038,
    };
    const r2 = {
name: 'Bar Franquicia',
website: 'https://bar-chain.es',
placeId: 'ChIJ2_malaga',
lat: 36.7201,
lng: -4.4203,
    };
    const result = dedupeBusinessRecords([r1, r2]);
expect(result.length).toBe(2);
expect(result[0].placeId).toBe('ChIJ1_madrid');
expect(result[1].placeId).toBe('ChIJ2_malaga');
  });

it('homónimos lejanos: mismo nombre, distinto dominio/placeId/ubicación → 2 registros', () => {
    const r1 = {
name: 'Pizzería Central',
website: 'https://pizzeria-madrid.es',
placeId: 'ChIJ3_madrid_id',
lat: 40.4168,
lng: -3.7038,
    };
    const r2 = {
name: 'Pizzería Central',
website: 'https://pizzeria-barcelona.es',
placeId: 'ChIJ4_barcelona_id',
lat: 41.3851,
lng: 2.1734,
    };
    const result = dedupeBusinessRecords([r1, r2]);
expect(result.length).toBe(2);
expect(result[0].placeId).toBe('ChIJ3_madrid_id');
expect(result[1].placeId).toBe('ChIJ4_barcelona_id');
  });

it('duplicado real: mismo placeId → 1 registro (merge prefiere más reseñas)', () => {
    const r1 = {
name: 'Bar X',
placeId: 'ChIJ_unique',
lat: 40.4,
lng: -3.7,
rating: 4,
reviews: 5,
    };
    const r2 = {
name: 'Bar X',
placeId: 'ChIJ_unique',
lat: 40.4,
lng: -3.7,
rating: 4.5,
reviews: 20,  
    };
    const result = dedupeBusinessRecords([r1, r2]);
expect(result.length).toBe(1);
expect(result[0].rating).toBe(4.5);
expect(result[0].reviews).toBe(20);
  });
});

describe('Hunter contacts preserved in normalize', () => {
it('normalizeProviderRecord copia contactos intactos', () => {
    const hunterRecord = {
provider: 'hunter',
name: 'Acme Corp',
contacts: [
        { email: 'john@acme.es', name: 'John Doe', position: 'CEO', confidence: 0.95, source: 'hunter' },
        { email: 'jane@acme.es', name: 'Jane Smith', position: 'CTO', confidence: 0.88, source: 'hunter' },
      ],
    };
    const normalized = normalizeProviderRecord(hunterRecord);
expect(normalized.contacts.length).toBe(2);
expect(normalized.contacts[0].email).toBe('john@acme.es');
expect(normalized.contacts[0].name).toBe('John Doe');
expect(normalized.contacts[1].email).toBe('jane@acme.es');
  });

it('merge fusiona contactos sin duplicar por email', () => {
    const m = mergeBusinessRecords(
      { provider: 'hunter', name: 'X', contacts: [{ email: 'a@x.es', name: 'A' }] },
      { provider: 'hunter', name: 'X', contacts: [{ email: 'b@x.es', name: 'B' }, { email: 'a@x.es', name: 'A' }] },
    );
expect(m.contacts.length).toBe(2);
expect(m.contacts.map((c: any) => c.email).sort()).toEqual(['a@x.es', 'b@x.es']);
  });
});

describe('franquicia mismo teléfono, distinta ubicación', () => {
it('dos sucursales de franquicia: mismo tel central, distinta ubicación/placeId → 2 registros', () => {
    const r1 = {
name: 'Franquicia Café',
phone: '+34 900 123 456',  
placeId: 'ChIJ1_sucursal_madrid',
lat: 40.4168,
lng: -3.7038,
    };
    const r2 = {
name: 'Franquicia Café',
phone: '+34 900 123 456',  
placeId: 'ChIJ2_sucursal_barcelona',
lat: 41.3851,
lng: 2.1734,
    };
    const result = dedupeBusinessRecords([r1, r2]);
expect(result.length).toBe(2);
expect(result[0].placeId).toBe('ChIJ1_sucursal_madrid');
expect(result[1].placeId).toBe('ChIJ2_sucursal_barcelona');
  });
});
