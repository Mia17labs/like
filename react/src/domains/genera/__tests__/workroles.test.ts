import { describe, expect, it } from 'vitest';
import { WORK_ROLES } from '../workroles';

describe('workroles puro', () => {
it('9 roles con id/label', () => {
expect(WORK_ROLES).toHaveLength(9);
expect(WORK_ROLES[0]).toEqual({ id: 'all', label: 'Any task', hint: '' });
  });
});
