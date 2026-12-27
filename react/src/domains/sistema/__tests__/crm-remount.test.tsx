// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { dossierContent } from '../clientesview';

const A = { id: 'A1', name: 'A', email: 'a@example.com', phone: '+34-111', website: '', notes: '' };
const B = { id: 'B1', name: 'B', email: 'b@example.com', phone: '+34-222', website: '', notes: '' };

function emailOf(el: HTMLElement): string {
  return (el.querySelector('#crmEdEmail') as HTMLInputElement | null)?.value ?? '¿sin-nodo?';
}

describe('CrmDetail remount por ficha (F03KEY)', () => {
it('A→B muestra el email de B, no el de A', () => {
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => {
root.render(dossierContent({ kind: 'crm', b: A }));
    });
expect(emailOf(el)).toBe('a@example.com');
act(() => {
root.render(dossierContent({ kind: 'crm', b: B }));
    });
expect(emailOf(el)).toBe('b@example.com');
act(() => {
root.unmount();
    });
el.remove();
  });
});
