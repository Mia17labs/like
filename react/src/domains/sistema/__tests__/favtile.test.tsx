// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { probeFavicon } from '../../io/assets';
import { FavTile } from '../icons';
import { logoFallbackDataUri } from '../brands';

class FakeImage {
static all: FakeImage[] = [];
onload: (() => void) | null = null;
onerror: (() => void) | null = null;
decoding = '';
naturalWidth = 0;
naturalHeight = 0;
src = '';
  constructor() {
FakeImage.all.push(this);
  }
ok(px = 32): void {
this.naturalWidth = px;
this.naturalHeight = px;
    if (this.onload) this.onload();
  }
fail(): void {
    if (this.onerror) this.onerror();
  }
}

const RealImage = globalThis.Image;
beforeEach(() => {
FakeImage.all = [];
vi.useFakeTimers();
  (globalThis as { Image: unknown }).Image = FakeImage;
});
afterEach(() => {
vi.useRealTimers();
  (globalThis as { Image: unknown }).Image = RealImage;
});

describe('probeFavicon', () => {
it('s2 OK: onDone con la URL s2 (fuente única CSP)', () => {
    const done = vi.fn();
probeFavicon('cal.com', 64, done);
expect(FakeImage.all[0].src).toBe('https://www.google.com/s2/favicons?domain=cal.com&sz=64');
FakeImage.all[0].ok();
expect(done).toHaveBeenCalledWith('https://www.google.com/s2/favicons?domain=cal.com&sz=64');
  });
it('s2 falla o timeout → onDone("") sin fallback directo', () => {
    const done = vi.fn();
probeFavicon('x.com', 64, done);
FakeImage.all[0].fail();
expect(done).toHaveBeenCalledWith('');
expect(FakeImage.all).toHaveLength(1);
  });
it('cancel desarma el timer y silencia callbacks', () => {
    const done = vi.fn();
    const cancel = probeFavicon('x.com', 64, done);
cancel();
expect(vi.getTimerCount()).toBe(0);
vi.advanceTimersByTime(10000);
expect(FakeImage.all).toHaveLength(1);
expect(done).not.toHaveBeenCalled();
  });
it('dominio muerto (bookings.microsoft) → sin petición y done("")', () => {
    
    const done = vi.fn();
    probeFavicon('bookings.microsoft.com', 64, done);
    expect(done).toHaveBeenCalledWith('');
    expect(FakeImage.all).toHaveLength(0);
  });
});

describe('<FavTile>', () => {
it('tile local hasta que el probe carga; desmontar cancela', () => {
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<FavTile className="bk-logo" label="CA" bg="#0A66FF" domain="cal.com" alt="CA" size={22} />); });
    const img = el.querySelector('img.bk-logo') as HTMLImageElement;
expect(img.getAttribute('src')).toBe(logoFallbackDataUri('CA', '#0A66FF'));
expect(img.hasAttribute('data-img-fallback')).toBe(false);
act(() => { FakeImage.all[0].ok(); });
expect(img.getAttribute('src')).toBe('https://www.google.com/s2/favicons?domain=cal.com&sz=64');
act(() => { root.render(<FavTile className="bk-logo" label="SB" bg="#0EA5E9" domain="simplybook.me" alt="SB" size={22} />); });
expect(img.getAttribute('src')).toBe(logoFallbackDataUri('SB', '#0EA5E9'));
act(() => { root.unmount(); });
expect(vi.getTimerCount()).toBe(0);
el.remove();
  });
it('sin dominio: solo tile, sin probe', () => {
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<FavTile label="ST" bg="#E34F26" domain="" alt="ST" size={22} />); });
expect(FakeImage.all).toHaveLength(0);
expect((el.querySelector('img') as HTMLImageElement).getAttribute('src')).toBe(logoFallbackDataUri('ST', '#E34F26'));
act(() => { root.unmount(); });
el.remove();
  });
});
