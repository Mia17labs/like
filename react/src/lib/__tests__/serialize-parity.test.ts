import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serializeState } from '../persist';
import { seedS } from '../../store/testSeed';

const fix = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const load = (n: string): unknown => JSON.parse(readFileSync(join(fix, n), 'utf8'));
const norm = (p: unknown): unknown => ({ ...(p as Record<string, unknown>), exportedAt: 'NORMALIZED' });

const CASES: Array<{ input: string; opts?: { withSecrets?: boolean }; exp: string }> = [
  { input: 'f3a-in-full.json', exp: 'f3a-full-default.json' },
  { input: 'f3a-in-full.json', opts: { withSecrets: false }, exp: 'f3a-full-nosecrets.json' },
  { input: 'f3a-in-sparse.json', exp: 'f3a-sparse-default.json' },
  { input: 'f3a-in-sparse.json', opts: { withSecrets: false }, exp: 'f3a-sparse-nosecrets.json' },
  { input: 'f3a-in-probe.json', exp: 'f3a-probe-default.json' },
  { input: 'f3a-in-probe.json', opts: { withSecrets: false }, exp: 'f3a-probe-nosecrets.json' },
];

describe('serializeState espejo', () => {
  for (const c of CASES) {
it('clava ' + c.exp, () => {
seedS(load(c.input) as Record<string, unknown>);
      const out = serializeState(c.opts ?? {});
expect(norm(out)).toEqual(load(c.exp));
    });
  }
});
