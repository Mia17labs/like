import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));

let script: Array<'ok' | 'fail'> = [];
vi.mock('../../../lib/utils', async (orig) => {
  const m = await orig<typeof import('../../../lib/utils')>();
  const res = () => {
    const step = script.shift() || 'fail';
    return step === 'ok'
? { ok: true, status: 200, blob: async () => new Blob(['x']), text: async () => '' }
: { ok: false, status: 500, blob: async () => new Blob([]), text: async () => 'boom' };
  };
  return { ...m, fetchWithTimeout: vi.fn(async () => res()), modFetch: vi.fn(async () => res()) };
});

import { mediaGenHuggingFaceData, mediaGenStabilityData } from '../media-providers';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';
import { seedS } from '../../../store/testSeed';

let n = 0;
let created: string[] = [];
let revoked: string[] = [];
beforeEach(() => {
seedS({});
__resetAiKeysForTests({ huggingface: 'hf', stability: 'st' });
n = 0;
created = [];
revoked = [];
vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
    const u = 'blob:' + ++n;
created.push(u);
    return u;
  });
vi.spyOn(URL, 'revokeObjectURL').mockImplementation((u: string) => {
revoked.push(u);
  });
});
afterEach(() => vi.restoreAllMocks());

describe('F26 blobs parciales', () => {
  for (const [name, gen] of [['HF', mediaGenHuggingFaceData], ['Stability', mediaGenStabilityData]] as const) {
it(name + ': i=0 OK, i=1 falla → las creadas se revocan', async () => {
script = ['ok', 'fail'];
      await expect(gen('p', 3)).rejects.toThrow();
expect(created).toEqual(['blob:1']);
expect(revoked).toEqual(['blob:1']);
    });
it(name + ': éxito → nada revocado (la UI las usa)', async () => {
script = ['ok', 'ok'];
      const out = await gen('p', 2);
expect(out.map((o) => o.url)).toEqual(['blob:1', 'blob:2']);
expect(revoked).toEqual([]);
    });
  }
});
