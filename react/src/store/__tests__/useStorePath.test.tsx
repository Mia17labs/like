// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { useStorePath } from '../index';
import { seedS } from '../testSeed';

function Show({ p, fb }: { p: string; fb?: unknown }): React.JSX.Element {
  const v: unknown = useStorePath(p, fb);
  return <b>{String(v ?? '')}</b>;
}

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

describe('useStorePath', () => {
it('lee valor y fallback sin adaptador real', () => {
seedS({ demo: { n: 7 } });
    const a = mount(<Show p="demo.n" />);
expect(a.el.querySelector('b')?.textContent).toBe('7');
unmount(a.el, a.root);
    const b = mount(<Show p="demo.miss" fb="fb" />);
expect(b.el.querySelector('b')?.textContent).toBe('fb');
unmount(b.el, b.root);
seedS({});
  });

it('no revienta sin S', () => {
seedS({});
    const { el, root } = mount(<Show p="a.b" fb="x" />);
expect(el.querySelector('b')?.textContent).toBe('x');
unmount(el, root);
  });
});
