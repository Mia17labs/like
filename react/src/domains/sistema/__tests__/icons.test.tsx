// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml, attrVal } from '../../../test-utils';
import { DS_ICONS } from '../brands';
import { SKILL_SVG } from '../../genera/tallerskills';
import { BRAND_ICO, renderBrandIcon } from '../brands';
import { DsIcon, SkillIcon, BrandSvg, BrandImg } from '../icons';

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

function mountedHtml(node: ReactElement): string {
  const { el, root } = mount(node);
  const out = el.innerHTML;
act(() => { root.unmount(); });
el.remove();
  return out;
}

describe('icons 1:1 con registros', () => {
it('DS_ICONS', () => {
    for (const k of Object.keys(DS_ICONS)) {
expect(normHtml(mountedHtml(<DsIcon name={k} />))).toBe(normHtml(DS_ICONS[k]));
    }
  });
it('SKILL_SVG', () => {
    for (const k of Object.keys(SKILL_SVG)) {
expect(normHtml(mountedHtml(<SkillIcon name={k} />))).toBe(normHtml(SKILL_SVG[k]));
    }
  });
it('BRAND_ICO', () => {
    for (const k of Object.keys(BRAND_ICO)) {
expect(normHtml(mountedHtml(<BrandSvg name={k} />))).toBe(normHtml(BRAND_ICO[k]));
    }
  });
it('claves desconocidas → null', () => {
expect(mountedHtml(<DsIcon name="zz" />)).toBe('');
expect(mountedHtml(<SkillIcon name="zz" />)).toBe('');
expect(mountedHtml(<BrandSvg name="zz" />)).toBe('');
  });
it('BrandImg equivale a renderBrandIcon (mismo DOM; la cadena legacy lleva & crudo y sin autocierre)', () => {
    for (const [brand, size, className] of [
      ['openai', 18, 'media-cat-ico'],
      ['openmeteo', 16, 'zfan-geo-ico'],
      ['zz-desconocido', 20, undefined],
    ] as const) {
      const { el, root } = mount(<BrandImg brand={brand} size={size} className={className} />);
      const b = renderBrandIcon(brand, { size, className });
      const img = el.querySelector('img');
      for (const at of ['class', 'width', 'height', 'alt', 'src', 'data-brand', 'data-fav-domain']) {
expect(img?.getAttribute(at)).toBe(attrVal(b, at));
      }
act(() => { root.unmount(); });
el.remove();
    }
  });
});
