// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { DatosView } from '../datosview';
import { setOvImportSlice, __resetOvImportForTests } from '../../../store/slices/ovImport';

function renderDatos(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<DatosView />); });
  return { el, root };
}

describe('DatosView import unificado (behavioral)', () => {
it('botón habilitado y query oculta en reposo', () => {
__resetOvImportForTests();
    const { el, root } = renderDatos();
    const btn = el.querySelector('#btnUnifiedImport') as HTMLButtonElement | null;
expect(btn && btn.disabled).toBe(false);
expect(btn && btn.textContent).toBe('Importar negocios');
    const q = el.querySelector('#ovQuery') as HTMLElement | null;
expect(q && q.hidden).toBe(true);
act(() => { root.unmount(); });
el.remove();
__resetOvImportForTests();
  });
it('busy del slice deshabilita el botón y muestra la query', () => {
__resetOvImportForTests();
    const { el, root } = renderDatos();
act(() => { setOvImportSlice({ busy: true, query: '[out:json];' }); });
    const btn = el.querySelector('#btnUnifiedImport') as HTMLButtonElement | null;
expect(btn && btn.disabled).toBe(true);
expect(btn && btn.textContent).toBe('Importando…');
    const q = el.querySelector('#ovQuery') as HTMLElement | null;
expect(q && q.hidden).toBe(false);
expect(q && q.textContent).toBe('[out:json];');
act(() => {
setOvImportSlice({ busy: false });
root.unmount();
    });
el.remove();
__resetOvImportForTests();
  });
});
