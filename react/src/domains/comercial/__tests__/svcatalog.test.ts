import { describe, expect, it } from 'vitest';
import { SERVICES_DATA, SERVICES, svcById, svcMrr, svcSetup, freezeRow } from '../svcatalog';

describe('svcatalog puro', () => {
it('catálogo no vacío con ids únicos', () => {
expect(SERVICES_DATA.length).toBeGreaterThan(0);
expect(SERVICES.length).toBe(SERVICES_DATA.length);
expect(new Set(SERVICES_DATA.map((s: any) => s.id)).size).toBe(SERVICES_DATA.length);
  });
it('lookups por id', () => {
    const s: any = svcById('ficha-vende');
expect(s && s.setup).toBe(249);
expect(svcMrr('ficha-vende')).toBe(0);
expect(svcSetup('no-existe')).toBe(0);
expect(svcById('no-existe')).toBeNull();
  });
it('freezeRow fusiona tupla+props', () => {
    const r: any = freezeRow({ a: 1 }, ['x']);
expect(r[0]).toBe('x');
expect(r.a).toBe(1);
  });
});
