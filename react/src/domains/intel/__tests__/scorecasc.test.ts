import { describe, expect, it } from 'vitest';
import { resolveScoreCasc } from '../scorecasc';

const RANKED = [
  { p: ['m1', 'openai', 'OpenAI', 'GPT-4o'], lvl: 3 },
  { p: ['m2', 'google', 'Google', 'Gemini Flash'], lvl: 1 },
];

describe('scorecasc puro', () => {
it('brands ordenadas por nivel + filas', () => {
    const st: any = resolveScoreCasc(0, RANKED, 'm1', null, null);
expect(st.brands[0].b).toBe('OpenAI');
expect(st.rows).toHaveLength(2);
expect(st.rows[0].on).toBe(true);
expect(st.brands[0].fg).toBeTruthy();
  });
it('filtro por marca', () => {
    const st: any = resolveScoreCasc(0, RANKED, '', null, 'Google');
expect(st.rows.map((r: any) => r.id)).toEqual(['m2']);
  });
});
