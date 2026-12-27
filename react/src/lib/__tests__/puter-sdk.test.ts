import { describe, expect, it } from 'vitest';
import { ensurePuterSdkData } from '../puter-sdk';

describe('ensurePuterSdkData', () => {
it('sin DOM ni SDK resuelve false (node)', async () => {
    delete (globalThis as any).puter;
    await expect(ensurePuterSdkData(500)).resolves.toBe(false);
  });
it('con SDK presente resuelve true sin inyectar', async () => {
    (globalThis as any).puter = { ai: { chat: async () => ({}) } };
    await expect(ensurePuterSdkData(500)).resolves.toBe(true);
    delete (globalThis as any).puter;
  });
});
