import { describe, expect, it } from 'vitest';
import { pad2, formatTimeParts, formatMoney, serviceLabel, serviceEconomics, closeProbability, potentialMrr, aipCostPerLead } from '../format';

describe('format puro', () => {
it('pad2/timeParts', () => {
expect(pad2(5)).toBe('05');
expect(pad2(12)).toBe('12');
    const t = formatTimeParts(new Date(2026, 0, 2, 3, 4, 5));
expect(t.h).toBe('03');
expect(t.isoDate).toBe('2026-01-02');
  });
it('formatMoney es-ES con NBSP', () => {
expect(formatMoney(249)).toBe('249 €');
  });
it('services/aip', () => {
expect(serviceLabel({ name: 'N' })).toBe('N');
expect(serviceLabel(['a', 'B'])).toBe('B');
expect(serviceEconomics(null)).toEqual({ setup: 0, mrr: 0, score: 0 });
expect(serviceEconomics({ setup: 1, mrr: 2, score: 3 })).toEqual({ setup: 1, mrr: 2, score: 3 });
expect(closeProbability({})).toBeNull();
expect(potentialMrr(['a', 'b'], () => 10)).toBe(20);
expect(aipCostPerLead({ inputPerM: 1000000, outputPerM: 0 }, 2000)).toBe(2000);
  });
});
