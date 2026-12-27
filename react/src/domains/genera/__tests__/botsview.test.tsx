// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BotsView } from '../botsview';
import { __resetBotsForTests, setBotsSlice } from '../../../store/slices/bots';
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
__resetBotsForTests({ list: [], activeId: null, testMsgs: [] });
__resetViewForTests('bots');
});

describe('BotsView · estado vacío', () => {
it('vacío: empty visible, form oculto', () => {
    const { el, root } = mount(<BotsView />);
expect(el.querySelector('#botsEmpty')).not.toBeNull();
expect((el.querySelector('#botsEmpty') as HTMLElement | null)?.hidden).toBe(false);
expect((el.querySelector('#botsForm') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });

it('lista con activo: form visible, empty oculto', () => {
setBotsSlice({
list: [
        { id: 'b1', name: 'BotUno', sector: 'web', status: 'live' },
        { id: 'b2', name: 'BotDos', sector: 'tienda', status: 'draft' },
      ],
activeId: 'b2',
    });
    const { el, root } = mount(<BotsView />);
expect(el.textContent).toContain('BotUno');
expect(el.textContent).toContain('BotDos');
expect(el.querySelector('.bots-list-item.on')).not.toBeNull();
expect((el.querySelector('#botsEmpty') as HTMLElement | null)?.hidden).toBe(true);
expect((el.querySelector('#botsForm') as HTMLElement | null)?.hidden).toBe(false);
unmount(el, root);
  });
});

describe('BotsView · configuración', () => {
it('tabs con cfg on y panes por estado (sin data-act propio)', () => {
setBotsSlice({ list: [{ id: 'b1', name: 'BotUno', sector: 'web', status: 'live' }], activeId: 'b1' });
    const { el, root } = mount(<BotsView />);
expect(el.querySelectorAll('[data-act="botsTab"]').length).toBe(0);
expect(el.querySelector('[data-btab="auto"]')).not.toBeNull();
expect(el.querySelector('.bots-tab.on')).not.toBeNull();
expect(el.querySelector('#botsPaneCfg')).not.toBeNull();
expect((el.querySelector('#botsPaneCfg') as HTMLElement | null)?.hidden).toBe(false);
expect((el.querySelector('#botsPaneTest') as HTMLElement | null)?.hidden).toBe(true);
expect((el.querySelector('#botsPaneEmbed') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });
});

describe('BotsView · acciones', () => {
it('acciones con handlers (sin data-act propio)', () => {
setBotsSlice({ list: [{ id: 'b1', name: 'BotUno', sector: 'web', status: 'live' }], activeId: 'b1' });
    const { el, root } = mount(<BotsView />);
    for (const a of ['botsNew', 'botsSave', 'botsDuplicate', 'botsDelete', 'botsAddRule', 'botsTestSend', 'botsCopyEmbed']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.textContent).toContain('Guardar bot');
expect(el.querySelector('[data-enter-act="botsTestSend"]')).not.toBeNull();
unmount(el, root);
  });
});

describe('BotsView · formulario', () => {
it('fields del form desde el activo', () => {
setBotsSlice({
list: [{
id: 'b1', name: 'BotUno', sector: 'dental', lang: 'it',
welcome: 'Ciao', system: 'Sei gentile', tone: 'premium', status: 'live',
captureLead: false, hours: 'biz', escalate: 'urgente', faqs: 'h | r',
channels: { web: true, wa: true, tg: false },
      }],
activeId: 'b1',
    });
    const { el, root } = mount(<BotsView />);
    const inputs = Array.from(el.querySelectorAll('input')).map((i) => (i as HTMLInputElement).value);
expect(inputs).toContain('BotUno');
expect(inputs).toContain('dental');
expect(inputs).toContain('urgente');
    const areas = Array.from(el.querySelectorAll('textarea')).map((t) => (t as HTMLTextAreaElement).value);
expect(areas).toContain('Ciao');
expect(areas).toContain('Sei gentile');
expect((el.querySelector('#botChanWa') as HTMLInputElement | null)?.checked).toBe(true);
expect((el.querySelector('#botChanTg') as HTMLInputElement | null)?.checked).toBe(false);
unmount(el, root);
  });
});

describe('BotsView · integración', () => {
it('test/embed con handlers (sin data-act, enter intacto)', () => {
setBotsSlice({ list: [{ id: 'b1', name: 'BotUno', sector: 'web', status: 'live' }], activeId: 'b1' });
    const { el, root } = mount(<BotsView />);
expect(el.querySelectorAll('[data-act="botsTestSend"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="botsCopyEmbed"]').length).toBe(0);
expect(el.querySelector('[data-enter-act="botsTestSend"]')).not.toBeNull();
expect(el.querySelector('#botTestInput')).not.toBeNull();
expect(el.querySelector('#botEmbedCode')).not.toBeNull();
unmount(el, root);
  });
});
