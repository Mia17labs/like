import { describe, expect, it } from 'vitest';
import { tallerFrameHtml, tallerMissionBar, tallerBizInputs, tallerBuildCartaHTML } from '../tallerhtml';

describe('tallerhtml puro', () => {
it('frame/mission/inputs', () => {
expect(tallerFrameHtml('a&b"c')).toContain('srcdoc="a&amp;b&quot;c"');
expect(tallerMissionBar({ accent: '#fff' }, ['a'])).toContain('tm-step');
expect(tallerBizInputs({ b: 1 })).toBe('');
expect(tallerBizInputs({ name: 'N', city: 'C', phone: 'P', sector: 'S' })).toContain('tallerName');
  });
it('carta: título, ítems y botón WA (C101)', () => {
    const html = tallerBuildCartaHTML({ name: 'Bar', city: 'C3', phone: '600123456' }, 'Pan\nVino', '');
expect(html).toContain('<title>Bar · C3</title>');
expect(html).toContain('<li><span>Pan</span></li>');
expect(html).toContain('wa.me/600123456');
expect(tallerBuildCartaHTML({ name: 'X' }, '', '')).toContain('[completar ítems]');
  });
});
