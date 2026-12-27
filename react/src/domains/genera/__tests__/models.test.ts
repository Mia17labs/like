import { describe, expect, it } from 'vitest';
import {
getMultiVals, setMultiVals, toggleMultiVal, tierRank, cleanModelTitle,
shortModelTitle, modelBrandOf, modelSeriesOf, channelLabel, tierMeta,
modelCostNums, isMediaModel, extractBrand, modelProviderLabel, modelFamilyBrand,
} from '../models';

import { __resetMpickUiForTests } from '../../../store/slices/mpickUi';

describe('models puros', () => {
it('multiVals roundtrip por slice', () => {
__resetMpickUiForTests();
    const root: any = { dataset: { mpick: 't' } as any };
expect(getMultiVals(root, 'tier')).toEqual([]);
setMultiVals(root, 'tier', ['free']);
expect(getMultiVals(root, 'tier')).toEqual(['free']);
expect(root.dataset.tier).toBe(undefined);
toggleMultiVal(root, 'tier', 'free');
expect(getMultiVals(root, 'tier')).toEqual([]);
toggleMultiVal(root, 'tier', 'cheap');
expect(getMultiVals(root, 'tier')).toEqual(['cheap']);
toggleMultiVal(root, 'tier', 'all');
expect(getMultiVals(root, 'tier')).toEqual([]);
__resetMpickUiForTests();
  });
it('tierRank ordena free<limited<userpays<resto', () => {
expect([tierRank('x'), tierRank('userpays'), tierRank('limited'), tierRank('free')]).toEqual([3, 2, 1, 0]);
  });
it('titles y brands', () => {
expect(extractBrand('Puter · Recomendados')).toBe('Recomendados');
expect(extractBrand('OpenRouter Foo')).toBe('OpenRouter');
expect(modelBrandOf(['m', 'openrouter', 'OpenRouter · Free', 'L'])).toBe('OpenRouter');
expect(typeof cleanModelTitle('  Claude  ')).toBe('string');
expect(shortModelTitle(['openrouter/auto', 'openrouter', 'X', 'My Model'])).toBe('My Model');
    expect(cleanModelTitle('DeepSeek V4.1 Flash 1214, OpenCode Go')).toBe('DeepSeek V4.1 Flash 1214');
    expect(shortModelTitle(['deepseek-v4.1-flash', 'opencodego', 'OpenCode Go', 'DeepSeek V4.1 Flash 1214, OpenCode Go'])).toBe('DeepSeek V4.1 Flash 1214');
  });
it('channel/tier/costes', () => {
expect(channelLabel(['m', 'puter'])).toBe('vía Puter');
expect(channelLabel(['m', 'bedrock'])).toBe('AWS Bedrock');
expect(channelLabel(['m', ''])).toBe('');
expect(tierMeta('free')).toEqual({ cls: 'free', label: 'Free' });
expect(modelCostNums({ cost: { input: 1, output: 3 } })).toEqual({ cin: 1, cout: 3, rawIn: 1, rawOut: 3 });
expect(modelCostNums({})).toEqual({ cin: 0, cout: 0, rawIn: 0, rawOut: 0 });
expect(() => modelCostNums(null)).toThrow();
  });
it('mediaath', () => {
expect(modelSeriesOf(['m', 'openai', 'OpenAI', 'GPT-4o'])).toBeTruthy();
expect(typeof isMediaModel(['m', 'puter'])).toBe('boolean');
  });
it('provider/family (C69)', () => {
expect(modelProviderLabel(['m', 'openai', 'OpenAI · x', 'GPT'])).toBe('OpenAI');
expect(modelFamilyBrand(['x', 'y', 'z', 'claude-sonnet-4'])).toBe('Anthropic');
expect(modelFamilyBrand(null)).toBe('Otros');
expect(modelFamilyBrand(['gpt-4o', 'openai', '', ''])).toBe('OpenAI');
  });
});
