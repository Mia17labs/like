// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { exportEnv, importEnv } from '../io-export';
import { __resetConnForTests, getConn } from '../../../store/slices/conn';
import { __resetAiKeysForTests, getAiKeys } from '../../../store/slices/aiKeys';
import { seedS } from '../../../store/testSeed';

let blobs: Blob[] = [];
beforeEach(() => {
seedS({});
blobs = [];
vi.stubGlobal('confirm', () => true);
vi.spyOn(URL, 'createObjectURL').mockImplementation((b: Blob | MediaSource) => {
blobs.push(b as Blob);
    return 'blob:env';
  });
vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
});
afterEach(() => {
vi.unstubAllGlobals();
vi.restoreAllMocks();
});

async function importText(text: string): Promise<void> {
  const real = document.createElement.bind(document);
  let inp: HTMLInputElement | null = null;
vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    const el = real(tag);
    if (tag === 'input') inp = el as HTMLInputElement;
    return el;
  });
importEnv();
  const input = inp as unknown as HTMLInputElement;
Object.defineProperty(input, 'files', { value: [new File([text], '.env')] });
input.onchange?.({ target: input } as unknown as Event);
  for (let i = 0; i < 20 && getConn().google !== 'PLACES-111'; i++) await new Promise((r) => setTimeout(r, 10));
}

describe('F16 .env sin cruce Places/Gemini', () => {
it('export → import conserva cada clave en su slot', async () => {
__resetConnForTests({ google: 'PLACES-111' });
__resetAiKeysForTests({ google: 'GEMINI-222' });
exportEnv();
    const text = await blobs[0].text();
expect(text).toMatch(/^GOOGLE_PLACES_API_KEY=PLACES-111$/m);
    const gem = text.split('\n').find((l) => l.includes('GEMINI-222')) || '';
expect(gem).toBe('GOOGLE_AI_API_KEY=GEMINI-222');
expect(text).not.toMatch(/GOOGLE_PLACES_API_KEY=GEMINI/);

__resetConnForTests({});
__resetAiKeysForTests({});
    await importText(text);
expect(getConn().google).toBe('PLACES-111');
expect(getAiKeys().google).toBe('GEMINI-222');
expect(getConn().gemini).toBe('GEMINI-222');
  });
});
