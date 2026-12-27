import { describe, expect, it } from 'vitest';
import { emptyMsg, pill } from '../empty';

describe('empty puro', () => {
it('envuelve sin tocar', () => {
expect(emptyMsg('x')).toBe('<p class="empty">x</p>');
  });
it('pill N/D ignora arg', () => {
expect(pill(95)).toContain('N/A');
expect(pill(null)).toContain('pill-nd');
  });
});
