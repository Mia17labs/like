import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/ai-edge', () => ({
  hasServerKey: vi.fn(),
  edgeCall: vi.fn(),
  refreshServerKeys: vi.fn(),
  listOrModelsServer: vi.fn(),
  __resetAiEdgeForTests: vi.fn(),
}));

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: vi.fn(),
  supabase: vi.fn(),
  supabaseCfg: vi.fn(),
}));

vi.mock('../models-base', async (importOriginal) => {
  const m = await importOriginal() as Record<string, unknown>;
  return { ...m, toast: vi.fn() };
});

import { listOrModelsServer } from '../../../lib/ai-edge';
import { supabaseReady } from '../../../lib/supabase';
import { toast as toastSeen } from '../models-base';
import { __resetAiKeysForTests, setAiKeySlice } from '../../../store/slices/aiKeys';
import { resolveOpenRouterKeyData } from '../models-openrouter-key';
import { syncOpenRouterModelsData, testOpenRouterData } from '../models-providers';

const sbReady = supabaseReady as unknown as ReturnType<typeof vi.fn>;
const listSrv = listOrModelsServer as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  __resetAiKeysForTests();
  sbReady.mockReturnValue(false);
  listSrv.mockRejectedValue(new Error('sin-clave'));
});

describe('solo explícita > local (el Vault jamás baja)', () => {
  it('orden: explícita > local > vacío (sin caché servidor ni Vault)', async () => {
    setAiKeySlice('openrouter', 'sk-or-v1-local12345');
    await expect(resolveOpenRouterKeyData('sk-or-v1-dada12345')).resolves.toBe('sk-or-v1-dada12345');
    await expect(resolveOpenRouterKeyData()).resolves.toBe('sk-or-v1-local12345');
    __resetAiKeysForTests();
    await expect(resolveOpenRouterKeyData()).resolves.toBe('');
  });
  it('sin nada devuelve vacío sin red del proveedor', async () => {
    await expect(resolveOpenRouterKeyData()).resolves.toBe('');
  });
  it('sin clave avisa una vez por minuto (fin tormenta)', async () => {
    const t = toastSeen as unknown as ReturnType<typeof vi.fn>;
    t.mockClear();
    await expect(syncOpenRouterModelsData(undefined, false)).resolves.toMatchObject({ rows: 0 });
    await expect(syncOpenRouterModelsData(undefined, false)).resolves.toMatchObject({ rows: 0 });
    await expect(syncOpenRouterModelsData(undefined, true)).resolves.toMatchObject({ rows: 0 });
    expect(t.mock.calls.filter((c) => String(c[0]).indexOf('añade la API key') >= 0).length).toBe(1);
  });
});

describe('en SB el catálogo viene del proxy (sin secreto)', () => {
  const srvModels = [
    { id: 'x/model-a', name: 'Model A', pricing: { prompt: '0', completion: '0' }, architecture: { modality: 'text->text' } },
    { id: 'y/model-b', name: 'Model B', pricing: { prompt: '0.000002', completion: '0.000004' }, architecture: { modality: '' } },
  ];
  it('sync por proxy sin clave local ni red al proveedor', async () => {
    sbReady.mockReturnValue(true);
    setAiKeySlice('openrouter', 'sk-or-v1-local12345');
    listSrv.mockResolvedValue({ models: srvModels, credit: { limit_remaining: '3.5' } });
    const r = await syncOpenRouterModelsData(undefined, false);
    expect(listSrv).toHaveBeenCalledTimes(1);
    expect(r.rows).toBe(2);
    expect(r.freeN).toBe(1);
    expect(String(r.creditMsg)).toContain('3.5');
  });
  it('proxy sin-clave → rows 0 honestos por el proxy (aviso con throttle aparte)', async () => {
    sbReady.mockReturnValue(true);
    listSrv.mockRejectedValue(new Error('sin-clave'));
    await expect(syncOpenRouterModelsData(undefined, true)).resolves.toMatchObject({ rows: 0, creditMsg: '' });
    await expect(syncOpenRouterModelsData(undefined, true)).resolves.toMatchObject({ rows: 0, creditMsg: '' });
    expect(listSrv).toHaveBeenCalledTimes(2);
  });
  it('test por proxy no persiste clave y cuenta modelos', async () => {
    sbReady.mockReturnValue(true);
    listSrv.mockResolvedValue({ models: srvModels, credit: null });
    const r = await testOpenRouterData();
    expect(r).toMatchObject({ ok: true, n: 2 });
  });
  it('Edge vieja avisa actualizar (no cae a vía con clave)', async () => {
    sbReady.mockReturnValue(true);
    listSrv.mockRejectedValue(new Error('edge-vieja'));
    const r = await testOpenRouterData();
    expect(r).toMatchObject({ ok: false, error: 'edge-vieja' });
  });
});
