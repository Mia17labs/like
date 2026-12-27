import { describe, expect, it } from 'vitest';
import { STAGES, stageLabel } from '../stages';

describe('stages puro', () => {
it('7 etapas + label con fallback', () => {
expect(STAGES).toHaveLength(7);
expect(stageLabel('ganado')).toBe('Ganado');
expect(stageLabel('xx')).toBe('xx');
  });
});
