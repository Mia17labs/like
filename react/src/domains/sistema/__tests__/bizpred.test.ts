import { describe, expect, it } from 'vitest';
import { hasRealWeb, hasRealContact, isHotBiz, sortByReal } from '../bizpred';

describe('bizpred puro', () => {
it('web/contacto/caliente', () => {
expect(hasRealWeb({ website: 'x' })).toBe(true);
expect(hasRealWeb({})).toBe(false);
expect(hasRealContact({ phone: '600 123 456' })).toBe(true);
expect(hasRealContact({})).toBe(false);
expect(isHotBiz({ stage: 'nuevo', phone: '600123456' })).toBe(true);
expect(isHotBiz({ stage: 'nuevo', website: 'x', phone: '1' })).toBe(false);
  });
it('sortByReal: reseñas desc, dist asc', () => {
    const s = sortByReal([{ reviews: 1, dist: 9 }, { reviews: 5, dist: 1 }]);
expect(s[0].reviews).toBe(5);
  });
});
