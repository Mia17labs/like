import { describe, expect, it } from 'vitest';
import { buildOverpassQuery } from '../overpass';

describe('overpass puro', () => {
it('clamp + around con 6 decimales', () => {
    const q = buildOverpassQuery(1000, 40.4168, -3.7038);
expect(q).toContain('around:1000,40.416800,-3.703800');
expect(buildOverpassQuery(1, 0, 0)).toContain('around:50,');
expect(buildOverpassQuery(999999, 0, 0)).toContain('around:50000,');
  });
});
