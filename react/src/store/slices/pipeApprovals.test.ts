import { describe, expect, it, beforeEach } from 'vitest';
import {
getPipeApprovals, setPipeApprovalsSlice, addPipeApprovalSlice,
decidePipeApprovalSlice, subscribePipeApprovals, syncPipeApprovalsFromS,
__resetPipeApprovalsForTests,
} from './pipeApprovals';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

const R = (id: string) => ({ id, bizId: 'b', status: 'pending' });

describe('pipeApprovals slice', () => {
beforeEach(() => {
seedS({});
__resetPipeApprovalsForTests();
  });
it('default vacío sin S', () => {
expect(getPipeApprovals()).toEqual([]);
  });
it('add al frente + cap 100 + espejo', () => {
seedS({});
addPipeApprovalSlice(R('a'));
expect(getPipeApprovals().map((r) => r.id)).toEqual(['a']);
expect((mirrorS()?.pipeApprovals as unknown[] | undefined)?.map((r: any) => r.id)).toEqual(['a']);
    const big = Array.from({ length: 100 }, (_, i) => R('m' + i));
setPipeApprovalsSlice(big);
addPipeApprovalSlice(R('z'));
expect(getPipeApprovals().length).toBe(100);
expect(getPipeApprovals()[0].id).toBe('z');
  });
it('decide solo pending + notifica', () => {
seedS({});
addPipeApprovalSlice(R('a'));
    let n = 0;
    const off = subscribePipeApprovals(() => { n++; });
expect(decidePipeApprovalSlice('a', 'approved', 'admin')).toBe(true);
expect(getPipeApprovals()[0].status).toBe('approved');
expect(getPipeApprovals()[0].decidedBy).toBe('admin');
expect(n).toBe(1);
expect(decidePipeApprovalSlice('a', 'rejected', 'x')).toBe(false);
expect(decidePipeApprovalSlice('nope', 'approved', 'x')).toBe(false);
off();
  });
it('sync adopta S + notifica', () => {
seedS({ pipeApprovals: [] });
addPipeApprovalSlice(R('a'));
    let n = 0;
    const off = subscribePipeApprovals(() => { n++; });
seedSField('pipeApprovals', [R('b')]);
expect(syncPipeApprovalsFromS().map((r) => r.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
});
