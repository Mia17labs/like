import { describe, expect, it } from 'vitest';
import { scoreParseReply } from '../scoreparse';

describe('scoreparse puro', () => {
it('score: NNN, NNN/100, clamp y null', () => {
expect(scoreParseReply('score: 82')).toEqual({ score: 82, raw: 'score: 82' });
expect(scoreParseReply('score 45 / 100')).toEqual({ score: 45, raw: 'score 45 / 100' });
expect(scoreParseReply('score: 999').score).toBe(100);
expect(scoreParseReply('sin nada').score).toBeNull();
  });
});
