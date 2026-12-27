// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';

import { TermView } from '../termview';
import { __resetTermForTests, setTermSlice } from '../../../store/slices/term';
import { __resetViewForTests, setViewSlice } from '../../../store/slices/view';
import { __resetMpickPrefsForTests } from '../../../store/slices/mpickPrefs';

const stubs = vi.hoisted(() => ({
effortImpl: null as null | ((...a: unknown[]) => unknown),
mpickImpl: null as null | ((...a: unknown[]) => unknown),
dispImpl: null as null | ((...a: unknown[]) => unknown),
}));

vi.mock('../iaview', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, modelSupportsEffort: (...a: unknown[]) => (stubs.effortImpl ? stubs.effortImpl(...a) : false) };
});
vi.mock('../mpick', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, resolveMpickShell: (...a: unknown[]) => (stubs.mpickImpl ? stubs.mpickImpl(...a) : null) };
});

vi.mock('../ai-run', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  const orig = m.modelDisplayNameData as (...a: unknown[]) => unknown;
  return { ...m, modelDisplayNameData: (...a: unknown[]) => (stubs.dispImpl ? stubs.dispImpl(...a) : orig(...a)) };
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
__resetTermForTests({});
__resetViewForTests('term');
__resetMpickPrefsForTests({});

stubs.dispImpl = (id: unknown) => (id ? 'M:' + String(id) : '—');
stubs.effortImpl = () => false;
stubs.mpickImpl = null;
});

describe('TermView · estado inicial', () => {
it('idle: listo + modelo + effort oculto + brand agency', () => {
setTermSlice({ busy: false, model: 'm1', effort: 'medium', mode: 'agency' });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termStatusLeft')?.textContent).toBe('listo');
expect(el.querySelector('#termStatusRight')?.textContent).toBe('M:m1');
expect(el.querySelector('#termBrandTitle')?.textContent).toBe('MiaLike Chat');
expect(el.querySelector('#termBrandSub')?.textContent).toBe('Agency');
    const effort = el.querySelector('.term-effort');
expect(effort).not.toBeNull();
expect((effort as HTMLElement).hidden).toBe(true);
expect(el.querySelector('[data-effort="medium"]')).not.toBeNull();
unmount(el, root);
  });

it('busy: generating… + effort visible con on en high + brand normal', () => {
stubs.effortImpl = () => true;
setTermSlice({ busy: true, model: 'm2', effort: 'high', mode: 'normal' });
setViewSlice('term');
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termStatusLeft')?.textContent).toBe('generating…');
expect(el.querySelector('#termStatusRight')?.textContent).toBe('M:m2');
expect(el.querySelector('#termBrandTitle')?.textContent).toBe('Chat IA');
expect(el.querySelector('#termBrandSub')?.textContent).toBe('Native');
expect(el.querySelector('[data-effort="high"]')).not.toBeNull();

expect(el.querySelector('.term-effort-btn.on')).not.toBeNull();
unmount(el, root);
  });

it('projects visible solo en agency', () => {
setTermSlice({ mode: 'agency' });
    const a = mount(<TermView />);
expect((a.el.querySelector('#termProjectsSec') as HTMLElement | null)?.hidden).toBe(false);
unmount(a.el, a.root);
setTermSlice({ mode: 'normal' });
    const b = mount(<TermView />);
expect((b.el.querySelector('#termProjectsSec') as HTMLElement | null)?.hidden).toBe(true);
unmount(b.el, b.root);
  });
});

describe('TermView (hilo)', () => {
it('vacío: welcome dinámico, sin thread', () => {
setTermSlice({ msgs: [] });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('.claude-welcome')).not.toBeNull();
expect(el.querySelector('.claude-thread')).toBeNull();
unmount(el, root);
  });

it('con mensajes: thread 1:1 sin welcome', () => {
setTermSlice({
msgs: [
        { role: 'user', content: 'hola' },
        { role: 'assistant', content: 'buenas', model: 'm' },
      ],
    });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('.claude-thread')).not.toBeNull();
expect(el.textContent).toContain('hola');
expect(el.textContent).toContain('buenas');
expect(el.querySelector('.claude-welcome')).toBeNull();
unmount(el, root);
  });

it('contenido hostil queda inerte (contrato xss)', () => {
setTermSlice({ msgs: [{ role: 'user', content: '<script>alert(1)</script>' }] });
    const { el, root } = mount(<TermView />);

expect(el.querySelector('script')).toBeNull();
expect(el.textContent).toContain('<script>alert(1)</script>');
unmount(el, root);
  });

it('thinking + error transitorios dentro del thread', () => {
setTermSlice({ msgs: [{ role: 'user', content: 'hola' }], thinking: 'Demo', termErr: 'fallo x' });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('.term-thinking-msg')).not.toBeNull();
expect(el.textContent).toContain('Generando con Demo…');
expect(el.textContent).toContain('fallo x');
unmount(el, root);
  });
});

describe('TermView (side+attach+skills)', () => {
it('chats filtran por proyecto y marcan el activo', () => {
setTermSlice({
project: 'ventas',
chatId: 'b',
chats: [
        { id: 'a', title: 'A', project: 'webs', updated: 2 },
        { id: 'b', title: 'B', project: 'ventas', updated: 3 },
        { id: 'c', title: 'C', project: 'ventas', updated: 1 },
      ],
    });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('[data-chat="b"]')).not.toBeNull();
expect(el.querySelector('.claude-side-item.on')).not.toBeNull();
expect(el.querySelector('[data-chat="a"]')).toBeNull();

    const order = Array.from(el.querySelectorAll('[data-chat]')).map((n) => n.getAttribute('data-chat'));
expect(order.indexOf('b')).toBeLessThan(order.indexOf('c'));
unmount(el, root);
  });

it('búsqueda filtra por título', () => {
setTermSlice({
chats: [
        { id: 'a', title: 'Alfa', updated: 1 },
        { id: 'b', title: 'Beta', updated: 2 },
      ],
chatSearchOpen: true,
chatSearchQ: 'alf',
    });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('[data-chat="a"]')).not.toBeNull();
expect(el.querySelector('[data-chat="b"]')).toBeNull();
expect(el.querySelector('#termChatSearchWrap')).not.toBeNull();
unmount(el, root);
  });

it('pills de proyecto y colapso desde el slice', () => {
setTermSlice({ project: 'webs', projectsCollapsed: true });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('[data-project="webs"]')).not.toBeNull();
expect(el.querySelector('.claude-side-item.on')).not.toBeNull();
expect(el.querySelector('.is-collapsed')).not.toBeNull();
expect(el.querySelector('[aria-expanded="false"]')).not.toBeNull();
unmount(el, root);
  });

it('artefactos mapean ext/modelo', () => {
setTermSlice({
artifacts: [{ id: 'x"y', title: 'L', type: 'html', isHtml: true, content: '<b></b>', model: 'm', at: 0 }],
    });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('[data-art="xy"]')).not.toBeNull();
expect(el.textContent).toContain('HTML');
unmount(el, root);
  });

it('attach bar visible con chips y quitar', () => {
setTermSlice({ pendingFiles: [{ name: 'f.png', isImg: true }] });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('.term-attach-chip')).not.toBeNull();
expect(el.textContent).toContain('f.png');

expect(el.querySelectorAll('[data-act="termRemoveFile"]').length).toBe(0);
expect((el.querySelector('.term-attach-bar') as HTMLElement | null)?.hidden).toBe(false);
unmount(el, root);
  });

it('attach bar oculta sin ficheros', () => {
setTermSlice({ pendingFiles: [] });
    const { el, root } = mount(<TermView />);
expect((el.querySelector('#termAttachBar') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });

it('skills: count, on y has-skills', () => {
setTermSlice({ skills: ['copy-es'] });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termSkillsCountMenu')?.textContent).toBe('1');
expect(el.querySelector('.term-plus-skill.on')).not.toBeNull();
expect(el.querySelector('.claude-plus.has-skills')).not.toBeNull();
unmount(el, root);
  });
});

describe('TermView (files+agente)', () => {
  const arts = [
    { id: 'h1', title: 'Landing HTML · m', type: 'html', isHtml: true, content: '<b>ae</b>', model: 'm', at: 0 },
    { id: 'c1', title: 'CODE · m', type: 'js', isHtml: false, content: 'var x = 1;', model: 'm', at: 0 },
  ];

it('rail filtra por carpeta y marca selección', () => {
setTermSlice({ artifacts: arts, _filesFolder: 'html', _filesSel: 'h1' });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('[data-files-folder="html"]')).not.toBeNull();
expect(el.querySelector('.term-files-folder.on')).not.toBeNull();
expect(el.querySelector('.term-files-item.on')).not.toBeNull();
expect(el.textContent).toContain('Landing HTML');

expect(el.querySelectorAll('[data-act="termSelectFile"]').length).toBe(0);
expect(el.querySelector('[data-art="h1"]')).not.toBeNull();
unmount(el, root);
  });

it('body muestra preview html y título del archivo', () => {
setTermSlice({ artifacts: arts, _filesFolder: 'all', _filesSel: 'h1' });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termFilesTitle')?.textContent).toBe('Landing HTML · m');
expect(el.querySelector('.term-files-preview')).not.toBeNull();

expect(el.querySelectorAll('[data-act="termDownloadArtifact"]').length).toBe(0);
unmount(el, root);
  });

it('sin selección: empty-select sin acts', () => {
setTermSlice({ artifacts: arts, _filesFolder: 'all', _filesSel: null });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termFilesTitle')?.textContent).toBe('Selecciona un archivo');
expect(el.querySelector('.term-files-empty')).not.toBeNull();
expect(el.querySelectorAll('[data-act="termDownloadArtifact"]').length).toBe(0);
unmount(el, root);
  });

it('turnos OpenCode: pregunta + pensando + respuesta', () => {
setTermSlice({
msgs: [],
ocTurns: [
        { id: 'oc1', q: '¿hola?', txt: null, err: null },
        { id: 'oc2', q: 'otra', txt: 'línea1\nlínea2', err: null },
      ],
    });
    const { el, root } = mount(<TermView />);
expect(el.textContent).toContain('Tú · OpenCode');
expect(el.textContent).toContain('¿hola?');
expect(el.textContent).toContain('Pensando…');
expect(el.textContent).toContain('línea1');
expect(el.textContent).toContain('línea2');
expect(el.textContent).toContain('OpenCode · agente');
expect(el.querySelector('.claude-welcome')).toBeNull();
unmount(el, root);
  });

it('turno OpenCode con error', () => {
setTermSlice({ msgs: [], ocTurns: [{ id: 'oc9', q: 'q', txt: null, err: 'caído' }] });
    const { el, root } = mount(<TermView />);
expect(el.textContent).toContain('caído');
unmount(el, root);
  });
});

describe('TermView (modelSel)', () => {
beforeEach(() => {
stubs.mpickImpl = (uid: unknown, selected: unknown, onlyReady: unknown, _opts: unknown) => ({
uid,
selected,
onlyReady,
cls: 'mpick',
label: 'L:' + String(selected),
works: [{ id: 'all', hint: 'h', label: 'Todo' }],
    });
  });

it('shell con etiqueta y valor del modelo del slice', () => {
setTermSlice({ model: 'm-shell' });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termModelWrap')).not.toBeNull();
expect(el.querySelector('[data-mpick="term"]')).not.toBeNull();
expect(el.querySelector('[data-value="m-shell"]')).not.toBeNull();
expect(el.textContent).toContain('L:m-shell');
unmount(el, root);
  });

it('sin builder no hay shell (guard)', () => {
stubs.mpickImpl = null;
setTermSlice({ model: 'm-x' });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('[data-mpick="term"]')).toBeNull();
unmount(el, root);
  });
});

describe('TermView (título)', () => {
it('load: título del chat activo', () => {
setTermSlice({
chatId: 'c1',
msgs: [{ role: 'user', content: 'h' }],
chats: [{ id: 'c1', title: 'Mi chat', msgs: [] }],
    });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termChatTitle')?.textContent).toBe('Mi chat');
unmount(el, root);
  });

it('new vacío: título de modo; proyecto vacío: etiqueta', () => {
setTermSlice({ chatId: 'n', mode: 'agency', msgs: [], titleHint: 'mode', chats: [{ id: 'n', title: 'Nuevo chat' }] });
    const a = mount(<TermView />);
expect(a.el.querySelector('#termChatTitle')?.textContent).toBe('MiaLike Chat');
unmount(a.el, a.root);
setTermSlice({ titleHint: 'project', project: 'webs' });
    const b = mount(<TermView />);
expect(b.el.querySelector('#termChatTitle')?.textContent).toBe('Webs / landings');
unmount(b.el, b.root);
  });
});

describe('TermView (status/skills/artefactos)', () => {
it('stopped y error sobreviven al slice', () => {
setTermSlice({ busy: false, abort: true });
    const a = mount(<TermView />);
expect(a.el.querySelector('#termStatusLeft')?.textContent).toBe('stopped');
unmount(a.el, a.root);
setTermSlice({ abort: false, termErr: 'x' });
    const b = mount(<TermView />);
expect(b.el.querySelector('#termStatusLeft')?.textContent).toBe('error');
unmount(b.el, b.root);
setTermSlice({ termErr: null });
    const c = mount(<TermView />);
expect(c.el.querySelector('#termStatusLeft')?.textContent).toBe('listo');
unmount(c.el, c.root);
  });

it('skills ocultas en modo normal', () => {
setTermSlice({ mode: 'agency' });
    const a = mount(<TermView />);
expect(a.el.querySelector('.term-plus-section[hidden]')).toBeNull();
unmount(a.el, a.root);
setTermSlice({ mode: 'normal' });
    const b = mount(<TermView />);
expect(b.el.querySelector('.term-plus-section[hidden]')).not.toBeNull();
unmount(b.el, b.root);
  });

it('artefactos con id estable ante trim frontal', () => {

    const a = { role: 'assistant', content: 'uno ```js\nAAAABBBB\n``` fin', model: 'm' };
    const b = { role: 'assistant', content: 'dos ```js\nCCCCDDDD\n``` fin', model: 'm' };
setTermSlice({ msgs: [{ role: 'user', content: 'h' }, a, b] });
    const m1 = mount(<TermView />);
    const ids1 = Array.from(m1.el.querySelectorAll('.chat-artifact')).map((n) => n.getAttribute('id'));
expect(ids1.length).toBe(2);
expect(new Set(ids1).size).toBe(2);
expect(ids1.every((id) => (id || '').startsWith('tm'))).toBe(true);
unmount(m1.el, m1.root);
setTermSlice({ msgs: [{ role: 'user', content: 'h' }, b] });
    const m2 = mount(<TermView />);
    const ids2 = Array.from(m2.el.querySelectorAll('.chat-artifact')).map((n) => n.getAttribute('id'));
expect(ids2).toEqual([ids1[1]]);
unmount(m2.el, m2.root);
  });
});

describe('TermView (stop)', () => {
it('stop visible solo en busy', () => {
setTermSlice({ busy: true });
    const { el, root } = mount(<TermView />);
expect(el.querySelector('#termStopBtn')).not.toBeNull();
expect(el.querySelector('.claude-stop-sq.on')).not.toBeNull();
unmount(el, root);
setTermSlice({ busy: false });
    const c = mount(<TermView />);
expect(c.el.querySelector('.claude-stop-sq')).not.toBeNull();
expect(c.el.querySelector('.claude-stop-sq.on')).toBeNull();
unmount(c.el, c.root);
  });
});

describe('TermView · barra lateral', () => {
it('effort sin data-act y side abierto en boot (sin side-open)', () => {
setTermSlice({ effort: 'high', model: 'm1' });
stubs.effortImpl = () => true;
    const { el, root } = mount(<TermView />);
expect(el.querySelectorAll('[data-act="termSetEffort"]').length).toBe(0);
expect(el.querySelector('[data-effort="high"]')).not.toBeNull();
expect(el.querySelector('.term-effort-btn.on')).not.toBeNull();
expect(el.querySelectorAll('[data-act="toggleClaudeSide"]').length).toBe(0);
expect(el.querySelector('#claudeSide')).not.toBeNull();
expect(el.querySelector('.claude-side.collapsed')).toBeNull();
expect(el.querySelector('.side-open')).toBeNull();
unmount(el, root);
  });
});

describe('TermView · nuevo chat', () => {
it('new chat con handler (sin data-act)', () => {
    const { el, root } = mount(<TermView />);
expect(el.querySelectorAll('[data-act="termNewChat"]').length).toBe(0);
expect(el.querySelector('#termNewBtn')).not.toBeNull();
unmount(el, root);
  });
});
