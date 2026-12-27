import { describe, expect, it } from 'vitest';
import { GOOGLE_TYPES, NOM_CATS, OVERPASS_MIRRORS, SECTORS, autoTypes, sectorTypes, humanizeType, typeLabel, typeEs, osmSector } from '../geotypes';

describe('geotypes', () => {
it('catálogos intactos', () => {
expect(GOOGLE_TYPES).toContain('restaurant');
expect(NOM_CATS[0]).toEqual({ q: 'shop', label: 'Tiendas' });

    expect(OVERPASS_MIRRORS[0]).toBe('https://lz4.overpass-api.de/api/interpreter');
    expect(OVERPASS_MIRRORS[OVERPASS_MIRRORS.length - 1]).toBe('https://overpass.osm.ch/api/interpreter');
  });
it('humanize: guiones a espacios con mayúsculas', () => {
expect(humanizeType('pizza_restaurant')).toBe('Pizza Restaurant');
expect(humanizeType('')).toBe('');
expect(humanizeType(null)).toBe('');
  });
it('typeLabel: displayName manda; si no, humanize; si no, —', () => {
expect(typeLabel('cafe', ' Cafetería ')).toBe('Cafetería');
expect(typeLabel('coffee_shop', '')).toBe('Coffee Shop');
expect(typeLabel('', '')).toBe('—');
expect(typeEs('bar', '')).toBe('Bar');
  });
it('osmSector: prioridad shop>amenity>office>craft>fitness', () => {
expect(osmSector({ amenity: 'cafe', shop: 'bakery' })).toBe('Bakery');
expect(osmSector({ leisure: 'fitness_centre' })).toBe('Fitness Centre');
expect(osmSector({})).toBe('—');
expect(osmSector(null)).toBe('—');
  });
it('SECTORES: partición exacta de GOOGLE_TYPES (1 vez cada tipo)', () => {
    const flat = SECTORS.map((s) => s.types).reduce((a, b) => a.concat(b), [] as string[]);
expect(flat.length).toBe(GOOGLE_TYPES.length);
expect(flat.slice().sort()).toEqual(GOOGLE_TYPES.slice().sort());
expect(SECTORS.every((s) => s.id && s.label && s.types.length > 0)).toBe(true);
  });
it('sectorTypes: unión en orden + max', () => {
expect(sectorTypes(['belleza'])).toEqual(['hair_salon', 'beauty_salon', 'spa', 'nail_salon', 'barber_shop', 'tanning_studio', 'makeup_artist']);
expect(sectorTypes(['zz'])).toEqual([]);
expect(sectorTypes(['comida', 'culto']).length).toBe(15);
expect(sectorTypes(['comida'], 3)).toEqual(['restaurant', 'cafe', 'bar']);
expect(sectorTypes(['transporte']).length).toBe(12);
  });
it('autoTypes: rotativo por toda la lista (no solo comida)', () => {
    const t10 = autoTypes(10);
expect(t10.length).toBe(10);
expect(t10[0]).toBe('restaurant');
    
    const inSector = (t: string, id: string): boolean => !!SECTORS.filter((s) => s.id === id)[0].types.filter((x) => x === t).length;
    const hit = SECTORS.map((s) => s.id).filter((id) => t10.some((t) => inSector(t, id)));
expect(hit.length).toBeGreaterThan(2);
expect(autoTypes(9999)).toEqual(GOOGLE_TYPES);
expect(autoTypes(10)).toEqual(t10);
  });
});
