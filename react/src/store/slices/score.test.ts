import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getScore,
setScoreSlice,
syncScoreFromS,
__resetScoreForTests,
} from './score';

beforeEach(() => {
seedS({ score: {} });
__resetScoreForTests({});
});

describe('score slice', () => {
it('set fusiona por campo y espeja', () => {
setScoreSlice({ nModels: 3 });
expect(getScore().nModels).toBe(3);
expect(getScore().nModels).toBe(3);
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('score', { models: ['a', 'b'] });
syncScoreFromS();
expect(getScore().models).toEqual(['a', 'b']);
  });
});
