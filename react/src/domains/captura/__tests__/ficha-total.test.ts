import { describe, expect, it } from 'vitest';
import { PLACES_MASK } from '../fuentes-places';
import { RESOLVE_MASK, toCandidates, buildResolveText } from '../ficha-places';

describe('máscaras y mapeo del resolver', () => {
  it('máscara de la ficha lleva dirección/plusCode/horario actual/links Maps (con o sin server)', () => {
    for (const campo of ['formattedAddress', 'plusCode', 'currentOpeningHours', 'googleMapsLinks', 'internationalPhoneNumber', 'reviews', 'photos', 'regularOpeningHours']) {
      expect(PLACES_MASK).toContain(campo);
    }
    expect(RESOLVE_MASK).toContain('places.id');
    expect(RESOLVE_MASK).toContain('places.formattedAddress');
  });

  it('toCandidates: mapea solo lo real y filtra sin id/sin nombre', () => {
    const raw = {
      places: [
        { id: 'p1', displayName: { text: 'Café Luz' }, formattedAddress: 'C. Falsa 123, Madrid', rating: 4.5, userRatingCount: 12 },
        { id: '', displayName: { text: 'Sin id' } },
        { displayName: { text: 'Sin id 2' } },
        null,
      ],
    };
    const c = toCandidates(raw);
    expect(c).toEqual([
      { id: 'p1', name: 'Café Luz', formattedAddress: 'C. Falsa 123, Madrid', rating: 4.5, reviews: 12 },
    ]);
    expect(toCandidates(null)).toEqual([]);
    expect(toCandidates({ places: 'no-array' })).toEqual([]);
  });

  it('buildResolveText: nombre + ciudad (o dirección real de la ficha)', () => {
    expect(buildResolveText('Café Luz', 'Madrid')).toBe('Café Luz, Madrid');
    expect(buildResolveText('Café Luz', '', 'C. Falsa 123')).toBe('Café Luz, C. Falsa 123');
    expect(buildResolveText('', 'Madrid')).toBe('Madrid');
    expect(buildResolveText()).toBe('');
  });
});
