import { describe, expect, it } from 'vitest';
import { scoreRankColor } from '../scorecolor';

describe('scorecolor puro', () => {
it('bandas por nivel', () => {
expect(scoreRankColor(4).label).toBe('Top');
expect(scoreRankColor(3).label).toBe('Strong');
expect(scoreRankColor(2).label).toBe('OK');
expect(scoreRankColor(0).label).toBe('Low');
expect(scoreRankColor(null).label).toBe('Low');
  });
});
