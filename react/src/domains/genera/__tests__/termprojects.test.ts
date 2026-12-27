import { describe, expect, it } from 'vitest';
import { TERM_PROJECTS } from '../termprojects';

describe('termprojects puro', () => {
it('3 proyectos con system', () => {
expect(Object.keys(TERM_PROJECTS)).toEqual(['ventas', 'webs', 'copy']);
expect(TERM_PROJECTS.ventas.system).toContain('Ventas locales');
  });
});
