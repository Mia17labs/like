// @vitest-environment happy-dom

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { BizThumb } from '../bizthumb';
import { googlePhotoUrl, googlePlacePhotoB64 } from '../fuentes-places';
import { __resetPlacePhotoCacheForTests } from '../place-photo';

const mockState = vi.hoisted(() => ({ sb: false }));

vi.mock('../../../lib/prov-fetch', () => ({
  sbOn: () => mockState.sb,
}));

vi.mock('../fuentes-places', () => ({
  googlePhotoUrl: vi.fn(),
  googlePlacePhotoB64: vi.fn(),
}));

type IoCb = (entries: Array<{ isIntersecting: boolean }>) => void;
const io = { cb: null as IoCb | null, observed: 0, disconnected: 0 };
class FakeIO {
  constructor(cb: IoCb) {
    io.cb = cb;
  }
  observe(): void {
    io.observed++;
  }
  disconnect(): void {
    io.disconnected++;
  }
}

const BIZ = { name: 'Bar', photos: [{ name: 'places/p1/photos/f1' }] };
let el: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
const realIO = globalThis.IntersectionObserver;

beforeEach(() => {
  vi.clearAllMocks();
  __resetPlacePhotoCacheForTests();
  Object.assign(io, { cb: null, observed: 0, disconnected: 0 });
  globalThis.IntersectionObserver = FakeIO as unknown as typeof IntersectionObserver;
  el = document.createElement('div');
  document.body.appendChild(el);
  root = createRoot(el);
});

afterEach(() => {
  act(() => root.unmount());
  el.remove();
  globalThis.IntersectionObserver = realIO;
});

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 10));
  });
}

describe('BizThumb', () => {
  it('sin foto real de Places no pinta nada', () => {
    act(() => root.render(<BizThumb biz={{ name: 'Bar' }} />));
    expect(el.innerHTML).toBe('');
  });

  it('local: foto directa con la clave del navegador', () => {
    vi.mocked(googlePhotoUrl).mockReturnValue('https://places.example/f1.jpg');
    act(() => root.render(<BizThumb biz={BIZ} />));
    expect(el.querySelector('img')?.getAttribute('src')).toBe('https://places.example/f1.jpg');
    expect(io.observed).toBe(0);
  });

  it('servidor: pide la foto al entrar en pantalla y desconecta el observer', async () => {
    mockState.sb = true;
    vi.mocked(googlePlacePhotoB64).mockResolvedValue({ b64: 'QUJD', mime: 'image/png' });
    act(() => root.render(<BizThumb biz={BIZ} />));
    expect(io.observed).toBe(1);
    expect(googlePlacePhotoB64).not.toHaveBeenCalled();
    act(() => io.cb?.([{ isIntersecting: true }]));
    await flush();
    expect(googlePlacePhotoB64).toHaveBeenCalledTimes(1);
    expect(el.querySelector('img')?.getAttribute('src')).toBe('data:image/png;base64,QUJD');
    expect(io.disconnected).toBeGreaterThanOrEqual(1);
    mockState.sb = false;
  });

  it('servidor sin foto (caducada o sin clave): fuera la miniatura', async () => {
    mockState.sb = true;
    vi.mocked(googlePlacePhotoB64).mockResolvedValue({ b64: '', mime: '' });
    act(() => root.render(<BizThumb biz={BIZ} />));
    act(() => io.cb?.([{ isIntersecting: true }]));
    await flush();
    expect(el.innerHTML).toBe('');
    mockState.sb = false;
  });
});
