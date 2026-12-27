import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
it('CSS estáticos nuevos se precargan y responden sin red', async () => {
  type WorkerEvent = { waitUntil(p: Promise<unknown>): void; respondWith?(p: Promise<unknown>): void; request?: { method: string; url: string; mode: string } };
  const handlers: Record<string, (e: WorkerEvent) => void> = {};
  const entries = new Set<string>();
  const caches = { open: async () => ({ addAll: async (urls: string[]) => urls.forEach((url) => entries.add(new URL(url, 'https://local.test/').href)) }), match: async (request: { url: string }) => entries.has(request.url) ? new Response('css') : undefined };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { self: { location: { origin: 'https://local.test' }, addEventListener: (type: string, handler: (e: WorkerEvent) => void) => { handlers[type] = handler; }, skipWaiting: () => undefined }, caches, URL, Response, fetch: async () => { throw new Error('offline'); } });
  let installed: Promise<unknown> = Promise.resolve();
  handlers.install({ waitUntil(p) { installed = p; } }); await installed;
  for (const path of ['/css/tail.css', '/css/zonefan.css', '/css/topbar.css', '/css/connect.css', '/css/panel.css', '/css/narrow.css', '/css/src-tags.css', '/css/hub-header-solo.css']) {
    let result: Promise<unknown> | undefined;
    handlers.fetch({ request: { url: 'https://local.test' + path, method: 'GET', mode: 'cors' }, waitUntil() {}, respondWith(p) { result = p; } });
    expect(await (await result as Response).text()).toBe('css');
  }
});
