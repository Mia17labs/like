// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { BugReportModal } from '../modalsview';
import { setBugUiSlice, __resetBugUiForTests } from '../../../store/slices/bugUi';

function render(el: HTMLDivElement, node: React.JSX.Element): ReturnType<typeof createRoot> {
  const root = createRoot(el);
act(() => { root.render(node); });
  return root;
}

describe('BugReportModal (behavioral)', () => {
it('open por slice sincroniza contenedor', () => {
__resetBugUiForTests();
    const host = document.createElement('div');
host.id = 'bugReportModal';
document.body.appendChild(host);
    const root = render(host, <BugReportModal />);
expect(host.hidden).toBe(true);
expect(host.classList.contains('open')).toBe(false);
act(() => { setBugUiSlice({ open: true }); });
expect(host.hidden).toBe(false);
expect(host.classList.contains('open')).toBe(true);
    const ta = host.querySelector('#bugReportText') as HTMLTextAreaElement | null;
expect(ta).not.toBe(null);
act(() => { setBugUiSlice({ open: false }); });
expect(host.hidden).toBe(true);
expect(host.classList.contains('open')).toBe(false);
act(() => { root.unmount(); });
host.remove();
__resetBugUiForTests();
  });
});
