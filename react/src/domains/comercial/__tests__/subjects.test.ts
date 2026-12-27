import { describe, expect, it } from 'vitest';
import { buildSubjects } from '../subjects';

describe('subjects puros', () => {
it('buildSubjects: un par por idioma (it/pt/en/es)', () => {
expect(buildSubjects({ name: 'N', country: 'IT' })[0]).toContain('per N');
expect(buildSubjects({ name: 'N', country: 'PT' })[0]).toContain('para N');
expect(buildSubjects({ name: 'N', country: 'US' })[0]).toContain('for N');
expect(buildSubjects({ name: 'N', country: 'ES' })[0]).toContain('para N');
expect(buildSubjects({ name: 'N', country: 'ES' })).toHaveLength(2);
  });
it('buildSubjects: interpola rating (el ES verbatim no cita nº de reseñas)', () => {
    const [, sub] = buildSubjects({ name: 'Bar', rating: 4.5, reviews: 20, country: 'ES' });
expect(sub).toContain('4.5★');
expect(sub).toContain('Bar');
    const [, subEn] = buildSubjects({ name: 'Bar', rating: 4.5, reviews: 20, country: 'US' });
expect(subEn).toContain('20');
  });
});
