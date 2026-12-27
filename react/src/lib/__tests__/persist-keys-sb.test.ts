// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { persist, persistKeys, keysKey, setSaveKeysOptIn } from '../../lib/persist';
import { setPersistLoaded } from '../../lib/persist-serialize';
import { __resetAiKeysForTests } from '../../store/slices/aiKeys';
import { seedS } from '../../store/testSeed';

function resetAll() {
  seedS({});
  __resetAiKeysForTests({});
  setSaveKeysOptIn(false);
  setPersistLoaded(true);
  try { localStorage.clear(); } catch { /* noop */ }
}

afterEach(() => {
  vi.unstubAllEnvs();
  resetAll();
});

describe('en SB no queda ningún secreto en disco', () => {
  it('con opt-in y claves locales: limpia igual (van al Vault)', () => {
    resetAll();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
    seedS({ aiKeys: { places: 'GP', openrouter: 'OR', google: 'G' }, prefs: { saveKeys: true } });
    try { localStorage.setItem(keysKey(), '{"places":"OLD"}'); } catch { /* noop */ }
    persistKeys();
    expect(localStorage.getItem(keysKey())).toBeNull();
  });
  it('sin opt-in limpia en modo servidor', () => {
    resetAll();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
    seedS({ aiKeys: { places: 'GP' }, prefs: { saveKeys: false } });
    try { localStorage.setItem(keysKey(), '{"places":"OLD"}'); } catch { /* noop */ }
    persistKeys();
    expect(localStorage.getItem(keysKey())).toBeNull();
  });
  it('solo-Vault deja storage limpio', () => {
    resetAll();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
    seedS({ aiKeys: { openrouter: 'OR' }, prefs: { saveKeys: true } });
    persistKeys();
    expect(localStorage.getItem(keysKey())).toBeNull();
  });
  it('persist(): en SB no queda snapshot local (el estado vive en Supabase)', () => {
    resetAll();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
    seedS({ aiKeys: { hunter: 'H' }, prefs: { saveKeys: true } });
    persist();
    
    expect(localStorage.getItem('mialike.state.v7')).toBeNull();
  });
});
