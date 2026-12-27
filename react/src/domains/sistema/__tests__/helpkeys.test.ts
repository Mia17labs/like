import { describe, expect, it } from 'vitest';

import { HELP_CONTENT } from '../helpcontent';

describe('help content (lado React)', () => {
it('≥90 keys con shape válida', () => {
    const hc = HELP_CONTENT as Record<string, any>;
    const keys = Object.keys(hc);
expect(keys.length).toBeGreaterThanOrEqual(90);
    for (const k of keys) {
      for (const f of ['title', 'body', 'where']) {
expect(typeof hc[k][f] === 'string' && hc[k][f].length > 0, k + '.' + f).toBe(true);
      }
    }
  });
});
