import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getAdmin,
setAdminSlice,
syncAdminFromS,
__resetAdminForTests,
} from './admin';

beforeEach(() => {
seedS({ admin: {} });
__resetAdminForTests({});
});

describe('admin slice', () => {
it('set fusiona por campo y espeja en el espejo admin', () => {
setAdminSlice({ agencyName: 'MiaLike' });
expect(getAdmin().agencyName).toBe('MiaLike');
expect(getAdmin().agencyName).toBe('MiaLike');
  });

it('sync adopta mutaciones vía refs vivas (admStore)', () => {
seedSField('admin', { userKeys: { local: { qwen: 'FAKE' } } });
syncAdminFromS();
expect(getAdmin().userKeys?.local?.qwen).toBe('FAKE');
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('admin', { agencyName: 'X', audit: [] });
syncAdminFromS();
expect(getAdmin().agencyName).toBe('X');
  });
});
