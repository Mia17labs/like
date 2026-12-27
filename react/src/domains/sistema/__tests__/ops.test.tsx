// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BcHash, BcLog, DiagModal, DiagSheet } from '../ops';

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

describe('BcHash 1:1', () => {
it('calc/hash', () => {
    const c = mount(<BcHash state={{ kind: 'calc' }} />);
expect(c.el.querySelector('span.dim')?.textContent).toBe('Calculando…');
unmount(c.el, c.root);
    const h = mount(<BcHash state={{ kind: 'hash', hash: 'ab'.repeat(32) }} />);
expect(h.el.querySelector('span.mono')?.textContent).toBe('sha256:' + 'ab'.repeat(32));
unmount(h.el, h.root);
  });
});

describe('BcLog 1:1', () => {
it('vacío', () => {
    const { el, root } = mount(<BcLog log={[]} />);
expect(el.querySelector('p.empty')?.textContent).toBe('Sin sellos aún');
unmount(el, root);
  });
it('filas (hash recortado 18 + fecha entorno)', () => {
    const { el, root } = mount(
      <BcLog log={[{ hash: '0123456789abcdef0123456789', at: 0, n: 5, client: 'C&A' }]} />,
    );
expect(el.querySelector('b.mono')?.textContent).toBe('0123456789abcdef01…');
expect(el.textContent).toContain('5 chars · C&A');
unmount(el, root);
  });
});

describe('diag 1:1 (ops.js)', () => {
it('modal shell', () => {
    const { el, root } = mount(<DiagModal />);

expect(el.querySelectorAll('[data-act="closeDiagnosis"]').length).toBe(0);
expect(el.querySelector('.diag-modal-bg')).not.toBeNull();
expect(el.querySelector('#diagMount')).not.toBeNull();
expect(el.querySelector('[data-act="sendDiagnosisWA"]')).not.toBeNull();
unmount(el, root);
  });
it('sheet', () => {
    const d = {
ag: 'A&', gapsN: 2, plural: true, gaps: [{ title: 'T&', why: 'W', pitch: 'P' }], noGaps: false,
name: 'N', meta: 'S · C · —★ · 0 reseñas · sin tel', offerName: 'O', offerPitch: 'OP',
price: '100 € setup', includes: 'a · b', cta: 'Llama', foot: 'F',
    };
    const { el, root } = mount(<DiagSheet d={d} />);
expect(el.textContent).toContain('A&');
expect(el.textContent).toContain('2');
expect(el.textContent).toContain('fallos detectados');
expect(el.textContent).toContain('T&');
expect(el.textContent).toContain('100 € setup');
expect(el.querySelector('footer.diag-foot')?.textContent).toBe('F');
unmount(el, root);
    const o = mount(<DiagSheet d={{ ...d, gapsN: 1, plural: false }} />);
expect(o.el.textContent).toContain('fallo detectado');
expect(o.el.textContent).not.toContain('fallos detectados');
unmount(o.el, o.root);
    const v = mount(<DiagSheet d={{ ...d, gaps: [], noGaps: true }} />);
expect(v.el.textContent).toContain('Sin fallos críticos');
unmount(v.el, v.root);
  });
});
