import { describe, expect, it } from 'vitest';
import { pickBestMail } from '../autoview';

describe('pickBestMail', () => {
  it('elige el email con confianza más alta', () => {
    expect(pickBestMail([
      { email: 'info@cafe.com', confidence: 60 },
      { email: 'juan@cafe.com', confidence: 95 },
    ])).toBe('juan@cafe.com');
  });

  it('confianza como texto con % también puntúa', () => {
    expect(pickBestMail([
      { email: 'a@x.com', confidence: '52%' },
      { email: 'b@x.com', confidence: '78%' },
    ])).toBe('b@x.com');
  });

  it('sin confianza puntúa 0 y cae al primero válido', () => {
    expect(pickBestMail([{ email: 'z@z.com' }, { email: 'w@z.com', confidence: 1 }])).toBe('w@z.com');
  });

  it('filtra basura y vacíos; nada de email → null', () => {
    expect(pickBestMail([
      { email: '' },
      { confidence: 99 },
      { email: 'ok@k.com' },
      'no-objeto' as unknown as { email?: string },
    ])).toBe('ok@k.com');
    expect(pickBestMail(null)).toBeNull();
    expect(pickBestMail([])).toBeNull();
    expect(pickBestMail([{ email: 'sin-arroba' }])).toBeNull();
  });
});
