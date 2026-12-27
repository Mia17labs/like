// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { isViewMounted, mountView, registerViewLoader, unmountView } from '../viewmount';

describe('unmountView (T18c)', () => {
it('false si nunca montó; true→remount tras ciclo', async () => {
expect(unmountView('x-unmount-pilot')).toBe(false);
registerViewLoader('x-unmount-pilot', () => Promise.resolve({}));
    const el = document.createElement('section');
el.id = 'view-x-unmount-pilot';
document.body.appendChild(el);
    try {
expect(await mountView('x-unmount-pilot')).toBe(true);
expect(isViewMounted('x-unmount-pilot')).toBe(true);
expect(unmountView('x-unmount-pilot')).toBe(true);
expect(isViewMounted('x-unmount-pilot')).toBe(false);
expect(unmountView('x-unmount-pilot')).toBe(false);
expect(await mountView('x-unmount-pilot')).toBe(true);
expect(isViewMounted('x-unmount-pilot')).toBe(true);
expect(unmountView('x-unmount-pilot')).toBe(true);
    } finally {
el.remove();
    }
  });
});
