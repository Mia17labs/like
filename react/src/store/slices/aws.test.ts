import { describe, expect, it, beforeEach } from 'vitest';
import {
getAws, setAwsSlice, subscribeAws, syncAwsFromS, __resetAwsForTests,
} from './aws';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('aws slice', () => {
beforeEach(() => {
seedS({});
__resetAwsForTests();
  });
it('defaults sin S', () => {
expect(getAws()).toEqual({ accessKey: '', secretKey: '', sessionToken: '', region: 'eu-south-2' });
  });
it('patch fusiona + espejo', () => {
seedS({});
setAwsSlice({ accessKey: 'AKFAKE', region: 'us-east-1' });
expect(getAws().accessKey).toBe('AKFAKE');
expect(getAws().secretKey).toBe('');
expect((mirrorS()?.aws as Record<string, unknown> | undefined)?.accessKey).toBe('AKFAKE');
  });
it('sync adopta S + notifica', () => {
seedS({ aws: { accessKey: '', secretKey: '', sessionToken: '', region: 'eu-south-2' } });
    let n = 0;
    const off = subscribeAws(() => { n++; });
seedSField('aws', { accessKey: 'K', secretKey: '', sessionToken: '', region: 'r' });
expect(syncAwsFromS().accessKey).toBe('K');
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
    const a = getAws();
a.region = 'x';
expect(getAws().region).toBe('eu-south-2');
  });
});
