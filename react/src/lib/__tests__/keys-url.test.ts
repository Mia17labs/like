import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../store/slices/admin', () => ({
  getAdmin: () => ({}),
  syncAdminFromS: () => {},
}));
vi.mock('../../../store/slices/auth', () => ({
  getAuth: () => ({ userId: 'u1', role: 'admin' }),
  syncAuthFromS: () => {},
}));
vi.mock('../../../store/slices/aiKeys', () => ({
  getAiKeys: () => ({}),
  syncAiKeysFromS: () => {},
}));
vi.mock('../../../store/slices/conn', () => ({
  getConn: () => ({}),
  syncConnFromS: () => {},
}));
vi.mock('../../../store/slices/biz', () => ({
  getBiz: () => [],
  setBizSlice: () => {},
  syncBizFromS: () => {},
}));
vi.mock('../supabase', () => ({
  supabaseReady: () => true,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => null,
}));
vi.mock('../ai-edge', () => ({
  hasServerKey: (p?: string) => p === 'places',
}));

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { accessKeyForData, isVaultSentinel } from '../access';
import { googlePhotoUrl } from '../../domains/captura/fuentes';

describe('centinela', () => {
  it('isVaultSentinel solo casa con vault', () => {
    expect(isVaultSentinel('vault')).toBe(true);
    expect(isVaultSentinel('')).toBe(false);
    expect(isVaultSentinel('sk-abc')).toBe(false);
    expect(isVaultSentinel(undefined)).toBe(false);
  });
  it('en SB sin local: centinela, y googlePhotoUrl no lo emite', () => {
    expect(accessKeyForData('places')).toBe('vault');
    expect(googlePhotoUrl('places/xxx/photos/y', 800)).toBe('');
  });
  it('inventario pineado: toda URL-con-clave vive en rama local (!sbOn)', () => {
    const root = join(__dirname, '..', '..', '..');
    
    const allow: Record<string, number> = {
      'src/domains/captura/ds-async.ts': 2,
      'src/domains/captura/finder.tsx': 1,
      'src/domains/captura/fuentes.ts': 6,
      'src/domains/captura/fuentes-places.ts': 3,
      'src/domains/captura/radarbox.tsx': 1,
      'src/domains/intel/adapters.ts': 1,
      'src/domains/intel/enrich-run.ts': 2,
      'src/domains/intel/intel-net.ts': 1,
      'src/domains/intel/intel-osint.ts': 1,
    };
    const re = /api_key=' \+|\?key=' \+|&key=' \+|subscription-key=' \+|bot' \+/gi;
    for (const f of Object.keys(allow)) {
      const src = readFileSync(join(root, f), 'utf8');
      const n = (src.match(re) || []).length;
      expect(n, f + ': sitios URL-con-clave').toBe(allow[f]);
      expect(src.indexOf('sbOn') >= 0, f + ': sin rama sbOn').toBe(true);
    }
  });
});
