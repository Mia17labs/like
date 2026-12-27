import { describe, expect, it } from 'vitest';
import { deliveryProgressOf, DELIVERY_STEPS } from '../delivery';

const STEPS = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];

describe('deliveryProgressOf', () => {
it('cuenta hechos y porcentaje', () => {
expect(deliveryProgressOf({ delivery: { done: { a: true, c: true } } }, STEPS)).toEqual({ done: 2, total: 4, pct: 50 });
expect(deliveryProgressOf({ delivery: { done: {} } }, STEPS)).toEqual({ done: 0, total: 4, pct: 0 });
expect(deliveryProgressOf({ delivery: { done: { a: 1, b: 1, c: 1, d: 1 } } }, STEPS)).toEqual({ done: 4, total: 4, pct: 100 });
  });
it('robusto sin delivery', () => {
expect(deliveryProgressOf({}, STEPS)).toEqual({ done: 0, total: 4, pct: 0 });
expect(deliveryProgressOf(null, STEPS)).toEqual({ done: 0, total: 4, pct: 0 });
  });
it('DELIVERY_STEPS: 8 pasos con id+label (C76)', () => {
expect(DELIVERY_STEPS).toHaveLength(8);
expect(DELIVERY_STEPS[0]).toEqual({ id: 'brief', label: 'Brief firmado / datos del negocio' });
  });
});
