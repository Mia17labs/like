// @vitest-environment happy-dom

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ProviderCards } from '../../genera/genera';
import { seedS, seedSField } from '../../../store/testSeed';

const g = globalThis as unknown as Record<string, unknown>;

function stubLs(): Record<string, string> {
  const store: Record<string, string> = {};
g.localStorage = {
getItem: (k: string) => (k in store ? store[k] : null),
setItem: (k: string, v: string) => { store[k] = String(v); },
removeItem: (k: string) => { delete store[k]; },
  };
  return store;
}

function baseS() {
  return {
aiKeys: { openai: 'sk-test-123' },
prefs: {},
auto: {}, serv: {}, voice: {}, term: { msgs: [] }, biz: [], conn: {}, smm: {},
w: {}, goal: {}, routing: {},
  };
}

await import('../../../lib/persist');

import { load, saveKeysOptIn, persist, persistKeys } from '../../../lib/persist';

describe('opt-in recordar claves', () => {
beforeEach(() => {
    
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
  });
afterEach(() => {
    vi.unstubAllEnvs();
  });
it('sin opt-in: payload sin aiKeys y sin escritura KK', () => {
    const store = stubLs();
seedS(baseS());
persist();
    const sk = JSON.parse(store['mialike.state.v7'] || '{}');
expect(sk.aiKeys || {}).toEqual({});
expect(sk.prefs).toEqual({ saveKeys: false });
expect(store['mialike.keys.v7']).toBeUndefined();
persistKeys();
expect(store['mialike.keys.v7']).toBeUndefined();
seedS({});
    delete g.localStorage;
  });
it('con opt-in: aiKeys persiste en SK y KK', () => {
    const store = stubLs();
seedS(baseS());
seedSField('prefs', { saveKeys: true });
persist();
    const sk = JSON.parse(store['mialike.state.v7'] || '{}');
expect(sk.aiKeys).toEqual({ openai: 'sk-test-123' });
expect(sk.prefs).toEqual({ saveKeys: true });
expect(sk.secretsIncluded).toBe(true);
persistKeys();
expect(JSON.parse(store['mialike.keys.v7'] || '{}')).toEqual({ openai: 'sk-test-123' });
seedS({});
    delete g.localStorage;
  });
it('load recupera el pref', async () => {
    const store = stubLs();
store['mialike.state.v7'] = JSON.stringify({ schemaVersion: 9, biz: [], prefs: { saveKeys: true } });
seedS(baseS());
load();

expect(saveKeysOptIn()).toBe(true);
seedS({});
    delete g.localStorage;
  });
});

describe('checkbox en provider cards', () => {
  const card = {
variant: 'withTest' as const, id: 'openai', company: 'OpenAI', sub: '', placeholder: 'sk-…',
keyVal: '', logo: { src: '', alt: '', fb: false }, border: '', connected: false,
modelsN: 0, chips: [], moreN: 0, saveKeys: false,
  };
it('sin opt-in: desmarcado + handler (sin data-change-act)', () => {
    const { el, root } = mount(<ProviderCards cards={[card]} />);
expect(el.querySelectorAll('[data-change-act="toggleSaveKeysFromEl"]').length).toBe(0);
expect(el.textContent).toContain('Recordar en este equipo');
expect((el.querySelector('input[type="checkbox"]') as HTMLInputElement | null)?.checked).toBe(false);
unmount(el, root);
  });
it('con opt-in: marcado', () => {
    const { el, root } = mount(<ProviderCards cards={[{ ...card, saveKeys: true }]} />);
expect((el.querySelector('input[type="checkbox"]') as HTMLInputElement | null)?.checked).toBe(true);
unmount(el, root);
  });
});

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
