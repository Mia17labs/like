import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/ai-edge', () => ({
  hasServerKey: vi.fn(),
  edgeCall: vi.fn(),
  refreshServerKeys: vi.fn(),
  listOrModelsServer: vi.fn(),
  __resetAiEdgeForTests: vi.fn(),
}));

vi.mock('../../../lib/prov-fetch', () => ({
  sbOn: () => true,
  provFetch: vi.fn(),
  provJson: vi.fn(),
  provText: vi.fn(),
  provBlob: vi.fn(),
  listModelsServer: vi.fn(),
  chatViaProv: vi.fn(),
  parseOpenAIChat: (d: unknown) => {
    const c = (d || {}) as { choices?: Array<{ message?: { content?: unknown } }> };
    return (c.choices && c.choices[0] && c.choices[0].message && String(c.choices[0].message.content || '')) || '';
  },
}));

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabase: () => null,
  supabaseCfg: () => null,
}));

vi.mock('../models-base', async (importOriginal) => {
  const m = await importOriginal() as Record<string, unknown>;
  return { ...m, toast: vi.fn() };
});

import { listModelsServer } from '../../../lib/prov-fetch';
import { syncCustomModelsData, syncOpenCodeGoModelsData, syncOrcaRouterModelsData, testOrcaRouterData } from '../models-providers';
import { aipList } from '../models-base';

const listSrv = listModelsServer as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  listSrv.mockResolvedValue([{ id: 'x/m', name: 'M', pricing: { prompt: '0', completion: '0' } }]);
});

describe('syncs por proxy en SB (sin clave local)', () => {
  it('orca sync sin key local pide al proxy', async () => {
    const r = await syncOrcaRouterModelsData('', false);
    expect(listSrv).toHaveBeenCalledWith('orcarouter', '/v1/models', undefined);
    expect(r.rows).toBeGreaterThan(0);
  });
  it('orca test por proxy no persiste y cuenta', async () => {
    const r = await testOrcaRouterData();
    expect(r).toMatchObject({ ok: true, n: 1 });
  });
  it('go sync por proxy', async () => {
    const n = await syncOpenCodeGoModelsData('', true);
    expect(listSrv).toHaveBeenCalledWith('opencodego', '/inference/go/v1/models', undefined);
    expect(n).toBe(1);
  });
  it('go sync limpia el sufijo de proveedor en las etiquetas', async () => {
    listSrv.mockResolvedValueOnce([{ id: 'deepseek-v4.1-flash', name: 'DeepSeek V4.1 Flash 1214, OpenCode Go' }]);
    await syncOpenCodeGoModelsData('', true);
    const row = aipList().find((p) => p[0] === 'deepseek-v4.1-flash');
    expect(row && row[3]).toBe('DeepSeek V4.1 Flash 1214');
  });
  it('custom sync por proxy con base (sin key)', async () => {
    const n = await syncCustomModelsData('https://api.x.com/v1', '', true);
    expect(listSrv).toHaveBeenCalledWith('custom', '/models', { _base: 'https://api.x.com/v1' });
    expect(n).toBe(1);
  });
});
