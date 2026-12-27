// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { __resetBizForTests } from '../../../store/slices/biz';
import { ScoreView } from '../scoreview';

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

afterEach(() => {
__resetBizForTests();
});

describe('ScoreView pick → ctx', () => {
it('elegir negocio rellena #scoreBizCtx con su contexto', () => {
__resetBizForTests([{ id: 'a', name: 'Bar Uno', city: 'Madrid', country: 'ES', sector: 'Bar', rating: 4, reviews: 20 }] as never);
    const { el, root } = mount(<ScoreView />);
    const q = el.querySelector('#scoreBizFilter') as HTMLInputElement | null;
expect(q).not.toBe(null);
act(() => {
      if (!q) return;
q.focus();

      const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (desc && desc.set) desc.set.call(q, 'Bar');
q.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const item = el.querySelector('.score-biz-item') as HTMLButtonElement | null;
expect(item).not.toBe(null);
act(() => { if (item) item.click(); });
    const ctx = el.querySelector('#scoreBizCtx') as HTMLInputElement | null;
expect(ctx && ctx.value).toContain('Bar Uno');
expect(ctx && ctx.value).toContain('Madrid');
unmount(el, root);
  });
});
