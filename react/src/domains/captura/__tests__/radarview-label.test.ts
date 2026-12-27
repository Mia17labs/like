import { describe, expect, it } from 'vitest';
import { srcLabelText } from '../radar-results';

describe('srcLabelText', () => {
it('sin barrido: presencia manda (no local)', () => {
expect(srcLabelText(null, true)).toBe('Google Places + OSM');
expect(srcLabelText({}, false)).toBe('OpenStreetMap');
expect(srcLabelText({ lastSrc: [] }, true)).toBe('Google Places + OSM');
  });
it('con barrido: lo usado de verdad', () => {
expect(srcLabelText({ lastSrc: ['google', 'osm'] }, false)).toBe('Último: Google Places + OSM');
expect(srcLabelText({ lastSrc: ['osm'] }, true)).toBe('Último: OSM');
expect(srcLabelText({ lastSrc: ['google'] }, false)).toBe('Último: Google Places');
expect(srcLabelText({ lastSrc: ['foursquare', 'azuremaps'] }, false)).toBe('Último: Foursquare + Azure Maps');
  });
});
