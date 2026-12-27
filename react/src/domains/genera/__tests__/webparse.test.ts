import { describe, expect, it } from 'vitest';
import { extractHtmlFromResponse } from '../webparse';

const BIG = 'x'.repeat(1300);

describe('extractHtmlFromResponse puro', () => {
it('null/vacío → null', () => {
expect(extractHtmlFromResponse(null)).toBeNull();
expect(extractHtmlFromResponse('   ')).toBeNull();
expect(extractHtmlFromResponse('hola')).toBeNull();
  });
it('array multimodal se une', () => {
expect(extractHtmlFromResponse([{ text: '<div>' + BIG + '</div>' }])).toContain('<div>');
  });
it('fences markdown se pelan', () => {
    const doc = '<!DOCTYPE html><html><body>' + BIG + '</body></html>';
expect(extractHtmlFromResponse('```html\n' + doc + '\n```')).toBe(doc);
  });
it('negativa corta → null', () => {
expect(extractHtmlFromResponse('I am unable to do that, sorry')).toBeNull();
  });
it('DOCTYPE se recorta en </html>', () => {
    const doc = '<!DOCTYPE html><html><body>' + BIG + '</body></html>';
expect(extractHtmlFromResponse('previo ' + doc + ' resto')).toBe(doc);
  });
it('fragmento con div se envuelve', () => {
    const out: any = extractHtmlFromResponse('<div>' + BIG + '</div>');
expect(out).toContain('<title>Web</title>');
expect(out).toContain(BIG);
  });
});
