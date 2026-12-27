import { describe, expect, it } from 'vitest';
import { MODES, safeMode, modeMeta, skillById, projectById, buildSystemPrompt } from '../chatprompt';

describe('chatprompt puro', () => {
it('modos + lookups', () => {
expect(MODES.normal.title).toBe('Chat IA');
expect(safeMode('x')).toBe('normal');
expect(modeMeta('agency').id).toBe('agency');
expect(skillById('nope')).toBeNull();
expect(projectById('zz').label).toBeTruthy();
  });
it('buildSystemPrompt: normal vs agency', () => {
expect(buildSystemPrompt({ mode: 'normal' })).toContain('helpful AI assistant');
    const ag = buildSystemPrompt({ mode: 'agency', project: 'webs' });
expect(ag).toContain('Eres el motor');
expect(ag).toContain('Webs');
  });
});
