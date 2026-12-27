import { describe, expect, it, beforeEach } from 'vitest';
import { syncAllSlicesFromS } from '../slices/index';
import { getAiKeys, __resetAiKeysForTests } from '../slices/aiKeys';
import { getSmm, __resetMiscForTests } from '../slices/misc';
import { seedS } from '../testSeed';

beforeEach(() => {
__resetAiKeysForTests({});
__resetMiscForTests({ smm: null });
seedS({});
});

describe('syncAllSlicesFromS', () => {
it('adopta aiKeys y smm del seed sin notificar de más', () => {
seedS({ aiKeys: { openai: 'sk-x' }, smm: { url: 'u' } });
syncAllSlicesFromS();
expect(getAiKeys()).toMatchObject({ openai: 'sk-x' });
expect(getSmm()).toMatchObject({ url: 'u' });
seedS({});
  });
});
