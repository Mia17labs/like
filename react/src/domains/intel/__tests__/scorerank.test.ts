import { describe, expect, it } from 'vitest';
import { scoreAnalysisRank } from '../scorerank';

describe('scorerank puro', () => {
it('rango 0-4 sin porcentajes', () => {
expect(scoreAnalysisRank(['gpt-6.2-sol', 'x', 'Puter · OpenAI · User-Pays', 'GPT-6.2 Sol'])).toBe(3);
expect(scoreAnalysisRank(['zzz-unknown', 'x', 'P', 'Zzz'])).toBe(0);
expect(scoreAnalysisRank(['m-mini-x', 'x', 'P', 'M'])).toBe(1);
  });
});
