import { describe, expect, it } from 'vitest';
import { HELP_CONTENT } from '../helpcontent';
import { helpDotHtml } from '../helpcontent';
import { esc } from '../../../lib/dom';
import { helpDotAttrs } from '../help';

function serialize(a: NonNullable<ReturnType<typeof helpDotAttrs>>): string {
  const k = esc(a.arg);
  return (
'<button type="button" class="help-dot' +
    (a.cls.endsWith('--sm') ? ' help-dot--sm' : '') +
'" ' +
'data-act="' +
a.act +
'" data-arg="' +
k +
'" data-help-key="' +
k +
'" data-help-place="' +
a.place +
'" ' +
'aria-label="Ayuda: ' +
esc(a.label.slice('Ayuda: '.length)) +
'" aria-expanded="false">?</button>'
  );
}

describe('helpdots', () => {
it('attrs 1:1 con helpDotHtml en las 90 keys (+sm)', () => {
    for (const key of Object.keys(HELP_CONTENT)) {
expect(serialize(helpDotAttrs(key, true) as NonNullable<ReturnType<typeof helpDotAttrs>>)).toBe(
helpDotHtml(key, { small: true }),
      );
expect(serialize(helpDotAttrs(key) as NonNullable<ReturnType<typeof helpDotAttrs>>)).toBe(helpDotHtml(key));
    }
  });
it('misma guarda de vacío/ausente', () => {
expect(helpDotAttrs('')).toBeNull();
expect(helpDotAttrs('no-existe')).toBeNull();
expect(helpDotHtml('')).toBe('');
expect(helpDotHtml('no-existe')).toBe('');
  });
});
