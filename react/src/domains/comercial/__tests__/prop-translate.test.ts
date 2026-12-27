// @vitest-environment happy-dom

import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../propuestas-run', async (orig) => {
  const real = await orig<typeof import('../propuestas-run')>();
  return {
    ...real,
translateProposalData: vi.fn(async () => ({ ok: true, body: '<b>Hola</b> & adiós', wa: 'wa-txt', subject: 'Asunto IA', statusText: 'ok', toastText: 'Traducido' })),
  };
});

import { propTranslateAI } from '../comercial-prop';
import { getPropUi, __resetPropUiForTests } from '../../../store/slices/propUi';

describe('propTranslateAI', () => {
beforeEach(() => {
__resetPropUiForTests();
document.body.replaceChildren();
    const pb = document.createElement('div');
pb.id = 'propBody';
pb.appendChild(document.createElement('p')).textContent = 'viejo';
    const wa = document.createElement('textarea');
wa.id = 'waText';
document.body.append(pb, wa);
  });
it('cuerpo literal en un único text node + asunto por slice', async () => {
    await propTranslateAI(false);
    const pb = document.getElementById('propBody') as HTMLElement;
expect(pb.childNodes.length).toBe(1);
expect(pb.firstChild?.nodeType).toBe(3);
expect(pb.textContent).toBe('<b>Hola</b> & adiós');
expect(pb.querySelector('b')).toBeNull();
expect((document.getElementById('waText') as HTMLTextAreaElement).value).toBe('wa-txt');
expect(getPropUi().aiSubject).toBe('Asunto IA');
expect(getPropUi().trBusy).toBe(false);
  });
});
