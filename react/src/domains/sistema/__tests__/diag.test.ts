import { describe, expect, it } from 'vitest';
import { diagnosisWaText } from '../diag';

const D: any = { biz: { name: 'Bar' }, gaps: [{ title: 'T', why: 'W' }], offer: { name: 'Pack', cta: 'Ven' }, setup: 249, mrr: 99 };

describe('diag puro', () => {
it('vacio → cadena vacía', () => {
expect(diagnosisWaText(null)).toBe('');
  });
it('compone saludo, gaps y propuesta', () => {
    const t = diagnosisWaText(D);
expect(t).toContain('Hola Bar,');
expect(t).toContain('1) T — W');
expect(t).toContain('249€ setup + 99€/mes');
expect(t).toContain('Ven');
  });
it('sin gaps usa frase base', () => {
expect(diagnosisWaText({ ...D, gaps: [] })).toContain('La base está bien');
  });
});
