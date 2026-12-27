import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getCampaigns, setCampaignsSlice, addCampaignSlice, patchCampaignSlice,
deleteCampaignSlice, subscribeCampaigns, syncCampaignsFromS,
__resetCampaignsForTests,
} from './campaigns';
import { mirrorS } from '../../lib/utils';

const C = (id: string) => ({ id, title: 't' + id, status: 'borrador' });

describe('campaigns slice', () => {
beforeEach(() => {
seedS({});
__resetCampaignsForTests();
  });
it('default vacío sin S', () => {
expect(getCampaigns()).toEqual([]);
  });
it('add al frente + espejo', () => {
seedS({});
addCampaignSlice(C('a'));
expect(getCampaigns().map((c) => c.id)).toEqual(['a']);
expect((mirrorS()?.campaigns as Array<{ id?: unknown }> | undefined)?.map((c: any) => c.id)).toEqual(['a']);
  });
it('patch y delete', () => {
seedS({});
addCampaignSlice(C('a'));
expect(patchCampaignSlice('a', { status: 'x' })).toBe(true);
expect(getCampaigns()[0].status).toBe('x');
expect(patchCampaignSlice('nope', {})).toBe(false);
expect(deleteCampaignSlice('a')).toBe(true);
expect(getCampaigns()).toEqual([]);
  });
it('replace suelda + notifica', () => {
seedS({});
addCampaignSlice(C('a'));
    let n = 0;
    const off = subscribeCampaigns(() => { n++; });
setCampaignsSlice([C('b')]);
expect(getCampaigns().map((c) => c.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
it('sync adopta S + notifica', () => {
seedS({ campaigns: [] });
addCampaignSlice(C('a'));
    let n = 0;
    const off = subscribeCampaigns(() => { n++; });
seedSField('campaigns', [C('b')]);
expect(syncCampaignsFromS().map((c) => c.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
addCampaignSlice(C('a'));
    const a = getCampaigns();
a[0].title = 'x';
expect(getCampaigns()[0].title).toBe('ta');
  });
});
