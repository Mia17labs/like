import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getBiz,
setBizSlice,
pushBizSlice,
unshiftBizSlice,
syncBizFromS,
__resetBizForTests,
} from './biz';

beforeEach(() => {
seedS({ biz: [] });
__resetBizForTests([]);
});

describe('biz slice', () => {
it('set sustituye el array y espeja en el espejo biz', () => {
setBizSlice([{ id: 'a' }]);
expect(getBiz()).toEqual([{ id: 'a' }]);
expect(getBiz()).toEqual([{ id: 'a' }]);
  });

it('los items se comparten por ref (mutaciones de item intactas)', () => {
    const item: any = { id: 'a', stage: 'nuevo' };
setBizSlice([item]);
getBiz()[0].stage = 'contactado';
expect(getBiz()[0].stage).toBe('contactado');
  });

it('push/unshift actualizan valor y espejo', () => {
pushBizSlice({ id: 'a' });
unshiftBizSlice({ id: 'z' });
expect(getBiz().map((b: any) => b.id)).toEqual(['z', 'a']);
expect(getBiz().map((b: any) => b.id)).toEqual(['z', 'a']);
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('biz', [{ id: 'b' }]);
syncBizFromS();
expect(getBiz()).toEqual([{ id: 'b' }]);
  });
});
