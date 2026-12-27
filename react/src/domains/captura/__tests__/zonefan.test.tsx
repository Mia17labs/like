// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';

import '../../sistema/connectview';
import { pickZoneRow } from '../zonefan';
import { getRadar } from '../../../store/slices/radar';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import { GeoPanel, ZoneBoxView, ZoneRowBtn, ZoneSide } from '../zonefan';
import type { SideData } from '../zone-types';

const BASE: SideData = {
recentN: 2,
hitsN: 0,
savedN: 1,
anySrc: true,
activeCc: '__recent',
countries: [{ cc: 'ES', flagHtml: '🇪🇸', name: 'España', n: 1, on: false }],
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

function leafTexts(el: HTMLDivElement): string[] {
  return Array.from(el.querySelectorAll('*'))
    .filter((n) => n.children.length === 0)
    .map((n) => n.textContent || '');
}

describe('side 1:1', () => {
it('4 fijas + países + on + conteos + data-act (portal en body: delegación)', () => {
    const { el, root } = mount(<ZoneSide d={BASE} />);
expect(normHtml(el.innerHTML)).toContain('<button type="button" class="zfan-side-item on" data-cc="__recent" data-act="pickZoneSide" data-arg-this data-stop>');
    const names = leafTexts(el);
expect(names).toContain('Recent');
expect(names).toContain('2');
expect(names).toContain('Results');
expect(names).toContain('0');
expect(names).toContain('Sources');
expect(names).toContain('ON');
expect(el.querySelector('svg[width="13"]')).not.toBeNull();
expect(normHtml(el.innerHTML)).toContain('<button type="button" class="zfan-side-item" data-cc="ES" data-act="pickZoneSide" data-arg-this data-stop><span class="zfan-side-flag">🇪🇸</span><span class="zfan-side-name">España</span><span class="zfan-side-n">1</span></button>');
unmount(el, root);
  });
it('sin fuente no hay ON; refresh post-búsqueda sin países y Results on', () => {
    const o = mount(<ZoneSide d={{ ...BASE, anySrc: false }} />);
expect(leafTexts(o.el)).not.toContain('ON');
    const names = Array.from(o.el.querySelectorAll('.zfan-side-name')).map((n) => n.textContent);
expect(names).toContain('Sources');
unmount(o.el, o.root);
    const f = mount(
      <ZoneSide d={{ recentN: 2, hitsN: 3, savedN: 1, anySrc: true, activeCc: '__results', countries: [] }} />,
    );
expect(f.el.querySelector('button[data-cc="__recent"]')).not.toBeNull();
expect(leafTexts(f.el)).toContain('2');
expect(f.el.querySelector('button.zfan-side-item.on[data-cc="__results"]')).not.toBeNull();
expect(leafTexts(f.el)).toContain('3');
expect(f.el.querySelector('[data-cc="ES"]')).toBeNull();
unmount(f.el, f.root);
  });
});

describe('rows 1:1', () => {
it('pickZoneRow con data-zval/data-geo + on + escapado', () => {
    const { el, root } = mount(
      <ZoneRowBtn r={{ zval: 'C1', geo: '%7B%22a%22%3A1%7D', flagHtml: '🇪🇸', name: 'C1 & <x>', meta: 'Open-Meteo · ES', on: true, act: 'pickZoneRow' }} />,
    );
expect(normHtml(el.innerHTML)).toBe(
normHtml(
'<button type="button" class="zfan-row on" data-zval="C1" data-geo="%7B%22a%22%3A1%7D" data-act="pickZoneRow" data-arg-this data-stop>' +
'<span class="zfan-row-flag">🇪🇸</span><span class="zfan-row-name">C1 &amp; &lt;x&gt;</span>' +
'<span class="zfan-row-meta">Open-Meteo · ES</span></button>',
      ),
    );
unmount(el, root);
  });
it('pickRadarZone con data-arg (comilla como &quot;) y sin meta', () => {
    const { el, root } = mount(
      <ZoneRowBtn r={{ zval: 'a"b', geo: '', flagHtml: '📌', name: 'X', meta: '', on: false, act: 'pickRadarZone' }} />,
    );

    const btn = el.querySelector('button.zfan-row');
expect(btn?.getAttribute('data-arg')).toBe('a"b');
expect(btn?.getAttribute('data-act')).toBe('pickRadarZone');
expect(btn?.hasAttribute('data-stop')).toBe(true);
expect(el.querySelector('.zfan-row-flag')?.textContent).toBe('📌');
expect(el.querySelector('.zfan-row-name')?.textContent).toBe('X');
unmount(el, root);
  });
});

describe('box 1:1', () => {
it('empty / searching / search-error', () => {
    const e = mount(<ZoneBoxView state={{ kind: 'empty', title: 'No recent zones', sub: 'Search and pick a city — it appears here' }} />);
expect(e.el.querySelector('.zfan-empty p')?.textContent).toBe('No recent zones');
expect(e.el.querySelector('.zfan-empty span')?.textContent).toBe('Search and pick a city — it appears here');
unmount(e.el, e.root);
    const n = mount(<ZoneBoxView state={{ kind: 'empty', title: 'No results for “Ma&d”', sub: 'Try all' }} />);
expect(n.el.querySelector('.zfan-empty p')?.textContent).toBe('No results for “Ma&d”');
unmount(n.el, n.root);
    const s = mount(<ZoneBoxView state={{ kind: 'searching', label: 'Open-Meteo · Places' }} />);
expect(s.el.querySelector('.zfan-empty p')?.textContent).toBe('Searching…');
expect(s.el.querySelector('.zfan-empty span')?.textContent).toBe('Open-Meteo · Places');
unmount(s.el, s.root);
    const r = mount(<ZoneBoxView state={{ kind: 'search-error', message: 'boom <x>' }} />);
expect(r.el.querySelector('.zfan-empty p')?.textContent).toBe('Search error');
expect(r.el.querySelector('.zfan-empty span')?.textContent).toBe('boom <x>');
unmount(r.el, r.root);
  });
});

describe('geo panel 1:1', () => {
  const panel = {
rowsA: [
      { title: 'Open-Meteo', sub: 'Free geocoding · no key', connected: true, act: 'toggleGeoSource', argsJson: '["openmeteo",false]', brand: 'openmeteo' },
      { title: 'Google Places', sub: 'Needs key in Connections', connected: false, act: 'connectPlacesOrOpen', argBool: true, brand: 'google' },
    ],
rowsB: [{ title: 'Foursquare', sub: 'POI discovery', connected: false, act: 'openMapConnections', brand: 'foursquare' }],
  };
it('filas + Connected/Connect + data-args/data-arg + pie (portal en body: delegación)', () => {
    const { el, root } = mount(<GeoPanel d={panel} />);
expect(el.querySelector('.zfan-empty.zfan-empty-scroll p')?.textContent).toBe('Map sources');
expect(el.querySelector('b')?.textContent).toBe('Open-Meteo');
expect(el.textContent).toContain('Free geocoding · no key');

    const connected = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === 'Connected');
expect(connected?.getAttribute('data-act')).toBe('toggleGeoSource');
expect(connected?.getAttribute('data-args')).toBe('["openmeteo",false]');
    const connect = Array.from(el.querySelectorAll('button')).find((b) => b.textContent === 'Connect');
expect(connect?.getAttribute('data-act')).toBe('connectPlacesOrOpen');
expect(connect?.getAttribute('data-arg')).toBe('true');
expect(connect?.getAttribute('data-stop')).toBe('true');
expect(el.querySelector('[data-act="openMapConnections"]')).not.toBeNull();
    const gps = Array.from(el.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Localizar por GPS'));
expect(gps?.getAttribute('data-act')).toBe('autoLocateZone');
expect(el.textContent).toContain('Open Connections');
unmount(el, root);
  });
});

describe('pickZoneRow geo (bug Choose zone no marcaba)', () => {

  const realDocument = (globalThis as Record<string, unknown>).document;
afterEach(() => {
    (globalThis as Record<string, unknown>).document = realDocument;
  });
it('click en fila geo selecciona la ciudad vía act (era no-op por twin muerto)', async () => {
    (globalThis as Record<string, unknown>).document = {
getElementById: () => null,
querySelector: () => null,
querySelectorAll: () => [],
addEventListener: () => undefined,
readyState: 'complete',
body: null,
    };

    const geo = encodeURIComponent(
JSON.stringify({ name: 'Jerez de la Frontera', label: 'Jerez de la Frontera, Andalucía, Spain', lat: 36.685, lon: -6.126, cc: 'ES', country: 'España', source: 'Open-Meteo' }),
    );
    const el = { getAttribute: (k: string) => (k === 'data-geo' ? geo : k === 'data-zval' ? '' : null) } as unknown as Element;
pickZoneRow(el);
    await new Promise((r) => setTimeout(r, 50));
expect(getRadar().lastGeo?.name).toBe('Jerez de la Frontera');
  });
});
