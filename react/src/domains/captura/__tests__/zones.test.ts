import { describe, expect, it } from 'vitest';
import * as zonesMod from '../zones';
import { buildRadarZoneOptions } from '../zones';

describe('zones sin hardcode', () => {
it('no exporta tabla nacional ni helpers de scope', () => {
    const m = zonesMod as unknown as Record<string, unknown>;
expect(m.NATIONAL_ZONES).toBeUndefined();
expect(m.isNationalZone).toBeUndefined();
expect(m.hubsForZone).toBeUndefined();
expect(typeof buildRadarZoneOptions).toBe('function');
  });
it('buildRadarZoneOptions: sin CITIES → No matches', () => {
expect(buildRadarZoneOptions('', 'zzz-no-match').trim()).toBe('<option value="">No matches</option>');
  });
});
