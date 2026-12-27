// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import fs from 'node:fs';
import { TopbarView } from '../topbarview';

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

describe('TopbarView 1:1', () => {
it('reloj + jobs + hist + toggles', () => {
    const { el, root } = mount(<TopbarView />);
    for (const id of ['fxClock', 'topDowChip', 'topDateChip', 'topTimeChip', 'bgJobsChip'])
expect(el.querySelector('#' + id)).not.toBeNull();

expect(el.querySelectorAll('[data-act="toggleBgJobsPanel"]').length).toBe(0);
expect(el.querySelector('#btnNavBack')).not.toBeNull();
expect(el.querySelectorAll('[data-act="navViewBack"]').length).toBe(0);
expect(el.querySelector('#btnNavFwd')).not.toBeNull();
expect(el.querySelectorAll('[data-act="navViewFwd"]').length).toBe(0);
expect(el.querySelector('#btnTopbarToggle')).not.toBeNull();
expect(el.querySelectorAll('[data-act="toggleTopbarCompact"]').length).toBe(0);
unmount(el, root);
  });
it('acciones delegadas + refresh directo', () => {
    const { el, root } = mount(<TopbarView />);
expect(el.querySelector('#btnWorkMode')).not.toBeNull();
expect(el.querySelectorAll('[data-act="toggleWorkMode"]').length).toBe(0);
expect(el.querySelector('#btnBugReport')).not.toBeNull();
expect(el.querySelector('[data-act="openBugReport"]')).not.toBeNull();
expect(el.querySelector('#btnRefresh')).not.toBeNull();
expect(el.querySelector('#btnTopConnect')).not.toBeNull();
expect(el.querySelector('[data-arg="connect"]')).not.toBeNull();
unmount(el, root);
  });
it('svg en JSX sin attrs con guion (fuente)', () => {
    const src = fs.readFileSync('src/domains/sistema/topbarview.tsx', 'utf8');
expect(src).not.toMatch(/stroke-width|stroke-linecap|stroke-linejoin/);
    const { el, root } = mount(<TopbarView />);
    const svg = el.querySelector('svg');
expect(svg).not.toBeNull();
expect(svg?.outerHTML).toContain('stroke-width');
unmount(el, root);
  });
});
