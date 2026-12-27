import { describe, expect, it } from 'vitest';
import { normText } from '../dom';

describe('normText (O4A: cadena NFD única)', () => {
  it('join vacío como slug', () => {
    expect(normText('Café BAR, S.L.', '')).toBe('cafebarsl');
  });
  it('join espacio como biNormText (sin trim/collapse: el llamante decide)', () => {
    expect(normText('Café BAR, S.L.', ' ')).toBe('cafe bar s l ');
  });
  it('null: normText hereda semántica slug (String), el guard vive en biNormText', () => {
    expect(normText(null, '')).toBe('null');
    expect(normText(undefined, '')).toBe('undefined');
  });
  it('normPlaceName equivalente (join espacio + trim, sin colapso)', () => {
    expect(normText('  Café   Bar  ', ' ').trim()).toBe('cafe bar');
    expect(normText('a  b', ' ').trim()).toBe('a b');
  });
  it('inline domain.ts equivalente', () => {
    expect(normText('Clínica Sol', '')).toBe('clinicasol');
  });
});
