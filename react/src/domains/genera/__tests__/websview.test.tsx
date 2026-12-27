// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { WebsView } from '../websview';
import { __resetBizForTests, setBizSlice } from '../../../store/slices/biz';
import { __resetProtoSelForTests, setProtoSelSlice } from '../../../store/slices/protoSel';
import { __resetRoutingForTests, setRoutingSlice } from '../../../store/slices/routing';
import { __resetWebsGenForTests, setWebGenModeSlice } from '../../../store/slices/websGen';

import { __resetWebGenUiForTests, setWebGenUiSlice } from '../../../store/slices/webgenUi';
import { __resetViewForTests } from '../../../store/slices/view';

import { registerAct } from '../../../lib/events';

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
__resetBizForTests([]);
__resetProtoSelForTests(null);
__resetRoutingForTests({});
__resetWebsGenForTests({ webGenMode: 'standard' });
__resetWebGenUiForTests();
__resetViewForTests('webs');
registerAct('resolveMpickShell', (uid: unknown, selected: unknown, onlyReady: unknown, _opts: unknown) => ({
uid,
selected,
onlyReady,
cls: 'mpick',
label: 'L:' + String(selected),
works: [],
  }));
});

describe('WebsView · modelo', () => {
it('shell con modelo del routing + hidden sincronizado', () => {
setRoutingSlice({ 'Prototipos web': 'm-web' });
    const { el, root } = mount(<WebsView />);
expect(el.querySelector('#webAiModelWrap')).not.toBeNull();
expect(el.querySelector('[data-mpick="webAi"]')).not.toBeNull();
expect(el.querySelector('[data-value="m-web"]')).not.toBeNull();
expect(el.textContent).toContain('L:m-web');
expect(el.querySelector('#webAiModel')).not.toBeNull();
unmount(el, root);
  });

it('selects con cartera y protoSel', () => {
setBizSlice([
      { id: 'b1', name: 'Uno', reviews: 5 },
      { id: 'b2', name: 'Dos', reviews: 9 },
    ]);
setProtoSelSlice('b2');
    const { el, root } = mount(<WebsView />);
expect(el.querySelector('#webBiz')).not.toBeNull();
expect(el.querySelector('#webBizPro')).not.toBeNull();
    const vals = Array.from(el.querySelectorAll('#webBiz option, #webBizPro option')).map((o) => (o as HTMLOptionElement).value);
expect(vals).toContain('b1');
expect(el.textContent).toContain('Uno · 5 reseñas');
unmount(el, root);
  });

it('sin builder no hay shell (guard)', () => {
registerAct('resolveMpickShell', () => null);
    const { el, root } = mount(<WebsView />);
expect(el.querySelector('[data-mpick="webAi"]')).toBeNull();
unmount(el, root);
  });
});

describe('WebsView · modo', () => {
it('tabs y paneles desde webGenMode', () => {
    const s = mount(<WebsView />);
expect(s.el.querySelector('.web-suite-tab.on')).not.toBeNull();
expect((s.el.querySelector('#webGenModePro') as HTMLElement | null)?.hidden).toBe(true);
expect((s.el.querySelector('#webGenModeStandard') as HTMLElement | null)?.hidden).toBe(false);
unmount(s.el, s.root);
setWebGenModeSlice('pro');
    const p = mount(<WebsView />);
expect((p.el.querySelector('#webGenModeStandard') as HTMLElement | null)?.hidden).toBe(true);
expect((p.el.querySelector('#webGenModePro') as HTMLElement | null)?.hidden).toBe(false);
unmount(p.el, p.root);
  });
});

describe('WebsView stop/panel', () => {
it('stop-buttons y panel por slice', () => {
    const s = mount(<WebsView />);
expect(s.el.querySelector('#btnWebGenStop')).not.toBeNull();
expect(s.el.querySelector('#webGenPanel')).not.toBeNull();
unmount(s.el, s.root);
setWebGenUiSlice({ stop: 'both', panel: true });
    const h = mount(<WebsView />);
expect((h.el.querySelector('#btnWebGenStop') as HTMLElement | null)?.hidden).toBe(false);
expect((h.el.querySelector('#webGenPanel') as HTMLElement | null)?.hidden).toBe(false);
unmount(h.el, h.root);
setWebGenUiSlice({ stop: null, panel: false });
__resetWebGenUiForTests();
  });
});

describe('WebsView skills', () => {
it('toggle/brief/paneles por slice', () => {
    const s = mount(<WebsView />);
expect(s.el.textContent).toContain('Skills (1)');
expect((s.el.querySelector('#webSkillPanel') as HTMLElement | null)?.hidden).toBe(true);
expect((s.el.querySelector('#webProSkillPanel') as HTMLElement | null)?.hidden).toBe(true);
unmount(s.el, s.root);
setWebGenUiSlice({ skillPanel: 'std' });
    const h = mount(<WebsView />);
expect((h.el.querySelector('#webSkillPanel') as HTMLElement | null)?.hidden).toBe(false);
expect((h.el.querySelector('#webProSkillPanel') as HTMLElement | null)?.hidden).toBe(true);
unmount(h.el, h.root);
setWebGenUiSlice({ skillPanel: null });
__resetWebGenUiForTests();
  });
});

describe('WebsView repo/brief', () => {
it('inputs controlados + modal por slice', () => {
    const s = mount(<WebsView />);
expect(s.el.querySelector('#webRepoUrl')).not.toBeNull();
expect(s.el.querySelector('.web-brief-modal')?.getAttribute('aria-hidden')).toBe('true');
unmount(s.el, s.root);
setWebGenUiSlice({ briefOpen: true });
    const h = mount(<WebsView />);
expect(h.el.querySelector('.web-brief-modal.open')).not.toBeNull();
expect(h.el.querySelector('.web-brief-modal')?.getAttribute('aria-hidden')).toBe('false');
unmount(h.el, h.root);
setWebGenUiSlice({ briefOpen: false });
__resetWebGenUiForTests();
  });
});

describe('WebsView multi panel', () => {
it('panel multi por slice', () => {
    const s = mount(<WebsView />);
expect(s.el.querySelector('#webMultiGenPanel')).not.toBeNull();
expect((s.el.querySelector('#webMultiGenPanel') as HTMLElement | null)?.hidden).toBe(true);
unmount(s.el, s.root);
setWebGenUiSlice({ multiPanel: true });
    const h = mount(<WebsView />);
expect((h.el.querySelector('#webMultiGenPanel') as HTMLElement | null)?.hidden).toBe(false);
unmount(h.el, h.root);
setWebGenUiSlice({ multiPanel: false });
__resetWebGenUiForTests();
  });
});
