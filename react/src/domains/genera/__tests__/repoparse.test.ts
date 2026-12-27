import { describe, expect, it } from 'vitest';
import { parseGithubRepo } from '../repoparse';

describe('repoparse puro', () => {
it('owner/repo/rama', () => {
expect(parseGithubRepo('https://github.com/o/r.git')).toEqual({ owner: 'o', repo: 'r', branch: '' });
expect(parseGithubRepo('https://github.com/o/r/tree/dev')).toEqual({ owner: 'o', repo: 'r', branch: 'dev' });
expect(parseGithubRepo('no-url')).toBeNull();
expect(parseGithubRepo(null)).toBeNull();
  });
});
