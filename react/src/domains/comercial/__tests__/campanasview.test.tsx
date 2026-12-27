// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { CampanasView } from '../campanasview';
import { __resetCampFilterForTests, setCampFilterSlice } from '../../../store/slices/campFilter';
import { __resetCampaignsForTests, setCampaignsSlice } from '../../../store/slices/campaigns';
import { __resetBizForTests, setBizSlice } from '../../../store/slices/biz';
import { __resetViewForTests } from '../../../store/slices/view';

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

function unmount(el: HTMLDivElement, root: ReturnType<typeof createRoot>): void {
act(() => { root.unmount(); });
el.remove();
}

beforeEach(() => {
__resetCampFilterForTests('all');
__resetCampaignsForTests([]);
__resetBizForTests([]);
__resetViewForTests('campanas');
});

describe('CampanasView · filtros', () => {
it('filtros con data-camp-cat y on desde el slice', () => {
setCampFilterSlice('ads');
    const { el, root } = mount(<CampanasView />);
expect(el.querySelector('[data-camp-cat="ads"]')).not.toBeNull();
expect(el.querySelector('.svc-fbtn.on')).not.toBeNull();
expect(el.querySelector('#btnCampCreate')).not.toBeNull();
expect(el.querySelector('#btnCampAI')).not.toBeNull();
unmount(el, root);
  });

it('lista ordenada por created desc con nombre de negocio', () => {
setBizSlice([{ id: 'b1', name: 'Biz47', reviews: 3 }]);
setCampaignsSlice([
      { id: 'c1', typeId: 'x', title: 'Vieja', bizId: 'b1', budget: 10, days: 5, status: 'borrador', plan: '', created: 100 },
      { id: 'c2', typeId: 'x', title: 'Nueva', bizId: 'b1', budget: 20, days: 7, status: 'activa', plan: '', created: 200 },
    ]);
    const { el, root } = mount(<CampanasView />);
expect(el.textContent).toContain('Nueva');
expect(el.textContent).toContain('Biz47');

    const t = el.textContent || '';
expect(t.indexOf('Nueva')).toBeLessThan(t.indexOf('Vieja'));
unmount(el, root);
  });
});
