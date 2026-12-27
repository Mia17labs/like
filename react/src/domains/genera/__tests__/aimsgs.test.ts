import { describe, expect, it } from 'vitest';
import { messageHasImages, toMultimodalMessages, extractChatContent, apiErrorMessage, puterExtractText } from '../aimsgs';

describe('aimsgs puro', () => {
it('messageHasImages: solo con files img+data', () => {
expect(messageHasImages([])).toBe(false);
expect(messageHasImages([{ files: [{ isImg: true, data: 'x' }] }])).toBe(true);
expect(messageHasImages([{ files: [{ isImg: false, data: 'x' }] }])).toBe(false);
  });
it('toMultimodalMessages: texto plano vs partes', () => {
    const [a] = toMultimodalMessages([{ role: 'user', content: 'hola', files: [] }]);
expect(a).toEqual({ role: 'user', content: 'hola' });
    const [b] = toMultimodalMessages([{ role: 'assistant', content: 't', files: [{ isImg: true, data: 'data:image/png;base64,zz' }] }]);
expect(b.role).toBe('assistant');
expect(Array.isArray(b.content)).toBe(true);
  });
it('extractChatContent: string/OpenAI/delta/texto', () => {
expect(extractChatContent('s')).toBe('s');
expect(extractChatContent({ choices: [{ message: { content: 'c' } }] })).toBe('c');
expect(extractChatContent({ choices: [{ delta: { content: 'd' } }] })).toBe('d');
expect(extractChatContent({ text: 't' })).toBe('t');
expect(extractChatContent(null)).toBe('');
  });
it('apiErrorMessage: error/msg/code/fallback', () => {
expect(apiErrorMessage(500, { error: { message: 'm' } }, 'f')).toBe('m');
expect(apiErrorMessage(500, null, 'f')).toBe('f');
expect(apiErrorMessage(404, null, null)).toBe('HTTP 404');
  });
it('puterExtractText: string/objeto/array', () => {
expect(puterExtractText(null)).toBe('');
expect(puterExtractText('s')).toBe('s');
expect(puterExtractText({ message: { content: 'c' } })).toBe('c');
expect(puterExtractText([{ text: 'a' }, { content: 'b' }])).toBe('ab');
  });
});
