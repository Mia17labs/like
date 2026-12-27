import { describe, expect, it } from 'vitest';
import '../propuestasview';
import { resolveAct } from '../../../lib/events';

describe('voice-wire', () => {
it('generateVoiceNote resuelto tras cargar la vista', () => {
expect(typeof resolveAct('generateVoiceNote')).toBe('function');
  });
});
