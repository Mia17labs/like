// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import { BRAND_ICO } from '../brands';
import {
DsChip,
AppsPreview,
AppsActions,
AppsGrid,
BizOptions,
IdentityDna,
UpsellList,
Lectura,
UserChip,
UsersAdmin,
UsersStats,
ClientesBody,
ClientesCountries,
GuiaModules,
GuiaFallos,
scanxExplainHtml,
ScanxExplain,
IcoSlot,
LogRow,
WgLine,
ToastBody,
JobsPanel,
} from '../misc';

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

describe('ds chip 1:1', () => {
it('estructura + data-dyn', () => {
    const { el, root } = mount(
      <DsChip d={{ accent: '#fff', icon: 'star', title: 'T', cat: 'C', skillName: 'S', tools: 'a · b' }} />,
    );
expect(el.querySelector('[data-dyn="--pack-accent:#fff"]')).not.toBeNull();
expect(el.querySelector('b')?.textContent).toBe('T');
expect(el.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 24 24');
unmount(el, root);
  });
});

describe('apps 1:1', () => {
it('preview/actions/grid', () => {
    const e = mount(<AppsPreview snap={null} />);
expect(e.el.textContent).toContain('Aún no hay entregable');
unmount(e.el, e.root);
    const p = mount(<AppsPreview snap={{ title: 'T', source: 's', packId: 'p', plain: 'x'.repeat(700) }} />);
expect(p.el.querySelector('pre')?.textContent?.endsWith('…')).toBe(true);
unmount(p.el, p.root);
    const f = mount(<AppsActions hasSnap={false} />);
expect(f.el.textContent).toBe('');
unmount(f.el, f.root);
    const t = mount(<AppsActions hasSnap={true} />);
expect(t.el.querySelector('[data-act="tallerExportPDF"]')).not.toBeNull();
unmount(t.el, t.root);
    const { el, root } = mount(
      <AppsGrid apps={[{ id: 'a', name: 'N', desc: 'D', use: 'U', open: 'https://x.es', color: '#fff', icon: '<i/>', logoSrc: '', exportable: true }]} />,
    );
expect(el.textContent).toContain('Abrir + llevar texto');
unmount(el, root);
  });
});

describe('options/identity/upsell/lectura 1:1', () => {
it('biz options', () => {
    const e = mount(<BizOptions list={[]} />);
    const opts = Array.from(e.el.querySelectorAll('option'));
expect(opts.length).toBe(1);
expect(opts[0].value).toBe('');
expect(opts[0].textContent).toBe('No businesses');
unmount(e.el, e.root);
    const f = mount(<BizOptions list={[{ id: 'a', name: 'N', reviews: 3 }]} />);
expect(f.el.textContent).toContain('N · 3 reseñas');
unmount(f.el, f.root);
  });
it('dna', () => {
    const { el, root } = mount(
      <IdentityDna dna={{ company: 'C', model: 'M', skill: 'S', colors: ['#ff0000zz;', 'no'], font: 'F', tone: 'T', tagline: 'G' }} />,
    );
expect(el.textContent).toContain('Generado con');
expect(el.querySelector('[data-dyn="background:#ff0000"]')).not.toBeNull();
unmount(el, root);
  });
it('upsell', () => {
    const e = mount(<UpsellList rows={null} emptyInner="E" />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('E');
unmount(e.el, e.root);
    const { el, root } = mount(<UpsellList rows={[{ name: 'N', desc: 'D', price: '1 €/mes', svcId: 's', inPack: true }]} emptyInner="" />);
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((b) => b.textContent === 'Quitar')).toBe(true);
unmount(el, root);
    const x = mount(<UpsellList rows={[{ name: '<img src=x onerror=y>', desc: 'D<script>', price: '1', svcId: 's', inPack: false }]} emptyInner="" />);

expect(x.el.querySelector('img')).toBeNull();
expect(x.el.querySelector('script')).toBeNull();
expect(x.el.textContent).toContain('<img src=x onerror=y>');
expect(x.el.textContent).toContain('D<script>');
unmount(x.el, x.root);
  });
it('lectura', () => {
    const { el, root } = mount(<Lectura d={{ n: 1, won: 2, mrr: '3 €', packN: 4 }} />);
    const bolds = Array.from(el.querySelectorAll('b')).map((b) => b.textContent);
expect(bolds).toContain('1');
expect(bolds).toContain('3 €');
unmount(el, root);
  });
});

describe('userchip/users 1:1', () => {
it('chip iniciales', () => {
    const { el, root } = mount(<UserChip u={{ name: 'Ana Belén' }} />);
expect(el.textContent).toContain('AB');

expect(el.querySelectorAll('[data-act="doLogout"]').length).toBe(0);
expect(el.querySelector('.sf-logout')).not.toBeNull();
unmount(el, root);
  });
it('users gate/rows/stats', () => {
    const g = mount(<UsersAdmin d={{ gate: true, rows: [], stats: { n: 0, com: 0, sell: 0, act: 0 } }} />);
expect(g.el.textContent).toContain('Solo el administrador');
unmount(g.el, g.root);
    const { el, root } = mount(
      <UsersAdmin
d={{
gate: false,
rows: [{ id: 'u', name: 'N', email: 'e', phone: '', zone: '', notes: '', role: 'admin', roleOpts: [{ v: 'admin', label: 'Admin' }], wm: 'sell', active: true, me: true, leads: 0, deletable: false }],
stats: { n: 1, com: 0, sell: 1, act: 1 },
        }}
      />,
    );
expect(el.textContent).toContain('· tú');
expect(el.textContent).toContain('Solo vender');
expect(el.textContent).not.toContain('Eliminar');
unmount(el, root);
    const v = mount(<UsersAdmin d={{ gate: false, rows: [], stats: { n: 0, com: 0, sell: 0, act: 0 } }} />);
expect(v.el.textContent).toContain('Sin usuarios.');
unmount(v.el, v.root);
    const s = mount(<UsersStats s={{ n: 1, com: 2, sell: 3, act: 4 }} />);
expect(s.el.textContent).toContain('2 comerciales');
unmount(s.el, s.root);
  });
});

describe('clientes/guia/explain 1:1', () => {
it('rows + countries', () => {
    const { el, root } = mount(
      <ClientesBody rows={[{ id: 'a&b', name: 'N', sector: 'S', city: 'C', country: 'ES', phone: '', email: '', website: '', reviews: null, source: 'x', owner: 'Marco', ud: 'hoy' }]} />,
    );
expect(el.querySelector('[data-id]')?.getAttribute('data-id')).toBe('a&b');
    const tds = Array.from(el.querySelectorAll('td')).map((t) => t.textContent);
expect(tds).toContain('—');

expect(el.querySelectorAll('[data-act="crmOpenDetail"]').length).toBe(0);
expect(el.querySelector('[data-arg]')?.getAttribute('data-arg')).toBe('a&b');
unmount(el, root);
    
    const m = mount(
      <ClientesBody rows={[{ id: 'mv1', name: 'NMóvil', sector: '', city: 'C', country: 'ES', phone: '612345678', email: '', website: '', reviews: null, source: 'x', owner: '', ud: 'hoy' }]} />,
    );
    expect(m.el.textContent).toContain('Móvil');
    expect(m.el.querySelector('.pk-chip--movil')).toBeTruthy();
    expect(m.el.querySelectorAll('td[data-l="Contacto"]').length).toBe(1);
    unmount(m.el, m.root);
    const c = mount(<ClientesCountries countries={['IT', 'ES']} cur="ES" />);

expect(c.el.querySelector('option[value="ES"]')?.textContent).toContain('ES');
expect(c.el.querySelector('option[value="ALL"]')?.textContent).toBe('All countries');
unmount(c.el, c.root);
  });
it('guia', () => {
    const { el, root } = mount(
      <GuiaModules modules={[['G', 'm1', 'T', 'D', 'E', ['a', 'b', 'c'], 'C', 'P']]} />,
    );
expect(el.querySelector('#gm-m1')).not.toBeNull();
expect(el.querySelector('.gm-group')?.textContent).toBe('G');
unmount(el, root);
    const f = mount(<GuiaFallos fallos={[['T', 'C', 'S']]} />);
expect(f.el.querySelector('#gf-0')).not.toBeNull();
unmount(f.el, f.root);
  });
it('explain', () => {

expect(scanxExplainHtml('gbp')).toBe('<b>Ficha Google → dinero en Maps</b><p>Detecta si la ficha impide que te elijan (fotos, tel, reseñas, web). Cada fallo tiene pack y frase de venta.</p>');
expect(scanxExplainHtml('zzz')).toBe(scanxExplainHtml('gbp'));
  });
});

describe('lote3 1:1 (scanx/iconos/logs/toast/jobs)', () => {
it('scanx explain component', () => {
    const { el, root } = mount(<ScanxExplain tab="zzz" />);
expect(el.querySelector('b')?.textContent).toBe('Ficha Google → dinero en Maps');
unmount(el, root);
  });
it('ico slot + log row + wg line', () => {
    const s = mount(<IcoSlot name="puter" />);
expect(normHtml(s.el.innerHTML)).toBe(normHtml('<span>' + BRAND_ICO['puter'] + '</span>'));
unmount(s.el, s.root);
    const z = mount(<IcoSlot name="zz-sin-clave" />);
expect(z.el.querySelector('span')?.textContent).toBe('');
unmount(z.el, z.root);
    const l = mount(<LogRow time="10:00" msg="a&b" />);
    const spans = Array.from(l.el.querySelectorAll('span'));
expect(spans[0].className).toBe('mono dim');
expect(spans[0].textContent).toBe('10:00');
expect(spans[1].textContent).toBe('a&b');
unmount(l.el, l.root);
    const w = mount(<WgLine ts="10:00:01" msg="m&" />);
expect(w.el.querySelector('.wg-ts')?.textContent).toBe('[10:00:01]');
expect(w.el.textContent).toContain('m&');
unmount(w.el, w.root);
  });
it('toast body', () => {
    const { el, root } = mount(
      <ToastBody d={{ iconCls: 'mia-notice-icon', icon: { kind: 'svg', name: 'warn' }, kickerGone: false, kind: 'Aviso', msg: 'm&' }} />,
    );
    const rail = el.querySelector('.mia-notice-rail');
expect(rail).toBeNull();
expect(el.querySelector('.mia-notice-kind')?.textContent).toBe('Aviso: ');
expect(el.querySelector('.mia-notice-icon svg')?.getAttribute('aria-hidden')).toBe('true');
expect(el.querySelector('.mia-notice-title')?.textContent).toBe('m&');

expect(el.querySelectorAll('[data-act="removeSelf"]').length).toBe(0);
expect(el.querySelector('.mia-notice-close')).not.toBeNull();
unmount(el, root);
    const k = mount(
      <ToastBody d={{ iconCls: 'mia-notice-icon mia-notice-icon--brand', icon: { kind: 'svg', name: 'ok' }, kickerGone: true, kind: 'OK', msg: 'x' }} />,
    );
expect(k.el.querySelector('.mia-notice-kind')).toBeNull();
unmount(k.el, k.root);
  });
it('toast de éxito sin gradientes + marca', () => {
    const a = mount(
      <ToastBody d={{ iconCls: 'mia-notice-icon', icon: { kind: 'svg', name: 'ok' }, kickerGone: true, kind: 'OK', msg: 'm' }} />,
    );
    const b = mount(
      <ToastBody d={{ iconCls: 'mia-notice-icon', icon: { kind: 'svg', name: 'ok' }, kickerGone: true, kind: 'OK', msg: 'm' }} />,
    );
expect(a.el.querySelector('linearGradient')).toBeNull();
expect(a.el.querySelector('path')?.getAttribute('d')).toBe(b.el.querySelector('path')?.getAttribute('d'));
unmount(a.el, a.root);
unmount(b.el, b.root);
    const c = mount(
      <ToastBody d={{ iconCls: 'mia-notice-icon', icon: { kind: 'brand', src: 'L', brandKey: 'openai', size: 40 }, kickerGone: true, kind: 'OK', msg: 'm' }} />,
    );
    const img = c.el.querySelector('img.mia-notice-brand');
expect(img?.getAttribute('src')).toBe('L');
expect(img?.getAttribute('width')).toBe('40');
expect(img?.getAttribute('height')).toBe('40');
expect(img?.getAttribute('alt')).toBe('');
expect(img?.getAttribute('data-brand')).toBe('openai');
expect(img?.getAttribute('data-img-fallback')).toBe('true');
unmount(c.el, c.root);
  });
it('jobs panel', () => {
    const e = mount(<JobsPanel rows={null} />);
expect(e.el.textContent).toContain('Ninguna tarea en curso');
unmount(e.el, e.root);
    const { el, root } = mount(
      <JobsPanel rows={[{ st: 'run', title: 'T&', detail: 'd', pct: 50, pctText: '50%', view: 'panel' }, { st: 'err', title: 'E', detail: '', pct: 0, pctText: 'Error', view: '' }]} />,
    );
expect(el.querySelector('.mia-jobs-row.run')).not.toBeNull();
expect(el.querySelector('.mia-jobs-row-title')?.textContent).toBe('T&');
expect(el.querySelector('[data-arg="panel"]')).not.toBeNull();
expect(el.querySelector('[aria-valuenow="50"]')).not.toBeNull();
expect(el.querySelector('[data-dyn="width:50%"]')).not.toBeNull();
    const spans = Array.from(el.querySelectorAll('span'));
expect(spans.some((s) => s.textContent === 'Error')).toBe(true);
unmount(el, root);
  });
});

describe('GuiaView · capítulos', () => {
it('capítulos con is-collapsed/aria desde estado (sin data-act propio)', async () => {
    const { GuiaView } = await import('../guiaview');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetViewForTests('guia');
    const { el, root } = mount(<GuiaView />);
expect(el.querySelectorAll('[data-act="guiaToggle"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="guiaJump"]').length).toBe(0);
expect(el.querySelector('[data-arg="g3"]')).not.toBeNull();
expect(el.querySelector('#g1')).not.toBeNull();
expect(el.querySelector('.guia-sec.is-collapsed')).not.toBeNull();
unmount(el, root);
  });
  it('textos del croquis centrados en sus cajas', async () => {
    const { GuiaView } = await import('../guiaview');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetViewForTests('guia');
    const { el, root } = mount(<GuiaView />);
    const svg = el.querySelector('svg[aria-label="Mapa de módulos MiaLike"]');
expect(svg).not.toBeNull();
    const texts = Array.from(svg?.querySelectorAll('text') || []);
    
    const items = texts.filter((t) => !/HUB|Todo empieza/.test(t.textContent || ''));
expect(items.length).toBe(16);
    for (const t of items) {
expect(t.getAttribute('text-anchor'), t.textContent).toBe('middle');
    }
unmount(el, root);
  });
});
