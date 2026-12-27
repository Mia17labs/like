import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { measure } from '../../../scripts/bundle-budget.mjs';

describe('bundle-budget measure', () => {
it('inicial = entrada + preloads; total = todos los JS', () => {
    const d = mkdtempSync(join(tmpdir(), 'bb-'));
    try {
mkdirSync(join(d, 'assets'));
writeFileSync(join(d, 'index.html'), '<script type="module" src="/assets/index-AAAAAAAA.js"></script><link rel="modulepreload" href="/assets/vendor-BBBBBBBB.js">');
writeFileSync(join(d, 'assets', 'index-AAAAAAAA.js'), 'a'.repeat(100));
writeFileSync(join(d, 'assets', 'vendor-BBBBBBBB.js'), 'b'.repeat(300));
writeFileSync(join(d, 'assets', 'lazy-CCCCCCCC.js'), 'c'.repeat(50));
      const m = measure(d);
expect(m.initialRaw).toBe(400);
expect(m.totalRaw).toBe(450);
expect(m.maxChunk).toBe('vendor.js');
expect(m.jsFiles).toBe(3);
    } finally {
rmSync(d, { recursive: true, force: true });
    }
  });
});
