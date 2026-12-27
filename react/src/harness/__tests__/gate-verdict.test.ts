import { describe, expect, it } from 'vitest';
import { fullVerdict } from '../gate-verdict.mjs';

const OK = ' Test Files  230 passed (230)\n      Tests  1346 passed (1346)\n';
describe('fullVerdict', () => {
it('OK: exit 0 + resumen passed', () => {
expect(fullVerdict(0, OK).ok).toBe(true);
  });
it('OK con colores ANSI', () => {
expect(fullVerdict(0, '\x1b[2m      Tests \x1b[22m \x1b[1m\x1b[32m12 passed\x1b[39m').ok).toBe(true);
  });
it('assert roto: exit 1 + failed', () => {
expect(fullVerdict(1, '      Tests  1 failed | 1345 passed (1346)').ok).toBe(false);
  });
it('failed con exit 0 (no debería pasar, pero no da verde)', () => {
expect(fullVerdict(0, '      Tests  1 failed | 1345 passed (1346)').ok).toBe(false);
  });
it('error de arranque: exit ≠0 sin «failed» en el log', () => {
expect(fullVerdict(1, 'Error: Cannot find module vitest').ok).toBe(false);
  });
it('sin resumen: exit 0 pero log vacío/cortado', () => {
expect(fullVerdict(0, '').ok).toBe(false);
expect(fullVerdict(0, 'RUN v4\n ✓ a.test.ts').ok).toBe(false);
  });
it('errores no gestionados con tests verdes', () => {
expect(fullVerdict(1, OK + ' Errors  1 error\n⎯⎯ Unhandled Errors ⎯⎯').ok).toBe(false);
expect(fullVerdict(0, OK + '⎯⎯ Unhandled Rejection ⎯⎯').ok).toBe(false);
  });
});
