import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from '../sanitize';
import { botsRuleHtml } from '../../domains/genera/genera';
import { helpDotHtml } from '../../domains/sistema/helpcontent';

describe('sanitizeHtml', () => {
it('benigno de builders reales: byte-idéntico', () => {
    const a = botsRuleHtml({ id: 1, trigger: 'hola', action: 'reply', value: 'adiós' } as any);
expect(sanitizeHtml(a)).toBe(a);
    const b = helpDotHtml('connect', { small: true });
expect(sanitizeHtml(b)).toBe(b);
    const c = '<div class="x"><b>Hola</b> <a href="https://x.es/a?b=1">web</a></div>';
expect(sanitizeHtml(c)).toBe(c);
  });

it('hostil: fuera handlers, javascript: y tags activos', () => {
    const evil = botsRuleHtml({ id: 1, trigger: `'"><img src=x onerror="a(1)>`, action: 'reply', value: 'v' } as any);
    const out = sanitizeHtml(evil);
expect(out).not.toContain('onerror');
expect(out).not.toContain('<img');
expect(out).toContain('input');

expect(sanitizeHtml('<a href="javascript:alert(1)">x</a>')).toBe('<a href="#blocked:alert(1)">x</a>');
expect(sanitizeHtml('<a href="https://x.es/a">x</a>')).toBe('<a href="https://x.es/a">x</a>');
    const tags = sanitizeHtml('<div>ok</div><script>alert(1)</script><iframe src="x"></iframe>');
expect(tags).toBe('<div>ok</div>alert(1)');

expect(sanitizeHtml('<scr<script>ipt>alert(1)</script>')).toBe('alert(1)');
expect(sanitizeHtml('<ifr<iframe>ame src="x">')).toBe('');
expect(sanitizeHtml('<scr<scr<script>ipt>ipt>alert(1)</scr</script>ipt>')).toBe('alert(1)');

expect(sanitizeHtml('<frame srcdoc="javascript:alert(1)">')).toBe('<frame srcdoc="#blocked:alert(1)">');
expect(sanitizeHtml('<frame srcdoc="<p>hola</p>">')).toBe('<frame srcdoc="<p>hola</p>">');
expect(sanitizeHtml(null)).toBe('');
expect(sanitizeHtml(undefined)).toBe('');
  });
});
