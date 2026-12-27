import { describe, expect, it } from 'vitest';
import { HELP_CONTENT, getHelp, getHelpAll, helpDotHtml } from '../helpcontent';

describe('helpcontent puro', () => {
it('diccionario + API', () => {
expect(Object.keys(HELP_CONTENT).length).toBeGreaterThanOrEqual(90);
expect(getHelp('hub.agency')?.title).toBe('MiaLike Agency');
expect(getHelp('no-existe')).toBeNull();
expect(getHelpAll()).toBe(HELP_CONTENT);
  });
it('helpDotHtml: botón o vacío', () => {
expect(helpDotHtml('hub.agency')).toContain('data-help-key="hub.agency"');
expect(helpDotHtml('')).toBe('');
expect(helpDotHtml('no-existe')).toBe('');
  });
});
