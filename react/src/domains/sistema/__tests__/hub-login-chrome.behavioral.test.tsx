// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { HubGateView } from '../hubgateview';
import { LoginGateView } from '../logingateview';
import { setHubMetaSlice, __resetHubMetaForTests } from '../../../store/slices/hubMeta';
import { setLoginErrSlice, __resetLoginErrForTests } from '../../../store/slices/loginUi';
import { setBodyFlag } from '../../../store/slices/bodyFlags';
import { TopbarView } from '../topbarview';
import { setViewHistSlice, setViewHistIdxSlice } from '../../../store/slices/misc';
import { toggleBgJobsPanel } from '../../../lib/jobs';
import { setJobsUiSlice, __resetJobsUiForTests } from '../../../store/slices/jobsUi';

function render(el: HTMLDivElement, node: React.JSX.Element): ReturnType<typeof createRoot> {
  const root = createRoot(el);
act(() => { root.render(node); });
  return root;
}

describe('HubGate chrome (behavioral)', () => {
it('hub limpio: icono directo, tarjeta con título y descripción, sin adornos', () => {
__resetHubMetaForTests();
    setBodyFlag('hub-chat-pick-open', false);
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = render(el, <HubGateView />);
    const cards = [...el.querySelectorAll('#hubMainSections .hub-card')];
expect(cards).toHaveLength(3);
expect(el.querySelector('.hub-diamond, .hub-chains, .hub-chain-node, .hub-card-top, .hub-card-ico, .hub-card-kicker, .hub-badge, .hub-feats, .hub-card-go, .hub-section-label')).toBeNull();
    for (const card of cards) {
expect(card.children).toHaveLength(2);
      const icon = card.children[0] as HTMLImageElement;
      const body = card.children[1] as HTMLElement;
expect(icon.tagName).toBe('IMG');
expect(icon.classList.contains('hub-card-icon')).toBe(true);
expect(icon.getAttribute('alt')).toBe('');
expect(icon.parentElement).toBe(card);
expect(body.classList.contains('hub-card-body')).toBe(true);
expect(body.children).toHaveLength(2);
expect(body.children[0].tagName).toBe('B');
expect(body.children[1].tagName).toBe('SPAN');
    }
    const text = el.querySelector('#hubMainSections')?.textContent || '';
expect(text).not.toMatch(/\b0[1-3]\b/);
expect(text).not.toContain('Captura y cierre');
expect(text).not.toContain('Asistente IA');
expect(text).not.toContain('Canales y margen');
act(() => { root.unmount(); });
el.remove();
__resetHubMetaForTests();
  });

it('toggle + avatar + picker + pick por slice/body-flag', () => {
__resetHubMetaForTests();
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = render(el, <HubGateView />);
    const tog = el.querySelector('#hubSessionToggle') as HTMLElement | null;
expect(tog && (tog as HTMLElement).hidden).toBe(true);
act(() => {
setHubMetaSlice({ show: true, on: true, name: 'Admin', avatar: 'assets/avatars/pfp-01.svg', pickerOpen: true });
setBodyFlag('hub-chat-pick-open', true);
    });
expect(tog && (tog as HTMLElement).hidden).toBe(false);
expect(tog && tog.classList.contains('on')).toBe(true);
expect(tog && tog.textContent).toContain('Admin');
    const img = el.querySelector('#hubAdminImg') as HTMLImageElement | null;
expect(img && img.src).toContain('pfp-01.svg');
    const pick = el.querySelector('#avatarPicker') as HTMLElement | null;
expect(pick && (pick as HTMLElement).hidden).toBe(false);
    const chatPick = el.querySelector('#hubChatPick') as HTMLElement | null;
    const main = el.querySelector('#hubMainSections') as HTMLElement | null;
expect(chatPick && (chatPick as HTMLElement).hidden).toBe(false);
expect(main && (main as HTMLElement).hidden).toBe(true);
act(() => {
setBodyFlag('hub-chat-pick-open', false);
root.unmount();
    });
el.remove();
__resetHubMetaForTests();
  });
});

describe('LoginGate barra de carga (behavioral)', () => {
it('muestra la barra con la fase real del arranque', () => {
__resetGateUiForTests();
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = render(el, <LoginGateView />);
    const bar = el.querySelector('#loginProgress') as HTMLElement | null;
expect(bar && (bar as HTMLElement).hidden).toBe(true);
act(() => { setGateUiSlice({ phase: 'data' }); });
expect(bar && (bar as HTMLElement).hidden).toBe(false);
expect(bar && bar.className).toContain('lp-data');
expect(bar && bar.textContent).toContain('Descargando tus datos');
expect(el.querySelector('#loginProgress .login-progress-bar i')).toBeTruthy();
act(() => { root.unmount(); });
el.remove();
__resetGateUiForTests();
  });
});

describe('LoginGate error (behavioral)', () => {
it('error por slice', () => {
__resetLoginErrForTests();
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = render(el, <LoginGateView />);
    const box = el.querySelector('#loginErr') as HTMLElement | null;
expect(box && (box as HTMLElement).hidden).toBe(true);
act(() => { setLoginErrSlice('mal'); });
expect(box && (box as HTMLElement).hidden).toBe(false);
expect(box && box.classList.contains('show')).toBe(true);
expect(box && box.textContent).toBe('mal');
act(() => { root.unmount(); });
el.remove();
__resetLoginErrForTests();
  });
});

import { setGateUiSlice, __resetGateUiForTests } from '../../../store/slices/gateUi';

describe('LoginGate gates+inputs (behavioral)', () => {
it('slice controla inputs y contenedor', () => {
__resetGateUiForTests();
    const host = document.createElement('div');
host.id = 'loginGate';
document.body.appendChild(host);
    const root = render(host, <LoginGateView />);
expect(host.classList.contains('hidden')).toBe(false);
    const u = host.querySelector('#loginUser') as HTMLInputElement | null;
    const p = host.querySelector('#loginPass') as HTMLInputElement | null;
expect(u && u.value).toBe('');
act(() => { setGateUiSlice({ user: 'admin', pass: 's3cr3t', loginHidden: true }); });
expect(u && u.value).toBe('admin');
expect(p && p.value).toBe('s3cr3t');
expect(host.classList.contains('hidden')).toBe(true);
act(() => { setGateUiSlice({ loginHidden: false, pass: '' }); });
expect(host.classList.contains('hidden')).toBe(false);
expect(p && p.value).toBe('');
act(() => { root.unmount(); });
host.remove();
__resetGateUiForTests();
  });
});

describe('TopbarView nav (behavioral)', () => {
it('disabled por historial', () => {
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = render(el, <TopbarView />);
    const back = el.querySelector('#btnNavBack') as HTMLButtonElement | null;
    const fwd = el.querySelector('#btnNavFwd') as HTMLButtonElement | null;
act(() => {
setViewHistSlice(['panel']);
setViewHistIdxSlice(0);
    });
expect(back && back.disabled).toBe(true);
expect(fwd && fwd.disabled).toBe(true);
act(() => {
setViewHistSlice(['panel', 'connect']);
setViewHistIdxSlice(1);
    });
expect(back && back.disabled).toBe(false);
expect(fwd && fwd.disabled).toBe(true);
act(() => { root.unmount(); });
el.remove();
  });
});

describe('TopbarView jobs (behavioral)', () => {
it('toggle abre/cierra + label por slice', () => {
__resetJobsUiForTests();
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = render(el, <TopbarView />);
    const panel = el.querySelector('#bgJobsPanel') as HTMLElement | null;
    const lab = el.querySelector('.bg-jobs-label') as HTMLElement | null;
expect(panel && panel.hidden).toBe(true);
expect(lab && lab.textContent).toBe('0 tareas');
act(() => {
setJobsUiSlice({ label: '2 en curso', count: 2 });
toggleBgJobsPanel();
    });

    const moved = document.getElementById('bgJobsPanel') as HTMLElement | null;
expect(moved && moved.hidden).toBe(false);
expect(lab && lab.textContent).toBe('2 en curso');
    const chip = el.querySelector('#bgJobsChip') as HTMLElement | null;
expect(chip && chip.getAttribute('aria-expanded')).toBe('true');
act(() => { toggleBgJobsPanel(); });
expect(moved && moved.hidden).toBe(true);
act(() => { root.unmount(); });
el.remove();
__resetJobsUiForTests();
  });
});
