import { afterEach, expect, it, vi } from 'vitest';
import { chatOpenAICompat, pumpSse } from '../ai-transport';
import { httpGuard } from '../ai-base';
import { fetchWithTimeout } from '../../../lib/utils';

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });
const sse = (text: string) => new Response(text, { headers: { 'Content-Type': 'text/event-stream' } });
it.each([
  ['EOF sin DONE', ''],
  ['límite de tokens', 'data: {"choices":[{"finish_reason":"length"}]}\n\n'],
  ['evento malformado', 'data: {truncated\n\n'],
])('SSE devuelve texto parcial: %s', async (_name, suffix) => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(sse('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n' + suffix));
  const tokens: string[] = [];
  await expect(chatOpenAICompat({ url: 'https://example.test', headers: {}, body: () => '{}', maxTok: 4096, onToken: (t) => tokens.push(t) })).resolves.toBe('partial');
expect(tokens).toEqual(['partial']);
expect(fetch).toHaveBeenCalledTimes(1);
});
it.each(['provider error', 'reader error'])('SSE %s degrada a buffer en el mismo intento', async (kind) => {
  const failed = kind === 'provider error'
? sse('data: {"choices":[{"delta":{"content":"preview"}}]}\n\ndata: {"error":{"message":"failed"}}\n\n')
: new Response(new ReadableStream({ start(c) { c.error(new Error('connection reset')); } }));
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(failed).mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { content: 'buffered' } }] })));
  const tokens: string[] = [];
  await expect(chatOpenAICompat({ url: 'https://example.test', headers: {}, body: (mt, stream) => JSON.stringify({ max_tokens: mt, stream }), maxTok: 4096, onToken: (t) => tokens.push(t) })).resolves.toBe('buffered');
expect(tokens).toEqual(kind === 'provider error' ? ['preview'] : []); 
expect(fetch.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))).toEqual([{ max_tokens: 4096, stream: true }, { max_tokens: 4096, stream: false }]);
});
it('cancelación explícita no degrada a otro POST', async () => {
  const controller = new AbortController();
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
controller.abort();
    throw new DOMException('aborted', 'AbortError');
  });
  await expect(chatOpenAICompat({ url: 'https://example.test', headers: {}, body: () => '{}', maxTok: 4096, signal: controller.signal, onToken: () => {} })).rejects.toMatchObject({ name: 'AbortError' });
expect(fetch).toHaveBeenCalledTimes(1);
});
it('releaseLock fallido tras cancelar no oculta texto consumido', async () => {
vi.spyOn(ReadableStreamDefaultReader.prototype, 'releaseLock').mockImplementation(() => { throw new TypeError('detached'); });
  await expect(pumpSse(sse('data: [DONE]\n\n'), () => {})).resolves.toBe(true);
});
it('SSE ignora un evento roto entre dos eventos válidos y procesa el último sin newline', async () => {
  const seen: unknown[] = [];
  await expect(pumpSse(sse('data: {"delta":{"text":"one"}}\n\ndata: broken\n\ndata: {"delta":{"text":"two"}}'), (_e, d) => seen.push(d))).resolves.toBe(true);
expect(seen).toEqual([{ delta: { text: 'one' } }, { delta: { text: 'two' } }]);
});
it('DONE termina y cancela un stream que no cierra el socket', async () => {
  const cancel = vi.fn();
  const response = new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('data: [DONE]\n\n')); }, cancel }));
  await expect(pumpSse(response, () => undefined)).resolves.toBe(true);
expect(cancel).toHaveBeenCalledTimes(1);
});
it('SSE soporta eventos multilinea y final Anthropic', async () => {
  const seen: unknown[] = [];
  await expect(pumpSse(sse('event: content_block_delta\r\ndata: {"delta":\r\ndata: {"text":"ok"}}\r\n\r\nevent: message_stop\ndata: {"type":"message_stop"}\n\n'), (_e, d) => seen.push(d))).resolves.toBe(true);
expect(seen).toHaveLength(2);
});
it('httpGuard propaga abort sin segundo POST', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('abort', 'AbortError'));
  await expect(httpGuard('https://example.test', { method: 'POST' })).rejects.toMatchObject({ name: 'AbortError' });
expect(fetch).toHaveBeenCalledTimes(1);
});
it('el plazo sigue activo después de las cabeceras y se limpia al consumir', async () => {
vi.useFakeTimers();
  let signal: AbortSignal | null | undefined;
vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, opts) => {
signal = opts?.signal;
    return new Response(new ReadableStream({ start(controller) { signal?.addEventListener('abort', () => controller.error(new DOMException('timeout', 'AbortError'))); } }));
  });
  const response = await fetchWithTimeout('https://example.test', {}, 50);
  const reading = expect(response.text()).rejects.toMatchObject({ name: 'AbortError' });
  await vi.advanceTimersByTimeAsync(51);
  await reading;
expect(signal?.aborted).toBe(true);
expect(vi.getTimerCount()).toBe(0);
});
