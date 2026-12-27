import { describe, expect, it, beforeEach } from 'vitest';
import { __resetProspectosForTests, getProspectos, prospectoById, prospectoToBiz, pushProspectosSlice, PROSP_CAP, patchProspectoSlice, removeProspectosSlice, setProspectosSlice } from '../prospectos';
import type { ProspectItem } from '../prospectos';

const p = (id: string, name: string, phone = ''): Record<string, unknown> => ({ id, name, phone, city: 'Madrid', country: 'ES' });

describe('store/slices/prospectos (cola de triaje de barridos)', () => {
  beforeEach(() => {
    __resetProspectosForTests([]);
  });

  it('push añade, deduplica por id y es inmutable (slice nuevo)', () => {
    pushProspectosSlice(p('a', 'Café A'), p('b', 'Café B'));
    pushProspectosSlice(p('b', 'Café B'), p('c', 'Café C'));
    const ids = getProspectos().map((x) => x.id);
    expect(ids).toEqual(['a', 'b', 'c']);
    expect(prospectoById('b')?.name).toBe('Café B');
    expect(prospectoById('zz')).toBeNull();
    pushProspectosSlice(p('', 'Sin id') as never);
    expect(getProspectos().map((x) => x.name)).toContain('Café A');
  });

  it('cap: no crece más allá de PROSP_CAP y no lanza', () => {
    const seed: Record<string, unknown>[] = [];
    for (let i = 0; i < PROSP_CAP; i++) seed.push(p('k' + i, 'B' + i));
    setProspectosSlice(seed as never);
    expect(pushProspectosSlice(p('extra', 'Overflow')).length).toBe(PROSP_CAP);
    expect(prospectoById('extra')).toBeNull();
  });

  it('patch actualiza el contact field del id dado (re-chequeo tras enriquecer)', () => {
    pushProspectosSlice(p('a', 'Café A'));
    patchProspectoSlice('a', { phone: '600111222' } as never);
    expect(prospectoById('a')?.phone).toBe('600111222');
    expect(getProspectos().length).toBe(1);
  });

  it('remove saca por ids (promoción = remove + push en cartera) y devuelve el resto', () => {
    pushProspectosSlice(p('a', 'A', '600'), p('b', 'B'), p('c', 'C'));
    removeProspectosSlice(['a', 'c']);
    expect(getProspectos().map((x) => x.id)).toEqual(['b']);
    expect(prospectoById('a')).toBeNull();
    removeProspectosSlice([]);
    expect(getProspectos().length).toBe(1);
  });

  it('prospectoToBiz : registro limpio sin contabilidad del barrido', () => {
    const pr = { id: 'k1', name: 'Café K', city: 'Madrid', country: 'ES', addedAt: 123456, zone: 'Madrid' } as ProspectItem;
    const b = prospectoToBiz(pr);
    expect(b).toMatchObject({ id: 'k1', name: 'Café K' });
    expect(Object.keys(b)).not.toContain('addedAt');
    expect(Object.keys(b)).not.toContain('zone');
  });
});
