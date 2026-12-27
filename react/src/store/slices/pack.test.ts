import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getPack,
setPackSlice,
syncPackFromS,
__resetPackForTests,
} from './pack';

beforeEach(() => {
seedS({ pack: [] });
__resetPackForTests([]);
});

describe('pack slice', () => {
it('set sustituye el array y espeja en el espejo', () => {
setPackSlice(['web-pro', 'gbp']);
expect(getPack()).toEqual(['web-pro', 'gbp']);
expect(getPack()).toEqual(['web-pro', 'gbp']);
  });

it('no-array normaliza a []', () => {
setPackSlice('x' as any);
expect(getPack()).toEqual([]);
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('pack', ['repu']);
syncPackFromS();
expect(getPack()).toEqual(['repu']);
  });
});
