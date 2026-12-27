import { describe, expect, it } from 'vitest';
import { needsBookingSector, hasBookingSignals } from '../booking';

describe('booking puro', () => {
it('needsBookingSector: peluquería sí, agencia no', () => {
expect(needsBookingSector({ sector: 'Peluquería' })).toBe(true);
expect(needsBookingSector({ sector: 'Agencia SEO' })).toBe(false);
expect(needsBookingSector({})).toBe(false);
  });
it('hasBookingSignals: flags, manual y urls', () => {
expect(hasBookingSignals({ hasBooking: true })).toBe(true);
expect(hasBookingSignals({ hasBooking: false, _bookingManual: true })).toBe(false);
expect(hasBookingSignals({ website: 'https://x.calendly.com/y' })).toBe(true);
expect(hasBookingSignals({ website: 'https://foo.com' })).toBe(false);
  });
});
