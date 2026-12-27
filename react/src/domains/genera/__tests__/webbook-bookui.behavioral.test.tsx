// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { WebbookView } from '../webbookview';
import { setBookUiSlice, __resetBookUiForTests } from '../../../store/slices/bookUi';
import { logoFallbackDataUri } from '../../sistema/brands';

function renderWb(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<WebbookView />); });
  return { el, root };
}

describe('WebbookView booking (behavioral, W4)', () => {
it('reposo: vacíos, ventana sin activar, preview oculto', () => {
__resetBookUiForTests();
    const { el, root } = renderWb();
    const st = el.querySelector('#webbookStatus') as HTMLElement | null;
expect(st && (st.textContent || '')).toBe('');
    const at = el.querySelector('#bkAttachStatus') as HTMLElement | null;
expect(at && (at.textContent || '')).toBe('');
    const win = el.querySelector('#bkProvWin') as HTMLElement | null;
expect(win && win.classList.contains('is-active')).toBe(false);
    const card = el.querySelector('#webbookPreviewCard') as HTMLElement | null;
expect(card && (card as HTMLElement).hidden).toBe(true);
act(() => { root.unmount(); });
el.remove();
__resetBookUiForTests();
  });
it('slice pinta meta, status, attach, ventana y preview', () => {
__resetBookUiForTests();
    const { el, root } = renderWb();
act(() => {
setBookUiSlice({
status: 'Generating…',
metaNm: 'Provider X',
metaHint: 'h',
metaDesc: 'd',
provTitle: 'Shopify workspace',
provActive: true,
attach: 'Attached · u',
previewReady: true,
      });
    });
    const st = el.querySelector('#webbookStatus') as HTMLElement | null;
expect(st && (st.textContent || '')).toBe('Generating…');
    const win = el.querySelector('#bkProvWin') as HTMLElement | null;
expect(win && win.classList.contains('is-active')).toBe(true);
    const card = el.querySelector('#webbookPreviewCard') as HTMLElement | null;
expect(card && (card as HTMLElement).hidden).toBe(false);
act(() => {
__resetBookUiForTests();
root.unmount();
    });
el.remove();
  });
});

describe('WebbookView remainder (behavioral)', () => {
it('slice pinta panel native, inputs y frame', () => {
__resetBookUiForTests();
    const { el, root } = renderWb();
    const panel = el.querySelector('#bkNativePanel') as HTMLElement | null;
expect(panel && panel.hidden).toBe(true);
    const frame = el.querySelector('#bkProvFrame') as HTMLElement | null;
expect(frame && frame.hidden).toBe(false);
act(() => {
setBookUiSlice({ nativeOn: true, nativeName: 'Calendly', nativePh: 'https://x', waStyle: 'whatsapp', calUrl: 'https://x/y', waPhone: '3461', provFrameHidden: true });
    });
expect(panel && panel.hidden).toBe(false);
    const lab = el.querySelector('#webbookProviderLabel') as HTMLInputElement | null;
expect(lab && lab.value).toBe('Calendly');
    const cal = el.querySelector('#webbookCalendly') as HTMLInputElement | null;
expect(cal && cal.value).toBe('https://x/y');
expect(cal && cal.placeholder).toBe('https://x');
    const wa = el.querySelector('#webbookWa') as HTMLInputElement | null;
expect(wa && wa.value).toBe('3461');
    const st = el.querySelector('#webbookStyle') as HTMLSelectElement | null;
expect(st && st.value).toBe('whatsapp');
expect(frame && frame.hidden).toBe(true);
act(() => {
__resetBookUiForTests();
root.unmount();
    });
el.remove();
  });
it('logo nativo por slice (tile + `·` oculto); sin logo, solo `·`', () => {
__resetBookUiForTests();
    const { el, root } = renderWb();
    const ico = el.querySelector('#bkNativeIco') as HTMLElement;
expect(el.querySelector('#bkNativeLogo')).toBeNull();
expect(ico.hidden).toBe(false);
act(() => { setBookUiSlice({ logoLbl: 'CA', logoBg: '#0A66FF', logoDom: '', logoBrand: 'calcom' }); });
    const logo = el.querySelector('#bkNativeLogo') as HTMLImageElement;
expect(logo.getAttribute('src')).toBe(logoFallbackDataUri('CA', '#0A66FF'));
expect(logo.getAttribute('data-brand')).toBe('calcom');
expect(ico.hidden).toBe(true);
    const plats = el.querySelectorAll('#bkPlatforms img.bk-logo');
expect(plats).toHaveLength(12);
expect(plats[0].getAttribute('src')).toBe(logoFallbackDataUri('ST', '#E34F26'));
act(() => { root.unmount(); });
el.remove();
__resetBookUiForTests();
  });
});
