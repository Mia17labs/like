import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getAuto,
setAutoSlice,
syncAutoFromS,
__resetAutoForTests,
} from './auto';

beforeEach(() => {
seedS({ auto: {} });
__resetAutoForTests({});
});

describe('auto slice', () => {
it('set fusiona por campo y espeja en el espejo auto', () => {
setAutoSlice({ on: true, interval: 60000 });
expect(getAuto().on).toBe(true);
expect(getAuto().interval).toBe(60000);
  });

it('contadores vía read-modify-write', () => {
setAutoSlice({ cycles: 1 });
setAutoSlice({ cycles: (getAuto().cycles ?? 0) + 1 });
expect(getAuto().cycles).toBe(2);
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('auto', { on: false, running: false });
syncAutoFromS();
expect(getAuto().running).toBe(false);
  });
});
