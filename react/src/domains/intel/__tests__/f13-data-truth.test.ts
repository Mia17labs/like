import { describe, it, expect } from 'vitest';
import { baseBiz, mkBizFromCanonical, mkBizFromGoogle, mkBizManual } from '../domain';
import { potMRR, potMRRTotal } from '../suggest';
import { BizItem } from '../../../store/slices/biz';
import { eur, fmt } from '../../../lib/dom';

describe('DATA TRUTH — rating/reviews null when unknown', () => {
it('baseBiz assigns null to rating/reviews, not 0', () => {
    const b = baseBiz('Madrid');
expect(b.rating).toBe(null);
expect(b.reviews).toBe(null);
  });

it('mkBizFromCanonical preserves null for missing rating/reviews', () => {
    const b = mkBizFromCanonical({ name: 'Local', lat: 40, lng: -3 }, 'Madrid');
expect(b?.rating).toBe(null);
expect(b?.reviews).toBe(null);
  });

it('mkBizFromCanonical preserves real 0 rating/reviews', () => {
    const b = mkBizFromCanonical({ name: 'Local', rating: 0, reviews: 0 }, 'Madrid');
expect(b?.rating).toBe(0);
expect(b?.reviews).toBe(0);
  });

it('mkBizFromGoogle uses null for missing rating/reviews', () => {
    const place = {
displayName: { text: 'Local' },
location: { latitude: 40, longitude: -3 },
rating: undefined,
userRatingCount: undefined
    };
    const b = mkBizFromGoogle(place as any, 'Madrid');
expect(b?.rating).toBe(null);
expect(b?.reviews).toBe(null);
  });

it('mkBizManual uses null for missing rating/reviews', () => {
    const b = mkBizManual('Madrid', { name: 'Local' });
expect(b?.rating).toBe(null);
expect(b?.reviews).toBe(null);
  });

it('signals.resenas is null if rating or reviews is null', () => {
    const b = mkBizFromGoogle({
displayName: { text: 'Local' },
location: { latitude: 40, longitude: -3 },
rating: undefined,
userRatingCount: undefined
    } as any, 'Madrid');
expect(b?.signals?.resenas).toBe(null);
  });

it('potMRR returns null (no real probability forecast)', () => {
    const result = potMRR({ name: 'Local' });
expect(result).toBe(null);
  });

it('fmt displays N/D for null, not 0', () => {
expect(fmt(null)).toBe('N/D');
expect(fmt(0)).not.toBe('N/D');
  });

it('eur: null = «N/D» (sin «€» colgando); undefined conserva el 0 de siempre', () => {
expect(eur(null)).toBe('N/D');
expect(eur(undefined)).toContain('0');
expect(fmt(undefined)).toBe('0');
  });

it('potMRRTotal: sin ningún dato conocido = null (N/D), no 0 €', () => {
expect(potMRRTotal([{ name: 'a' }, { name: 'b' }])).toBe(null);
expect(potMRRTotal([])).toBe(null);
  });

it('sorting with null reviews goes to end', () => {
    const items: (BizItem | undefined)[] = [
      { id: '1', reviews: 10 } as BizItem,
      { id: '2', reviews: null } as BizItem,
      { id: '3', reviews: 5 } as BizItem
    ];
    const sorted = (items.filter(Boolean) as BizItem[]).slice().sort((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0));
expect(sorted[sorted.length - 1].reviews).toBe(null);
  });

it('filter reviews >= 5 excludes null', () => {
    const items: (BizItem | undefined)[] = [
      { id: '1', reviews: 10 } as BizItem,
      { id: '2', reviews: null } as BizItem,
      { id: '3', reviews: 3 } as BizItem
    ];
    const filtered = (items.filter(Boolean) as BizItem[]).filter((b) => (b.reviews ?? 0) >= 5);
expect(filtered).toHaveLength(1);
expect(filtered[0].id).toBe('1');
  });
});
