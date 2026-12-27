import { describe, expect, it } from 'vitest';
import { osintNormDomain } from '../osint';

describe('osint puro', () => {
it('normaliza url/email/host', () => {
expect(osintNormDomain('https://Foo.COM:8080/x')).toBe('foo.com');
expect(osintNormDomain('a@b.com')).toBe('b.com');
expect(osintNormDomain('')).toBe('');
  });
});
