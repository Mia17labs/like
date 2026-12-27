import { describe, expect, it } from 'vitest';
import { isoDayUTC, hmsEs, dateTimeEs, dateEs, shortDateTimeEs } from '../dates';

describe('dates (O4B: formas únicas)', () => {
  it('isoDayUTC: día UTC estable', () => {
    expect(isoDayUTC(new Date(Date.UTC(2026, 0, 5, 23, 30)))).toBe('2026-01-05');
  });
  it('hmsEs: HH:MM:SS', () => {
    expect(hmsEs(new Date(2026, 0, 5, 4, 3, 2))).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });
  it('dateTimeEs/dateEs: no vacíos y distintos', () => {
    const d = new Date(2026, 0, 5, 4, 3, 2);
    expect(dateTimeEs(d).length).toBeGreaterThan(8);
    expect(dateEs(d).length).toBeGreaterThan(4);
    expect(dateTimeEs(d)).not.toBe(dateEs(d));
  });
  it('shortDateTimeEs: forma corta con hora', () => {
    expect(shortDateTimeEs(new Date(2026, 0, 5, 4, 3, 2))).toMatch(/4:03|04:03/);
  });
});
