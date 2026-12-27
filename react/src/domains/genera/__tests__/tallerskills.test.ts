import { describe, expect, it } from 'vitest';
import { SKILL_SVG, SKILLS_CATALOG, TALLER_SKILLS, webSkillById } from '../tallerskills';

describe('tallerskills puro', () => {
it('catálogos intactos', () => {
expect(SKILL_SVG.copy).toContain('<svg');
expect(Array.isArray(SKILLS_CATALOG)).toBe(true);
expect(Object.keys(TALLER_SKILLS).length).toBeGreaterThan(0);
  });
it('webSkillById: por id o null (C100)', () => {
expect(webSkillById(SKILLS_CATALOG[0].id)).toBe(SKILLS_CATALOG[0]);
expect(webSkillById('no-existe')).toBeNull();
  });
});
