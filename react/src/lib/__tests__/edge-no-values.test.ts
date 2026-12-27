import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('la Edge no devuelve secretos', () => {
  it('index.ts sin values en respuestas', () => {
    const p = join(__dirname, '..', '..', '..', '..', 'supabase', 'functions', 'ai-chat', 'index.ts');
    const src = readFileSync(p, 'utf8');
    expect(src.indexOf('values[p] = data'), 'values del Vault en respuesta').toBe(-1);
    expect(src.indexOf('values: Record<string, string>'), 'mapa values en Edge').toBe(-1);
    expect(src.indexOf('return json({ ok: true, values })'), 'respuesta con values').toBe(-1);
    expect(src.indexOf('"retirado"'), 'get-keys debe seguir retirado').toBeGreaterThanOrEqual(0);
  });
  it('el front no pide valores (sin get-keys con providers)', () => {
    const q = join(__dirname, '..', 'ai-edge.ts');
    const src = readFileSync(q, 'utf8');
    expect(src.indexOf("action: 'get-keys'"), 'front pide get-keys').toBe(-1);
    expect(src.indexOf('ensureServerKeys'), 'ensureServerKeys resucitado').toBe(-1);
    expect(src.indexOf('serverKeyCached'), 'serverKeyCached resucitado').toBe(-1);
    expect(src.indexOf('serverCachedProviders'), 'serverCachedProviders resucitado').toBe(-1);
    expect(src.indexOf('_serverVals'), '_serverVals resucitado').toBe(-1);
  });
});
