import { describe, expect, it } from 'vitest';
import { emailFindNormalizeDomain } from '../enrich';

describe('enrich puro', () => {
it('email/url → dominio', () => {
expect(emailFindNormalizeDomain('Hola@Foo.COM')).toBe('foo.com');
expect(emailFindNormalizeDomain('https://www.bar.com/x?y=1')).toBe('bar.com');
expect(emailFindNormalizeDomain('')).toBe('');
expect(emailFindNormalizeDomain('sin-punto')).toBe('sin-punto');
  });
});
