// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => null,
  __resetSupabaseForTests: () => {},
}));

const edgeSeen = vi.hoisted(() => ({ saved: [] as Array<{ p: string; k: string }>, prov: [] as unknown[] }));

vi.mock('../../../lib/ai-edge', () => ({
  saveServerKey: (p: string, k: string) => {
    edgeSeen.saved.push({ p, k });
    return Promise.resolve({ ok: true });
  },
  hasServerKey: (p?: string) => p === 'whatsapp',
  edgeCall: vi.fn(),
  proxyCall: vi.fn(),
  refreshServerKeys: vi.fn(),
  listServerKeys: vi.fn(),
  __resetAiEdgeForTests: vi.fn(),
}));

vi.mock('../../../lib/prov-fetch', () => ({
  sbOn: () => true,
  provFetch: (o: unknown) => {
    edgeSeen.prov.push(o);
    return Promise.resolve({ status: 200, data: { verified_name: 'N', display_phone_number: '1' } });
  },
}));

import { saveWaBizConn, sendWhatsAppCloudAPI, testWaBizConn, waBizConfigured } from '../propuestasview';
import { __resetConnForTests, getConn, setConnSlice } from '../../../store/slices/conn';

beforeEach(() => {
  __resetConnForTests();
  edgeSeen.saved = [];
  edgeSeen.prov = [];
  document.body.innerHTML = '<input id="connWaToken" value="tok-wa"/><input id="connWaPhoneId" value="123"/>';
});

describe('WhatsApp en SB', () => {
  it('saveWaBizConn: token al Vault, conn sin token', async () => {
    saveWaBizConn();
    await Promise.resolve();
    expect(edgeSeen.saved).toEqual([{ p: 'whatsapp', k: 'tok-wa' }]);
    expect(getConn().waToken).toBe('');
    expect(getConn().waPhoneId).toBe('123');
  });
  it('waBizConfigured: presencia Vault + phoneId', () => {
    setConnSlice({ waPhoneId: '123' });
    expect(waBizConfigured()).toBe(true);
  });
  it('sendWhatsAppCloudAPI: por ai-proxy sin Bearer local', async () => {
    setConnSlice({ waPhoneId: '123' });
    await sendWhatsAppCloudAPI('34600000000', 'hola', {});
    expect(edgeSeen.prov.length).toBe(1);
    expect(edgeSeen.prov[0]).toMatchObject({ provider: 'whatsapp', method: 'POST' });
  });
  it('testWaBizConn: por ai-proxy', async () => {
    setConnSlice({ waPhoneId: '123' });
    await testWaBizConn();
    expect(edgeSeen.prov.length).toBe(1);
    expect(edgeSeen.prov[0]).toMatchObject({ provider: 'whatsapp', method: 'GET' });
  });
});
