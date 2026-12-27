import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(root, 'src');

function walk(dir: string, acc: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e === 'node_modules' || e === 'dist') continue;
walk(p, acc);
    } else if (p.endsWith('.test.ts') || p.endsWith('.test.tsx')) {

      if (!p.endsWith('serializer-guard.test.ts')) acc.push(p);
    }
  }
  return acc;
}

const ALLOW: Record<string, string> = {

'src/domains/genera/__tests__/xss.test.tsx': 'FINAL',
};

describe('serializer-guard', () => {
it('0 renderToStaticMarkup fuera de ALLOW', () => {
    const bad: string[] = [];
    for (const f of walk(SRC)) {
      const rel = relative(root, f);
      const t = readFileSync(f, 'utf8');
      if (t.includes('renderToStaticMarkup') && !(rel in ALLOW)) bad.push(rel);
    }
expect(bad).toEqual([]);
  });
it('ALLOW sin entradas podridas (toda entrada sigue serializando)', () => {
    const stale: string[] = [];
    for (const rel of Object.keys(ALLOW)) {
      const t = readFileSync(join(root, rel), 'utf8');
      if (!t.includes('renderToStaticMarkup')) stale.push(rel);
    }
expect(stale).toEqual([]);
  });
});
