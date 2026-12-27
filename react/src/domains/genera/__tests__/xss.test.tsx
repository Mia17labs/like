import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ClaudeBubble } from '../genera';
import type { BizItem } from '../../../store/slices/biz';
import { seedS } from '../../../store/testSeed';

const g = globalThis as any;
g.window = g.window || {};

const { termEsc } = await import('../termmd');
const { ThreadMsg } = await import('../termview');
const { buildProtosState, buildProtosHtml } = await import('../websview');
await import('../../../lib/dom');

describe('termEsc (puerta de todo texto IA/usuario al DOM)', () => {
it('escapa &<>"\'', () => {
expect(termEsc('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
expect(termEsc("a'b&c")).toBe('a&#39;b&amp;c');
expect(termEsc(null)).toBe('');
expect(termEsc(undefined)).toBe('');
  });
});

describe('taller lang whitelist (atributo lang en HTML descargable)', () => {
it('solo BCP-47 corto; resto cae a es', async () => {
    const { safeHtmlLang } = await import('../tallerhtml');
expect(safeHtmlLang('es')).toBe('es');
expect(safeHtmlLang('pt-BR')).toBe('pt-BR');
expect(safeHtmlLang('" onmouseover="alert(1)')).toBe('es');
expect(safeHtmlLang('')).toBe('es');
expect(safeHtmlLang(undefined)).toBe('es');
  });
it('carta con lang hostil no rompe el atributo', async () => {
    const { tallerBuildCartaHTML } = await import('../tallerhtml');
    const html = tallerBuildCartaHTML({ name: 'B', lang: '" onmouseover="alert(1)' } as unknown as BizItem, '', '');
expect(html).toContain('<html lang="es">');
expect(html).not.toContain('onmouseover');
  });
});
describe('ThreadMsg: hostile inerte en user/sys/err', () => {
it('escapa handlers y tags en los tres roles puros', async () => {
    const hostile = '<img src=x onerror=alert(1)>';
    for (const role of ['user', 'sys', 'err']) {
      const out = renderToStaticMarkup(<ThreadMsg m={{ role, content: hostile }} mode="agency" />);
expect(out).not.toContain('<img');

expect(out).toContain('onerror=alert(1)&gt;');
expect(out).toContain('&lt;img');
    }
  });
});

describe('safeSrc/attrUrl (gate de esquemas para src/href)', () => {
it('admite http(s)/data:image/blob/relativas y bloquea el resto', async () => {
    const { safeSrc, attrUrl } = await import('../../../lib/dom');
expect(safeSrc('https://a.b/c?x=1&y=2')).toBe('https://a.b/c?x=1&y=2');
expect(safeSrc('data:image/png;base64,AA')).toBe('data:image/png;base64,AA');
expect(safeSrc('blob:https://x/y')).toBe('blob:https://x/y');
expect(safeSrc('assets/branding/logo.png')).toBe('assets/branding/logo.png');
expect(safeSrc('javascript:alert(1)')).toBe('');
expect(safeSrc('data:text/html,<b>x</b>')).toBe('');
expect(safeSrc('')).toBe('');
expect(attrUrl('a&amp;b')).toBe('a&b');
  });
});

describe('ClaudeBubble rinde texto crudo por líneas, sin HTML', () => {
it('salida IA hostil queda inerte con un solo escape', () => {
    const hostile = '<img src=x onerror=alert(1)>\n<script>alert(2)</script>';
    const html = renderToStaticMarkup(<ClaudeBubble rich={true} text={hostile} />);
expect(html).not.toContain('<script>');
expect(html).not.toContain('<img');
expect(html).not.toContain('&amp;lt;');
expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
expect(html).toContain('<br/>');
  });
});

describe('buildProtosState: mismo contrato que buildProtosHtml, sin HTML', () => {
it('nombre/modelo hostil viajan como datos; iframe aislado al rendir', async () => {
seedS({ webGenMode: 'standard' });
    const b = {
id: 'b"x',
webProtos: [{ name: '<script>alert(1)</script>', html: '<b>ai</b>', model: 'm"' }],
    };
    const st = buildProtosState(b) as any;
expect(st.kind).toBe('cards');
expect(st.cards[0].name).toBe('<script>alert(1)</script>');
    const { ProtosView } = await import('../genera');
    const html = renderToStaticMarkup(<ProtosView state={st} />);
expect(html).not.toContain('<script>alert');
expect(html).toContain('&lt;script&gt;');
expect(html).toContain('sandbox="allow-scripts"');
expect(html).not.toContain('allow-same-origin');
expect(html).toContain('data-arg="b&quot;x"');
seedS({});
  });
});

describe('buildProtosHtml: nombres escapados, iframe aislado', () => {
it('nombre/modelo hostil no rompe el markup; sandbox sin same-origin', () => {
seedS({ webGenMode: 'standard' });
    const b = {
id: 'b"x',
webProtos: [{ name: '<script>alert(1)</script>', html: '<b>ai</b>', model: 'm"' }],
    };
    const html = buildProtosHtml(b, false) as string;
expect(html).not.toContain('<script>alert');
expect(html).toContain('&lt;script&gt;');
expect(html).toContain('sandbox="allow-scripts"');
expect(html).not.toContain('allow-same-origin');
expect(html).toContain('data-arg="b&quot;x"');
seedS({});
  });
});
