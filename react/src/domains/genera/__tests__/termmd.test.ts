import { describe, expect, it } from 'vitest';
import { termEsc, extractArtifact, formatTermRich, inlineTermMd, termMsgTitle } from '../termmd';

describe('termmd puro', () => {
it('termEsc escapa las 5', () => {
expect(termEsc(`a&b<c>d"e'f`)).toBe('a&amp;b&lt;c&gt;d&quot;e&#39;f');
  });
it('extractArtifact: fence/html/null', () => {
    const a: any = extractArtifact('```html\n<html><body>x</body></html>\n```');
expect(a && a.isHtml).toBe(true);
expect(extractArtifact('<!DOCTYPE html><html><body>y</body></html>')).toMatchObject({ lang: 'html' });
expect(extractArtifact('hola mundo')).toBeNull();
  });
it('formatTermRich: cabeceras/lista/código/precio', () => {
    const html = formatTermRich('## T\n- **b** y `c` por 249€');
expect(html).toContain('<div class="tr-h2">T</div>');
expect(html).toContain('<strong class="tr-strong">b</strong>');
expect(html).toContain('<code class="tr-code">c</code>');
expect(html).toContain('<span class="tr-price">249€</span>');
  });
it('inlineTermMd: cursiva y escape previo', () => {
expect(inlineTermMd('*i*')).toContain('<em class="tr-em">i</em>');
expect(inlineTermMd('a<b')).toContain('a&lt;b');
  });
it('termMsgTitle: recorta a 48 o Chat', () => {
expect(termMsgTitle(null)).toBe('Chat');
expect(termMsgTitle('  hola  mundo ')).toBe('hola mundo');
expect(termMsgTitle('x'.repeat(100)).length).toBe(48);
expect(termMsgTitle([{ text: 'ab' }])).toBe('ab');
  });
});
