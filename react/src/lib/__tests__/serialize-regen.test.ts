
import { describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serializeState } from '../persist';
import { seedS } from '../../store/testSeed';

const fix = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const CASES: Array<{ input: string; opts?: { withSecrets?: boolean }; exp: string }> = [
  { input: 'f3a-in-full.json', exp: 'f3a-full-default.json' },
  { input: 'f3a-in-full.json', opts: { withSecrets: false }, exp: 'f3a-full-nosecrets.json' },
  { input: 'f3a-in-sparse.json', exp: 'f3a-sparse-default.json' },
  { input: 'f3a-in-sparse.json', opts: { withSecrets: false }, exp: 'f3a-sparse-nosecrets.json' },
  { input: 'f3a-in-probe.json', exp: 'f3a-probe-default.json' },
  { input: 'f3a-in-probe.json', opts: { withSecrets: false }, exp: 'f3a-probe-nosecrets.json' },
];

const norm = (p: unknown): unknown => ({ ...(p as Record<string, unknown>), exportedAt: 'NORMALIZED' });

describe('regenerador de claves de persistencia', () => {
  it('clavos S-CERO-F3a (diff + escritura si REGEN_GOLDENS=1)', () => {
    if (process.env.REGEN_GOLDENS !== '1') {
      console.log('[regen] saltado (env REGEN_GOLDENS=1 para regenerar)');
      return;
    }
    for (const c of CASES) {
      seedS(JSON.parse(readFileSync(join(fix, c.input), 'utf8')));
      const out = norm(serializeState(c.opts ?? {}));
      
      writeFileSync(join(fix, c.exp), JSON.stringify(out, null, ' ') + '\n');
      expect(norm(JSON.parse(readFileSync(join(fix, c.exp), 'utf8')))).toEqual(out);
      console.log('[regen] escrito ' + c.exp);
    }
  });
});
