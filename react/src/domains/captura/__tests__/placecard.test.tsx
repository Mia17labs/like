// @vitest-environment happy-dom

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { PlaceCard } from '../placecard';
import { googlePhotoUrl, googlePlaceDetails, googlePlacePhotoB64, googleVisionOcr } from '../fuentes';
import type { BizItem } from '../../../store/slices/biz';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetPlacePhotoCacheForTests } from '../place-photo';
import { findSocialsAi } from '../social-ai';

const mockState = vi.hoisted(() => ({ sb: true }));

vi.mock('../../../lib/prov-fetch', () => ({
  sbOn: () => mockState.sb,
}));

vi.mock('../fuentes-places', async () => {
  const f = await import('../fuentes');
  return { googlePhotoUrl: f.googlePhotoUrl, googlePlacePhotoB64: f.googlePlacePhotoB64 };
});
vi.mock('../social-ai', async (orig) => ({ ...(await orig<typeof import('../social-ai')>()), findSocialsAi: vi.fn() }));

vi.mock('../fuentes', () => ({
  googlePhotoUrl: vi.fn(),
  googlePlaceDetails: vi.fn(),
  googlePlacePhotoB64: vi.fn(),
  googleVisionOcr: vi.fn(),
}));

const DETAILS = {
  photos: [{ name: 'places/abc/photos/xyz' }],
  reviews: [{ text: { text: 'Muy buen servicio' }, rating: 5, authorAttribution: { displayName: 'Juan' } }],
  editorialSummary: { text: 'Un lugar acogedor' },
  regularOpeningHours: { weekdayDescriptions: ['Lunes: 9:00–18:00'] },
};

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

async function flush(): Promise<void> {
  await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
}

function makeBiz(extra?: Partial<BizItem>): BizItem {
  return {
    id: 'b1',
    name: 'Test Business',
    placeId: 'place123',
    sector: 'Restaurante',
    city: 'Madrid',
    rating: 4.5,
    reviews: 42,
    phone: '+34 612 345 678',
    priceLevel: 2,
    businessStatus: 'OPERATIONAL',
    types: ['restaurant', 'food'],
    websiteUri: 'https://example.com',
    mapsUri: 'https://maps.google.com/?q=test',
    editorialSummary: 'Un lugar con encanto',
    hours: 'Lunes: 9:00–18:00',
    photos: [{ name: 'places/abc/photos/xyz' }],
    ...extra,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  __resetPlacePhotoCacheForTests();
  
  (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = undefined;
  mockState.sb = true;
  vi.mocked(googlePhotoUrl).mockReturnValue('https://example.com/photo.jpg');
  vi.mocked(googlePlaceDetails).mockResolvedValue(DETAILS);
  vi.mocked(googlePlacePhotoB64).mockResolvedValue({ b64: 'Zm90bw==', mime: 'image/jpeg' });
  vi.mocked(googleVisionOcr).mockResolvedValue(['Horario: 9-18']);
});

describe('PlaceCard', () => {
  it('no renderiza nada cuando biz es null', () => {
    const { el, root } = mount(<PlaceCard biz={null} onClose={() => {}} />);
    expect(el.querySelector('#placeCardModal')).toBeNull();
    unmount(el, root);
  });

  it('muestra el nombre del negocio', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    expect(el.textContent).toContain('Test Business');
    unmount(el, root);
  });

  it('muestra rating, reseñas, precio €€ (nivel 2), estado y tipos', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    expect(el.textContent).toContain('4.5');
    expect(el.textContent).toContain('(42 reseñas)');
    expect(el.textContent).toContain('€€');
    expect(el.textContent).toContain('Operativo');
    
    expect(el.textContent).toContain('Restaurante');
    expect(el.textContent).toContain('Comida');
    unmount(el, root);
  });

  it('no muestra precio con nivel 0 (gratis/desconocido)', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz({ priceLevel: 0 })} onClose={() => {}} />);
    expect(el.textContent).not.toContain('€');
    unmount(el, root);
  });

  it('muestra teléfono y botón WhatsApp solo para móvil', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    expect(el.querySelector('a[href="tel:+34612345678"]')).not.toBeNull();
    expect(el.querySelector('a[href*="wa.me"]')).not.toBeNull();
    unmount(el, root);
  });

  it('sin WhatsApp para fijo', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz({ phone: '+34 91 123 4567' })} onClose={() => {}} />);
    expect(el.querySelector('a[href*="wa.me"]')).toBeNull();
    unmount(el, root);
  });

  it('muestra enlaces Web y Maps', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    expect(el.querySelector('a[href="https://example.com"]')).not.toBeNull();
    expect(el.querySelector('a[href="https://maps.google.com/?q=test"]')).not.toBeNull();
    unmount(el, root);
  });

  it('muestra editorial del biz y, tras cargar, la de detalles', async () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    expect(el.textContent).toContain('Un lugar con encanto');
    await flush();
    expect(el.textContent).toContain('Un lugar acogedor');
    unmount(el, root);
  });

  it('carga detalles, horario y reseñas de Place', async () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    expect(vi.mocked(googlePlaceDetails)).toHaveBeenCalledWith('place123');
    expect(el.textContent).toContain('Lunes: 9:00–18:00');
    expect(el.textContent).toContain('Muy buen servicio');
    expect(el.textContent).toContain('Juan');
    unmount(el, root);
  });

  it('cierra al pulsar el botón Cerrar', () => {
    const onClose = vi.fn();
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={onClose} />);
    act(() => { (el.querySelector('.preview-toolbar button') as HTMLElement)?.click(); });
    expect(onClose).toHaveBeenCalled();
    unmount(el, root);
  });

  it('cierra al pulsar el backdrop', () => {
    const onClose = vi.fn();
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={onClose} />);
    act(() => { (el.querySelector('.preview-backdrop') as HTMLElement)?.click(); });
    expect(onClose).toHaveBeenCalled();
    unmount(el, root);
  });

  it('en servidor muestra la foto (data URL) y el OCR solo bajo demanda', async () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    expect(el.querySelector('.place-card-photo img')?.getAttribute('src')).toContain('data:image/jpeg;base64,');
    expect(el.textContent).toContain('Texto en fotos (OCR)');
    
    expect(vi.mocked(googleVisionOcr)).not.toHaveBeenCalled();
    act(() => { (Array.from(el.querySelectorAll('.pc-ocr button')).find((b) => b.textContent?.includes('Leer texto')) as HTMLButtonElement).click(); });
    await flush();
    expect(el.textContent).toContain('Horario: 9-18');
    expect(vi.mocked(googleVisionOcr)).toHaveBeenCalledWith('Zm90bw==');
    unmount(el, root);
  });

  it('sin texto detectado lo dice sin inventar', async () => {
    vi.mocked(googleVisionOcr).mockResolvedValue([]);
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    act(() => { (el.querySelector('.pc-ocr button') as HTMLButtonElement).click(); });
    await flush();
    expect(el.textContent).toContain('No se detectó texto.');
    unmount(el, root);
  });

  it('si el OCR falla lo dice (no finge "sin texto")', async () => {
    vi.mocked(googleVisionOcr).mockRejectedValue(new Error('sin-clave'));
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    act(() => { (el.querySelector('.pc-ocr button') as HTMLButtonElement).click(); });
    await flush();
    expect(el.textContent).toContain('OCR no disponible.');
    unmount(el, root);
  });

  it('galería: miniaturas perezosas, una petición por foto y sin Promise.all', async () => {
    vi.mocked(googlePlaceDetails).mockResolvedValue({ ...DETAILS, photos: [{ name: 'places/abc/photos/1' }, { name: 'places/abc/photos/2' }, { name: 'places/abc/photos/3' }] });
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    expect(el.querySelectorAll('.pc-strip .place-card-thumb').length).toBe(3);
    expect(el.querySelector('.pc-photo-count')?.textContent).toBe('1 / 3');
    act(() => { (el.querySelector('.pc-nav--next') as HTMLButtonElement).click(); });
    expect(el.querySelector('.pc-photo-count')?.textContent).toBe('2 / 3');
    unmount(el, root);
  });

  it('foto que el proxy no sirve: aviso en vez de shimmer infinito', async () => {
    vi.mocked(googlePlacePhotoB64).mockResolvedValue({ b64: '', mime: '' });
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    expect(el.querySelector('.pc-hero .ph-fail')?.textContent).toContain('Foto no disponible');
    unmount(el, root);
  });

  it('en local usa la foto directa y no pinta OCR', async () => {
    mockState.sb = false;
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    await flush();
    expect(el.querySelector('.place-card-photo img')?.getAttribute('src')).toBe('https://example.com/photo.jpg');
    expect(el.querySelector('.place-card-ocr')).toBeNull();
    unmount(el, root);
  });
});

describe('PlaceCard sin placeId (OSM/otros)', () => {
  it('muestra el dosier básico + ofrece resolver Places, sin OCR', async () => {
    const biz = makeBiz({ id: 'b2', name: 'Negocio sin placeId', placeId: undefined, photos: [], phone: '+34 93 123 4567' });
    const { el, root } = mount(<PlaceCard biz={biz} onClose={() => {}} />);
    await flush();
    expect(el.textContent).toContain('Negocio sin placeId');
    
    expect(el.textContent).toContain('Buscar ficha en Google Places');
    
    const ocr = Array.from(el.querySelectorAll('.place-card-ocr')).find((d) => (d.textContent || '').includes('Texto en fotos (OCR)'));
    expect(ocr ?? null).toBeNull();
    unmount(el, root);
  });
});

describe('PlaceCard FICHA 0.6.02', () => {
  it('lead de Places guardado sin placeId: lo deriva del nombre de la foto y carga la ficha', async () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz({ placeId: undefined, photos: [{ name: 'places/ChIJx/photos/p1' }] })} onClose={() => {}} />);
    await flush();
    expect(vi.mocked(googlePlaceDetails)).toHaveBeenCalledWith('ChIJx');
    expect(el.textContent).not.toContain('Buscar ficha en Google Places');
    unmount(el, root);
  });
  it('Escape cierra la ficha', () => {
    const onClose = vi.fn();
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={onClose} />);
    act(() => { el.querySelector('#placeCardModal')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(onClose).toHaveBeenCalled();
    unmount(el, root);
  });
  it('redes con IA: guarda solo lo validado y lo atribuye', async () => {
    __resetBizForTests([makeBiz()]);
    vi.mocked(findSocialsAi).mockResolvedValue({ links: { instagram: 'https://instagram.com/testbiz' }, model: 'sonar', provider: 'Perplexity', sources: ['https://instagram.com/testbiz'] });
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    act(() => { (el.querySelector('.pc-act--ai') as HTMLButtonElement).click(); });
    await flush();
    expect(getBiz()[0].socialLinks).toEqual({ instagram: 'https://instagram.com/testbiz' });
    expect(getBiz()[0].socialAi).toMatchObject({ model: 'sonar', provider: 'Perplexity' });
    
    expect(el.textContent).toContain('1 perfil encontrado por Perplexity · modelo sonar');
    unmount(el, root);
  });
  it('sin motor de IA lo dice (no inventa)', async () => {
    vi.mocked(findSocialsAi).mockRejectedValue(new Error('sin-motor'));
    const { el, root } = mount(<PlaceCard biz={makeBiz()} onClose={() => {}} />);
    act(() => { (el.querySelector('.pc-act--ai') as HTMLButtonElement).click(); });
    await flush();
    expect(el.textContent).toContain('Conecta Perplexity, OpenRouter o Google');
    unmount(el, root);
  });
});

describe('placecard', () => {
  it('pill de consenso IA en la cabecera con su fuente; sin medición → sin pill', () => {
    const a = mount(<PlaceCard biz={makeBiz({ score: 74, scoreSource: 'multi-agent' })} onClose={() => {}} />);
    const pill = a.el.querySelector('.pc-ia .pill-ia') as HTMLElement | null;
    expect(pill?.textContent).toBe('74/100');
    expect(pill?.getAttribute('title') || '').toContain('multi-agent');
    unmount(a.el, a.root);
    const b = mount(<PlaceCard biz={makeBiz({ score: 0 })} onClose={() => {}} />);
    expect(b.el.querySelector('.pc-ia')).toBeNull();
    unmount(b.el, b.root);
  });
  it('nota de redes con el modelo REAL de la respuesta; sin modelo atribuible → N/D (la nota no desaparece)', () => {
    const a = mount(<PlaceCard biz={makeBiz({ socialAi: { provider: 'Perplexity', model: 'sonar-pro', at: 1761000000000 } })} onClose={() => {}} />);
    const note = a.el.querySelector('.pc-src-note') as Element | null;
    expect(note?.textContent || '').toContain('modelo sonar-pro');
    expect(note?.textContent || '').toContain('verifica antes de usar');
    unmount(a.el, a.root);
    const b = mount(<PlaceCard biz={makeBiz({ socialAi: { provider: 'Perplexity' } })} onClose={() => {}} />);
    const note2 = b.el.querySelector('.pc-src-note') as Element | null;
    expect(note2?.textContent || '').toContain('modelo N/D');
    unmount(b.el, b.root);
  });
  it('filas de contacto accionables: tel:, mailto y web enlazan con la acción real', () => {
    const { el, root } = mount(<PlaceCard biz={makeBiz({ email: 'hola@testbiz.com' })} onClose={() => {}} />);
    expect(el.querySelector('.pc-rows li a[href^="tel:"]')).not.toBeNull();
    expect(el.querySelector('.pc-rows li a[href^="mailto:"]')).not.toBeNull();
    expect(el.querySelector('.pc-rows li a[href="https://example.com"]')).not.toBeNull();
    unmount(el, root);
  });
});
