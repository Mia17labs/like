import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
effectivePlacesKeyData, effectiveQwenKeyData, geoPlacesKeyData,
placesKeyPresentData,
geoSourceOnData, toggleGeoSourceData, apiIsConnectedData, disconnectApiData,
disconnectExtKeyData, resolveGeoPanelData, rememberCityData, serverProvForApi,
} from '../connect-run';
import { __resetConnForTests, getConn } from '../../../store/slices/conn';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';
import { __resetAwsForTests } from '../../../store/slices/aws';
import { __resetAdminForTests } from '../../../store/slices/admin';
import { __resetCommerceForTests, getCustomCities } from '../../../store/slices/commerce';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({ toasts: [] as string[], gated: [] as string[] }));

import { registerAct } from '../../../lib/events';
vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
const srvSeen = vi.hoisted(() => ({ has: {} as Record<string, boolean> }));
vi.mock('../../../lib/ai-edge', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, hasServerKey: (p?: string) => !!srvSeen.has[String(p || '')] };
});

function resetAll() {
seedS({});
  delete (globalThis as any).confirm;

registerAct('syncApiGateUI', (id: unknown) => { seen.gated.push(String(id)); });
seen.toasts = [];
seen.gated = [];
srvSeen.has = {};
__resetConnForTests({} as any);
__resetAiKeysForTests({} as any);
__resetAwsForTests({} as any);
__resetAdminForTests({ globalKeys: {} } as any);
__resetCommerceForTests({ customCities: [] } as any);
}

beforeEach(resetAll);

describe('keys efectivas', () => {
it('places ≠ gemini + qwen orden (1:1)', () => {
expect(effectivePlacesKeyData()).toBe('');
expect(geoPlacesKeyData()).toBe('');
__resetConnForTests({ google: 'g' } as any);
__resetAiKeysForTests({ google: 'GEMINI' } as any);
expect(effectivePlacesKeyData()).toBe('g');
expect(effectiveQwenKeyData()).toBe('');
__resetAiKeysForTests({ qwen: 'q' } as any);
expect(effectiveQwenKeyData()).toBe('q');
__resetAdminForTests({ globalKeys: { googlePlaces: 'gp', qwen: 'gq' } } as any);
__resetConnForTests({} as any);
__resetAiKeysForTests({} as any);

expect(effectivePlacesKeyData()).toBe('');
expect(effectiveQwenKeyData()).toBe('');
  });
it('places canónico manda sobre legacy google', () => {
__resetAdminForTests({ globalKeys: {} } as any);
__resetAiKeysForTests({ places: 'P' } as any);
__resetConnForTests({ google: 'g', places: '' } as any);
expect(effectivePlacesKeyData()).toBe('P');
__resetAiKeysForTests({} as any);
__resetConnForTests({ places: 'CP', google: 'g' } as any);
expect(effectivePlacesKeyData()).toBe('CP');
  });
});

describe('geoSource', () => {
it('on/off + places exige key (1:1)', () => {
expect(geoSourceOnData('openmeteo')).toBe(false);
expect(geoSourceOnData('zz')).toBe(false);
expect(toggleGeoSourceData('openmeteo', true)).toMatchObject({ ok: true });
expect(geoSourceOnData('openmeteo')).toBe(true);
expect(toggleGeoSourceData('places', true)).toMatchObject({ ok: false });
expect(seen.toasts.join('|')).toContain('Add Google Places key');
  });
it('places con clave solo-en-Vault: presencia abre', () => {
    
expect(placesKeyPresentData()).toBe(false);
expect(apiIsConnectedData('places')).toBe(false);
    
srvSeen.has = { places: true };
expect(placesKeyPresentData()).toBe(true);
expect(effectivePlacesKeyData()).toBe('');
expect(toggleGeoSourceData('places', true)).toMatchObject({ ok: true });
expect(geoSourceOnData('places')).toBe(true);
expect(apiIsConnectedData('places')).toBe(true);
expect(apiIsConnectedData('google')).toBe(true);
    const p = resolveGeoPanelData();
expect(p.rowsA[2].sub).toBe('Key saved in Connections');
expect(p.rowsA[2].connected).toBe(true);
srvSeen.has = {};
  });
});

describe('apiIsConnectedData', () => {
it('serverProvForApi mapea y excluye compuestos (1:1)', () => {
expect(serverProvForApi('google')).toBe('places');
expect(serverProvForApi('gemini')).toBe('google');
expect(serverProvForApi('qwen')).toBe('qwen');
expect(serverProvForApi('aws')).toBe('');
expect(serverProvForApi('voice')).toBe('');
expect(serverProvForApi('places')).toBe('places');
expect(serverProvForApi('pollinations')).toBe('');
  });
it('team-key en Vault también conecta (1:1)', () => {
expect(apiIsConnectedData('google')).toBe(false);
srvSeen.has = { places: true };
expect(apiIsConnectedData('google')).toBe(true);

expect(effectivePlacesKeyData()).toBe('');
srvSeen.has = {};
expect(apiIsConnectedData('google')).toBe(false);
srvSeen.has = { openai: true };
expect(apiIsConnectedData('openai')).toBe(true);
srvSeen.has = {};
  });
it('tabla por slices incl. alias y dinámicos (1:1)', () => {
expect(apiIsConnectedData('openai')).toBe(false);
__resetConnForTests({ openai: 'k', gemini: '', hunter: '  ' } as any);
__resetAiKeysForTests({ google: 'g' } as any);
expect(apiIsConnectedData('openai')).toBe(true);
expect(apiIsConnectedData('gemini')).toBe(true);
expect(apiIsConnectedData('hunter')).toBe(false);
expect(apiIsConnectedData('pollinations')).toBe(false);
expect(apiIsConnectedData('opencode')).toBe(false);
expect(apiIsConnectedData('custom-x')).toBe(false);
__resetAwsForTests({ accessKey: 'a', secretKey: 's' } as any);
expect(apiIsConnectedData('aws')).toBe(true);
  });
});

describe('disconnects', () => {
it('disconnectApiData tabla + gate + toast (1:1)', () => {
    (globalThis as any).confirm = () => true;
__resetConnForTests({ hunter: 'k', pollinationsEnabled: true } as any);
__resetAiKeysForTests({ hunter: 'k' } as any);
expect(disconnectApiData('')).toMatchObject({ ok: false });
expect(disconnectApiData('hunter')).toMatchObject({ ok: true });
expect(getConn().hunter).toBe('');
expect(seen.gated).toEqual(['hunter']);
expect(seen.toasts.join('|')).toContain('Disconnected');
expect(disconnectApiData('pollinations')).toMatchObject({ ok: true });
expect(getConn().pollinationsEnabled).toBe(false);

expect(disconnectApiData('openai')).toMatchObject({ ok: true });
  });
it('declined no toca (1:1)', () => {
    (globalThis as any).confirm = () => false;
__resetConnForTests({ openai: 'k' } as any);
expect(disconnectApiData('openai')).toMatchObject({ ok: false });
expect(getConn().openai).toBe('k');
  });
it('disconnectExtKeyData limpia + vista (1:1)', () => {
__resetConnForTests({ hunter: 'k' } as any);
seedS({ view: 'ia' });
    const r = disconnectExtKeyData('hunter');
expect(r).toEqual({ view: 'ia' });
expect(getConn().hunter).toBe('');
seedS({});
  });
});

describe('geo panel + remember', () => {
it('resolveGeoPanelData filas 1:1', () => {
    const p = resolveGeoPanelData();
expect(p.rowsA.length).toBe(3);
expect(p.rowsB.length).toBe(4);
expect(p.rowsA[0]).toMatchObject({ title: 'Open-Meteo', connected: false });
__resetConnForTests({ geoOpenMeteo: true, foursquare: 'k' } as any);
    const p2 = resolveGeoPanelData();
expect(p2.rowsA[0].connected).toBe(true);
expect(p2.rowsB[0].sub).toBe('Key OK');
  });
it('rememberCityData tope 80 (1:1)', () => {
expect(rememberCityData(null)).toMatchObject({ ok: false });
expect(rememberCityData({ name: 'C1', cc: 'ES', lat: 1, lon: 2 })).toMatchObject({ ok: true });
expect(getCustomCities()[0]).toMatchObject({ name: 'C1', source: 'api' });
  });
});
