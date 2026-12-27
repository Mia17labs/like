import { describe, expect, it } from 'vitest';
import { buildStatePayload } from '../io';
import { seedS } from '../../../store/testSeed';

const g = globalThis as any;
g.window = g.window || {};

await import('../../../lib/persist');

function baseS() {
  return {
aiKeys: { openai: 'sk-test-123' },
prefs: {},
auto: {}, serv: {}, voice: {}, term: { msgs: [] }, biz: [], goal: {},
pack: [], outbox: [], inbox: [], w: {}, leadsMo: 120, routing: {},
conn: { openai: 'sk-test-123', hunter: 'h-key' },
smm: { key: 'smm-key', providers: [] },
smspool: { key: '', orders: [] },
aws: { accessKey: 'AK', secretKey: 'SK' },
users: [], admin: {},
  };
}

describe('backup con/sin secretos', () => {
it('sin secretos: aiKeys vacío y conectores redactados', () => {
seedS(baseS());
    const p = buildStatePayload(false);
expect(p?.aiKeys).toEqual({});
expect(p?.secretsIncluded).toBe(false);
expect(JSON.stringify(p?.conn)).not.toContain('sk-test-123');
expect(JSON.stringify(p?.smm)).not.toContain('smm-key');
expect(p?.aws && (p.aws as Record<string, unknown>).secretKey ? String((p.aws as Record<string, unknown>).secretKey) : '').not.toContain('SK');
seedS({});
  });
it('con secretos: los incluye y lo declara', () => {
seedS(baseS());
    const p = buildStatePayload(true);
expect(p?.aiKeys).toEqual({ openai: 'sk-test-123' });
expect(p?.secretsIncluded).toBe(true);
seedS({});
  });
});
