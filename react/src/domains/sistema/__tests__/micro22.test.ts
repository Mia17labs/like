import { describe, expect, it } from 'vitest';
import { smsStatusLabel } from '../../comercial/sms';
import { normalizePhone } from '../../sistema/phones';
import { isoDate } from '../../sistema/dates';

describe('micro-extracciones C22', () => {
it('smsStatusLabel: mapa + fallback', () => {
expect(smsStatusLabel(1)).toBe('Pendiente');
expect(smsStatusLabel(3)).toBe('Completado');
expect(smsStatusLabel(8)).toBe('Activando');
expect(smsStatusLabel(99)).toBe('Estado 99');
  });
it('normalizePhone: dígitos, 00 fuera, 9-10 dígitos antepone dial (isoDial por import)', () => {
expect(normalizePhone({ phone: '+34 600-123-456', country: 'ES' })).toBe('34600123456');
expect(normalizePhone({ phone: '0034600123456' })).toBe('34600123456');
expect(normalizePhone({ phone: '600123456', country: 'ES' })).toBe('34600123456');
expect(normalizePhone({})).toBe('');
expect(normalizePhone(null)).toBe('');
  });
it('isoDate: YYYY-MM-DD local', () => {
expect(isoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
expect(isoDate(new Date(2026, 11, 31))).toBe('2026-12-31');
  });
});
