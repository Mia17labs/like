import { describe, expect, it, beforeEach } from 'vitest';
import { seedS } from '../testSeed';
import { syncAllSlicesFromS } from './index';
import { getUsers } from './users';
import { getAuth } from './auth';

describe('syncAllSlicesFromS', () => {
beforeEach(() => {
seedS({});
  });
it('sin S no revienta', () => {
expect(() => syncAllSlicesFromS()).not.toThrow();
  });
it('adopta seed sin notificar de más (caso users)', () => {
seedS({
users: [{ id: 'u-admin', role: 'admin' }],
auth: { loggedIn: false, userId: 'u-admin' },
    });
syncAllSlicesFromS();
expect(getUsers().map((u) => u.id)).toEqual(['u-admin']);
expect(getAuth()).toEqual({ loggedIn: false, userId: 'u-admin' });
  });
});
