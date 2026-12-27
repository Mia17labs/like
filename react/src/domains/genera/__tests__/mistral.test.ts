import { describe, expect, it } from 'vitest';
import { mistralIsChatty, mistralPreferId, mistralDedupeList, mistralPriorityScore } from '../mistral';

describe('mistral puro', () => {
it('isChatty: chat sí, embeds/media no', () => {
expect(mistralIsChatty('mistral-small')).toBe(true);
expect(mistralIsChatty('mistral-embed')).toBe(false);
expect(mistralIsChatty('pixtral-12b')).toBe(true);
  });
it('dedupe: agrupa versiones y prefiere latest', () => {
expect(mistralDedupeList(['a-2024', 'a-latest', 'b'])).toEqual(['a-latest', 'b']);
expect(mistralPreferId('a-latest', 'a')).toBeLessThan(0);
  });
it('priorityScore: small 0..otro 4', () => {
expect(mistralPriorityScore('small-latest')).toBe(0);
expect(mistralPriorityScore('large')).toBe(3);
expect(mistralPriorityScore('zzz')).toBe(4);
  });
});
