import { describe, expect, it, beforeEach } from 'vitest';
import {
getBugReports, setBugReportsSlice, pushBugReportSlice, subscribeBugReports,
__resetBugReportsForTests,
} from './bugReports';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';

const R = (text: string) => ({ at: 't', user: 'u', view: 'v', text });

describe('bugReports slice', () => {
beforeEach(() => {
seedS({});
__resetBugReportsForTests();
  });
it('default vacío sin S', () => {
expect(getBugReports()).toEqual([]);
  });
it('push + espejo', () => {
seedS({});
pushBugReportSlice(R('a'));
expect(getBugReports().map((r) => r.text)).toEqual(['a']);
expect((mirrorS()?.bugReports as Array<{ text?: unknown }> | undefined)?.map((r: any) => r.text)).toEqual(['a']);
  });
it('cap 200 por detrás', () => {
seedS({});
    const big = Array.from({ length: 200 }, (_, i) => R('m' + i));
setBugReportsSlice(big);
pushBugReportSlice(R('z'));
expect(getBugReports().length).toBe(200);
expect(getBugReports()[199].text).toBe('z');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeBugReports(() => { n++; });
setBugReportsSlice([]);
expect(mirrorS()?.bugReports).toEqual([]);
expect(n).toBe(0);
off();
  });
it('get devuelve copia', () => {
pushBugReportSlice(R('a'));
    const a = getBugReports();
a[0].text = 'x';
expect(getBugReports()[0].text).toBe('a');
  });
});
