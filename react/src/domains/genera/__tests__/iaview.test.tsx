// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { IaView } from '../iaview';
import { __resetRoutingForTests, setRoutingSlice } from '../../../store/slices/routing';
import { __resetViewForTests } from '../../../store/slices/view';

const aip = vi.hoisted(() => ({ rows: [] as unknown[][] }));
function setAip(rows: unknown[][]): void { aip.rows.length = 0; aip.rows.push(...rows); }

const ait = vi.hoisted(() => ({ rows: [] as Array<[string, string]> }));
vi.mock('../../sistema/brands', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, AIT: ait.rows };
});
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, AIP: aip.rows };
});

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
__resetRoutingForTests({});
__resetViewForTests('ia');
  const g = globalThis as unknown as Record<string, unknown>;
ait.rows.length = 0;
ait.rows.push(['Copy de emails', 'puter-auto'], ['Análisis de identidad', 'puter-auto']);
setAip([['m1', 'openrouter', 'E2E', 'E2E Uno', 0, 0, '—', 'free']]);

g.modelPickerHtml = () => '<div></div>';
g.resolveMpickShell = (uid: unknown, selected: unknown, onlyReady: unknown, _opts: unknown) => ({
uid,
selected,
onlyReady,
cls: 'mpick',
label: 'L:' + String(selected),
works: [],
  });
});

describe('IaView · tareas', () => {
it('filas con compañía, etiqueta y shell por tarea', () => {
setRoutingSlice({ 'Copy de emails': 'm1' });
    const { el, root } = mount(<IaView />);
expect(el.querySelector('#aiRouting')).not.toBeNull();
expect(el.textContent).toContain('Copy de emails');
expect(el.textContent).toContain('E2E · E2E Uno');
expect(el.querySelector('[data-mpick="route_0"]')).not.toBeNull();
expect(el.querySelector('[data-mpick="route_1"]')).not.toBeNull();
unmount(el, root);
  });
});
