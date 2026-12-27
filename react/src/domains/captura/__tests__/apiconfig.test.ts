import { describe, expect, it } from 'vitest';
import { OVERPASS_TIMEOUT_MS, SMSPOOL_BASE } from '../apiconfig';

describe('apiconfig puro', () => {
it('valores intactos', () => {
expect(OVERPASS_TIMEOUT_MS).toBe(12000);
expect(SMSPOOL_BASE).toBe('https://api.smspool.net');
  });
});
