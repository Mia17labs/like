import { describe, expect, it, beforeEach, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
import {
mediaCatalogRowsData, mediaNeedReadyData, mediaModelProvData,
mediaUrlFromPuterOutData, ensureMediaProviderModelsData, mediaModelsListData,
setMediaModeData, mediaResolveModelData, mediaPickModelData,
mediaClearGalleryData, mediaSetBusyData, refreshMediaModelsData,
seedOpenAiMediaModelsData, seedOpenRouterMediaModelsData,
mediaGenOpenAIData, mediaGenHuggingFaceData, mediaGenStabilityData,
mediaGenFalData, mediaGenPuterData, mediaGenPollinationsData,
mediaGenOpenRouterData, mediaTestProviderData, mediaGenerateData,
detectMediaModelsData,
} from '../media-run';
import { __resetMediaForTests, getMedia } from '../../../store/slices/media';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';
import { __resetConnForTests } from '../../../store/slices/conn';
import { seedS, seedSField } from '../../../store/testSeed';
import { mirrorS } from '../../../lib/utils';

import { registerAct } from '../../../lib/events';

const seen = vi.hoisted(() => ({
toasts: [] as string[],
readyImpl: null as null | ((...a: any[]) => any),
dispImpl: null as null | ((...a: any[]) => any),
cmtImpl: null as null | ((...a: any[]) => any),
mediaImpl: null as null | ((...a: any[]) => any),
imageImpl: null as null | ((...a: any[]) => any),
videoImpl: null as null | ((...a: any[]) => any),
painted: 0,
fwtImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, fetchWithTimeout: (...a: any[]) => (seen.fwtImpl ? seen.fwtImpl(...a) : m.fetchWithTimeout(...a)) };
});

vi.mock('../ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
isProviderReadyData: (...a: any[]) => (seen.readyImpl ? seen.readyImpl(...a) : m.isProviderReadyData(...a)),
modelDisplayNameData: (...a: any[]) => (seen.dispImpl ? seen.dispImpl(...a) : m.modelDisplayNameData(...a)),
  };
});

const aip = vi.hoisted(() => ({ rows: [] as any[] }));
function setAip(rows: any[]) { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, AIP: aip.rows };
});
vi.mock('../models', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
isMediaModel: (...a: any[]) => (seen.mediaImpl ? seen.mediaImpl(...a) : m.isMediaModel(...a)),
isImageModel: (...a: any[]) => (seen.imageImpl ? seen.imageImpl(...a) : m.isImageModel(...a)),
isVideoModel: (...a: any[]) => (seen.videoImpl ? seen.videoImpl(...a) : m.isVideoModel(...a)),
cleanModelTitle: (...a: any[]) => (seen.cmtImpl ? seen.cmtImpl(...a) : m.cleanModelTitle(...a)),
  };
});

function resetAll() {
  for (const k of ['S', 'WC']) {
    delete (globalThis as any)[k];
  }
seen.toasts = [];
seen.readyImpl = null;
seen.dispImpl = null;
seen.cmtImpl = null;
seen.mediaImpl = null;
seen.imageImpl = null;
seen.videoImpl = null;
seen.fwtImpl = null;
seen.painted = 0;
registerAct('renderMediaModelSel', () => { seen.painted++; });
seedS({});
setAip([]);
__resetMediaForTests({ mode: 'image', model: '', items: [], busy: false, prompt: '' });
__resetAiKeysForTests({} as any);
__resetConnForTests({} as any);
}

beforeEach(resetAll);

describe('catálogo/needs', () => {
it('mediaCatalogRowsData 16 filas con puter + GPT-Image 2.6 (sin DALL·E/Sora retirados)', () => {
    const rows = mediaCatalogRowsData();
expect(rows.length).toBe(16);
expect(rows.map((r: any) => r.id)).toContain('puter-txt2img');
expect(rows.find((r: any) => r.id === 'gpt-image-2.6-sunburst')).toMatchObject({ kind: 'image', need: 'openai' });
expect(rows.some((r: any) => /dall-e|sora/i.test(String(r.id)))).toBe(false);
  });
it('mediaNeedReadyData pollinations por slice (1:1)', () => {
seedS({ conn: { pollinationsEnabled: true } });
expect(mediaNeedReadyData('pollinations')).toBe(true);
seedS({ conn: { pollinationsEnabled: false } });
expect(mediaNeedReadyData('pollinations')).toBe(false);
  });
it('mediaNeedReadyData delega a isProviderReady (1:1)', () => {
expect(mediaNeedReadyData('openai')).toBe(false);
seen.readyImpl = (p: any) => p === 'openai';
expect(mediaNeedReadyData('openai')).toBe(true);
expect(mediaNeedReadyData('fal')).toBe(false);
  });
it('mediaModelProvData por AIP + fallback google (1:1)', () => {
expect(mediaModelProvData('x')).toBe('google');
setAip([['gpt-image-2.6-sunburst', 'openai', 'OpenAI', 'GPT-Image 2.6 Sunburst']]);
expect(mediaModelProvData('gpt-image-2.6-sunburst')).toBe('openai');
expect(mediaModelProvData('otro')).toBe('google');
  });
it('mediaUrlFromPuterOutData casos (1:1)', () => {
expect(mediaUrlFromPuterOutData('')).toBe('');
expect(mediaUrlFromPuterOutData('http://x/y.png')).toBe('http://x/y.png');
expect(mediaUrlFromPuterOutData({ url: 'u1' })).toBe('u1');
expect(mediaUrlFromPuterOutData({ src: 's1' })).toBe('s1');
expect(mediaUrlFromPuterOutData({ image: 'i1' })).toBe('i1');
expect(mediaUrlFromPuterOutData({ result: { result: { url: 'deep' } } })).toBe('deep');
  });
});

describe('estado', () => {
it('setMediaModeData + pick + busy (1:1)', () => {
seedS({ media: { mode: 'image', model: '', items: [], busy: false, prompt: '' } });
seen.dispImpl = (id: any) => 'D(' + id + ')';
seen.cmtImpl = (s: any) => 'C[' + s + ']';
expect(setMediaModeData('video')).toBe('video');
expect(getMedia().mode).toBe('video');
expect(mediaPickModelData('gpt-image-2.6-sunburst')).toBe('gpt-image-2.6-sunburst');
expect(getMedia().model).toBe('gpt-image-2.6-sunburst');
expect(seen.toasts.join('|')).toContain('Modelo media: C[D(gpt-image-2.6-sunburst)]');
expect(mediaSetBusyData(true)).toMatchObject({ on: true });
expect(getMedia().busy).toBe(true);
expect(mediaSetBusyData(false, 'Hecho').msg).toBe('Hecho');
  });
it('mediaResolveModelData fallback al primero (1:1)', () => {
setAip([
      ['m1', 'openai', 'O', 'M Uno'],
      ['m2', 'openai', 'O', 'M Dos'],
    ]);
seen.mediaImpl = () => true;
seen.readyImpl = () => true;
seen.imageImpl = () => true;
seen.videoImpl = () => false;
seedS({ media: { mode: 'image', model: 'zzz', items: [], busy: false, prompt: '' } });
    const r = mediaResolveModelData();
expect(r.list.map((p: any) => p[0])).toContain('m1');
expect(r.list.map((p: any) => p[0])).toContain('m2');
expect(r.cur).toBe('m1');
expect(getMedia().model).toBe('m1');
  });
it('mediaClearGalleryData revoca blobs + vacía (1:1)', () => {
    const revoked: string[] = [];
    (globalThis as any).URL.revokeObjectURL = (u: string) => revoked.push(u);
seedS({ media: { mode: 'image', model: '', items: [{ url: 'blob:a' }, { url: 'http://x/y.png' }], busy: false, prompt: '' } });
expect(mediaClearGalleryData()).toBe(2);
expect(revoked).toEqual(['blob:a']);
expect(getMedia().items).toEqual([]);
  });
it('ensureMediaProviderModelsData registra + no duplica (1:1)', () => {
seedS({ conn: { pollinationsEnabled: true } });
seen.readyImpl = (p: any) => p === 'pollinations' || p === 'openai';
ensureMediaProviderModelsData();
    const ids = aip.rows.map((r: any) => r[0]);
expect(ids).toContain('pollinations-flux');
expect(ids).toContain('gpt-image-2.6-sunburst');
    const n = aip.rows.length;
ensureMediaProviderModelsData();
expect(aip.rows.length).toBe(n);
  });
it('mediaModelsListData filtra por modo (1:1)', () => {
setAip([
      ['img1', 'openai', 'O', 'Img'],
      ['vid1', 'openai', 'O', 'Vid'],
    ]);
seen.mediaImpl = () => true;
seen.readyImpl = () => true;
seen.imageImpl = (p: any) => p[0] === 'img1';
seen.videoImpl = (p: any) => p[0] === 'vid1';

    const mine = (l: any[]) => l.map((p: any) => p[0]).filter((id: string) => id === 'img1' || id === 'vid1');
expect(mine(mediaModelsListData('video'))).toEqual(['vid1']);
expect(mine(mediaModelsListData('image'))).toEqual(['img1']);
  });
it('seeds sin clave avisan + con clave registran (1:1)', () => {
expect(seedOpenAiMediaModelsData()).toBe(false);
expect(seen.toasts.join('|')).toContain('Connect OpenAI API key first');
expect(seedOpenRouterMediaModelsData()).toBe(false);
seedS({ aiKeys: { openai: 'k' }, conn: {} });
seen.readyImpl = (p: any) => p === 'openai';
expect(seedOpenAiMediaModelsData()).toBe(true);
expect(aip.rows.map((r: any) => r[0])).toContain('gpt-image-2.6-sunburst');
  });
it('refreshMediaModelsData llama renders + cuenta (1:1)', () => {
setAip([['img1', 'openai', 'O', 'Img']]);
seen.mediaImpl = () => true;
seen.readyImpl = () => true;
seen.imageImpl = () => true;
seen.videoImpl = () => false;
seedS({ media: { mode: 'image', model: '', items: [], busy: false, prompt: '' }, view: 'panel' });
    const n = refreshMediaModelsData(true);
expect(n).toBeGreaterThanOrEqual(1);
expect(seen.painted).toBe(1);
  });
});

describe('providers (red simulada)', () => {
it('claves ausentes lanzan (1:1)', async () => {
    await expect(mediaGenOpenAIData('hola', 1, 'gpt-image-2.6-sunburst')).rejects.toThrow('OpenAI API key missing');
    await expect(mediaGenHuggingFaceData('hola', 1, null)).rejects.toThrow('Hugging Face token missing');
    await expect(mediaGenStabilityData('hola', 1, null)).rejects.toThrow('Stability API key missing');
    await expect(mediaGenFalData('hola', 1, null)).rejects.toThrow('fal.ai key missing');
    await expect(mediaGenOpenRouterData('m', 'hola', 1)).rejects.toThrow('Falta API key OpenRouter');
    await expect(mediaGenPuterData('hola', 1, null)).rejects.toThrow('Puter no está cargado');
    await expect(mediaGenPollinationsData('hola', 1, 'flux')).rejects.toThrow('Image no disponible');
    await expect(mediaTestProviderData('nope')).rejects.toThrow('Unknown provider');
  });
it('openai devuelve urls + exige results (1:1)', async () => {
seedS({ aiKeys: { openai: 'k' }, conn: {} });
seen.fwtImpl = async () => ({
ok: true,
json: async () => ({ data: [{ url: 'http://img/1.png' }, { b64_json: 'AAA' }] }),
    });
    const r = await mediaGenOpenAIData('gato', 1, 'gpt-image-2.6-sunburst');
expect(r.length).toBe(2);
expect(r[1].url).toBe('data:image/png;base64,AAA');
    await expect(mediaGenOpenAIData('x', 1, 'sora')).rejects.toThrow('Sora video API');
  });
it('puter doble intento + parse url (1:1)', async () => {
    let calls = 0;
    (globalThis as any).puter = {
ai: {
txt2img: async (...a: any[]) => {
calls++;
          if (calls === 1 && typeof a[0] === 'string') throw new Error('firma 1 no');
          return { url: 'http://puter/x.png' };
        },
      },
    };
    const r = await mediaGenPuterData('perro', 1, null);
expect(r).toMatchObject([{ url: 'http://puter/x.png', model: 'puter-txt2img' }]);
expect(calls).toBe(2);
  });
it('pollinations valida con Image (1:1)', async () => {
    (globalThis as any).Image = class {
onload: any = null;
onerror: any = null;
      set src(_u: string) {
setTimeout(() => this.onload && this.onload(), 0);
      }
    };
    const r = await mediaGenPollinationsData('sol', 1, 'turbo');
expect(r).toMatchObject([{ model: 'pollinations-turbo' }]);
expect(r[0].url).toContain('image.pollinations.ai');
  });
it('openrouter chat fallback parsea markdown (1:1)', async () => {
seedS({ aiKeys: { openrouter: 'k' }, conn: {} });
seen.fwtImpl = async (url: string) => {
      if (String(url).endsWith('/images')) return { ok: false };
      return {
ok: true,
json: async () => ({
choices: [{ message: { content: 'mira ![a](http://or/x.png) fin', images: [] } }],
        }),
      };
    };
    const r = await mediaGenOpenRouterData('midjourney/imagine', 'castillo', 1);
expect(r).toMatchObject([{ url: 'http://or/x.png' }]);
  });
});

describe('generate/detect', () => {
it('mediaGenerateData valida prompt/modelo (1:1)', async () => {
expect(await mediaGenerateData({ prompt: '   ', model: 'm' })).toMatchObject({ ok: false, error: 'empty-prompt' });
expect(await mediaGenerateData({ prompt: 'hola', model: '' })).toMatchObject({ ok: false, error: 'no-model' });
expect(seen.toasts.join('|')).toContain('Escribe un prompt');
  });
it('mediaGenerateData pollinations OFF + éxito guarda top-40 (1:1)', async () => {
setAip([['pollinations-flux', 'pollinations', 'P', 'Flux']]);
seen.mediaImpl = () => true;
seedS({ media: { mode: 'image', model: '', items: [], busy: false, prompt: '' }, conn: { pollinationsEnabled: false } });
    const off = await mediaGenerateData({ prompt: 'luna', model: 'pollinations-flux', n: 1 });
expect(off.ok).toBe(false);
expect(String(off.error)).toContain('Pollinations está OFF');
seedSField('conn', { ...(mirrorS()?.conn as Record<string, unknown>), pollinationsEnabled: true });
    (globalThis as any).Image = class {
onload: any = null;
      set src(_u: string) {
setTimeout(() => this.onload && this.onload(), 0);
      }
    };
    const ok = await mediaGenerateData({ prompt: 'luna', model: 'pollinations-flux', n: 1 });
expect(ok.ok).toBe(true);
expect(getMedia().items.length).toBe(1);
expect(getMedia().busy).toBe(false);
expect(seen.toasts.join('|')).toContain('Listo: 1 archivo(s)');
  });
it('detectMediaModelsData sin claves cuenta 0 sin romper (1:1)', async () => {
seen.mediaImpl = () => false;
    const r = await detectMediaModelsData();
expect(r.count).toBe(0);
  });
});
