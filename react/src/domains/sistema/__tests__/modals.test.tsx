// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import {
PreviewModal, WebPreviewModal, BugReportModal, WchatFullModal,
ConnJumpTop, WebChatAppleModal, ProtoAppleModal, SidebarReopenBtn,
} from '../modalsview';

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

describe('ModalsView 1:1', () => {
it('preview (en main, con contenedor hidden)', () => {
    const { el, root } = mount(<PreviewModal />);
expect(el.querySelector('#previewModal')).not.toBeNull();
expect(el.querySelector('#previewModal')?.className).toContain('preview-modal');
expect(el.querySelector('#previewBody')).not.toBeNull();
expect(el.querySelector('#previewTitle')).not.toBeNull();

    for (const a of ['closePreview', 'previewExportPDF', 'previewCopy', 'previewDownload'])
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((b) => b.textContent === 'Copiar')).toBe(true);
unmount(el, root);
  });
it('web/bug/wchat modals', () => {
    const w = mount(<WebPreviewModal />);
expect(w.el.querySelector('#webPreviewBody')).not.toBeNull();
unmount(w.el, w.root);
    const b = mount(<BugReportModal />);
expect(b.el.querySelector('#bugReportText')).not.toBeNull();

expect(b.el.querySelectorAll('[data-act="sendBugReport"]').length).toBe(0);
expect(b.el.querySelectorAll('[data-act="closeBugReport"]').length).toBe(0);
    const btns = Array.from(b.el.querySelectorAll('button'));
expect(btns.some((x) => x.textContent === 'Enviar y descargar .md')).toBe(true);
unmount(b.el, b.root);
    const c = mount(<WchatFullModal />);
expect(c.el.querySelector('#wchatFullIframe')).not.toBeNull();
unmount(c.el, c.root);
  });
it('apple modals + chrome', () => {
    const a = mount(<WebChatAppleModal />);
expect(a.el.querySelector('#webChatAppleBody')).not.toBeNull();
unmount(a.el, a.root);
    const p = mount(<ProtoAppleModal />);
expect(p.el.querySelector('#protoAppleTitle')).not.toBeNull();
    const frame = p.el.querySelector('#protoAppleFrame');
expect(frame).not.toBeNull();
expect(frame?.hasAttribute('referrerPolicy')).toBe(true);
unmount(p.el, p.root);
    const j = mount(<ConnJumpTop />);
expect(j.el.querySelector('[data-act="scrollConnTop"]')).not.toBeNull();
expect(j.el.querySelector('#connJumpTopBtn')).toBeNull();
unmount(j.el, j.root);
    const r = mount(<SidebarReopenBtn />);

expect(r.el.querySelectorAll('[data-act="toggleSidebar"]').length).toBe(0);
expect(r.el.querySelector('#sidebar-reopen, .sidebar-reopen')).not.toBeNull();
unmount(r.el, r.root);
  });
});
