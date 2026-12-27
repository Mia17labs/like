// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ProtoAppleModal, WchatFullModal, WebChatAppleModal } from '../modalsview';
import { setWebsModalSlice, __resetWebsModalForTests } from '../../../store/slices/websModal';

function host(id: string, cls: string): HTMLDivElement {
  const el = document.createElement('div');
el.id = id;
el.className = cls;
el.hidden = true;
document.body.appendChild(el);
  return el;
}

describe('Webs modals (behavioral)', () => {
it('proto abre con título/html y cierra limpiando', () => {
__resetWebsModalForTests();
    const m = host('protoAppleModal', 'apple-win-modal');
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<ProtoAppleModal />); });
act(() => { setWebsModalSlice({ proto: { open: true, fs: true, title: 'T · P', html: '<p>x</p>' } }); });
expect(m.hidden).toBe(false);
expect(m.classList.contains('proto-fs')).toBe(true);
    const title = el.querySelector('#protoAppleTitle') as HTMLElement | null;
expect(title && title.textContent).toBe('T · P');
    const frame = el.querySelector('#protoAppleFrame') as HTMLIFrameElement | null;
expect(frame && frame.getAttribute('srcdoc')).toBe('<p>x</p>');
act(() => { setWebsModalSlice({ proto: { open: false, fs: false, title: 'Prototipo', html: '' } }); });
expect(m.hidden).toBe(true);
act(() => { root.unmount(); });
el.remove();
m.remove();
__resetWebsModalForTests();
  });
it('wchat abre/cierra por clase', () => {
__resetWebsModalForTests();
    const m = host('wchatFullModal', 'wchat-full-modal');
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<WchatFullModal />); });
act(() => { setWebsModalSlice({ wchat: { open: true, html: '<p>w</p>' } }); });
expect(m.classList.contains('open')).toBe(true);
act(() => { setWebsModalSlice({ wchat: { open: false, html: '' } }); });
expect(m.classList.contains('open')).toBe(false);
act(() => { root.unmount(); });
el.remove();
m.remove();
__resetWebsModalForTests();
  });
it('apple maximiza/minimiza/cierra con la card en casa', () => {
__resetWebsModalForTests();
    const m = host('webChatAppleModal', 'apple-win-modal');
    const body = document.createElement('div');
body.id = 'webChatAppleBody';
m.appendChild(body);
    const home = document.createElement('div');
document.body.appendChild(home);
    const card = document.createElement('div');
card.id = 'webChatboxCard';
home.appendChild(card);
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<WebChatAppleModal />); });
act(() => { setWebsModalSlice({ apple: { open: true, min: false } }); });
expect(m.hidden).toBe(false);
expect(card.parentNode).toBe(body);
act(() => { setWebsModalSlice({ apple: { open: false, min: true } }); });
expect(m.hidden).toBe(true);
expect(card.parentNode).toBe(body);
act(() => { setWebsModalSlice({ apple: { open: false, min: false } }); });
expect(card.parentNode).toBe(home);
act(() => { root.unmount(); });
el.remove();
m.remove();
home.remove();
__resetWebsModalForTests();
  });
});
