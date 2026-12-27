import type { ActName } from '../../lib/actNames';
import { AIP as AIP_CATALOG } from '../../core/catalog';
import type { AipRow } from '../../store/types';
import { resolveAct } from '../../lib/events';
import { setTallerSlice } from '../../store/slices/taller';
import { termModelsByProviderData } from './term-run';
import { cleanModelTitle } from './models';
import { BRAND_LABEL, BRAND_ICO } from '../sistema/brands';
import type { Win98MenuState } from './win98menu';

export const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];

export const LANGS = [
  { v: 'auto', label: 'Auto' },
  { v: 'es', label: 'ES' },
  { v: 'pt', label: 'PT' },
  { v: 'it', label: 'IT' },
  { v: 'en', label: 'EN' },
];
export const TONES = [
  { v: 'profesional', label: 'Profesional' },
  { v: 'premium', label: 'Premium' },
  { v: 'directo', label: 'Directo' },
  { v: 'cercano', label: 'Cercano' },
];

export function callTaller(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}
export function callTallerSet(name: ActName, key: string, v: unknown): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') { f(v); return; }
  } catch {
    /* noop */
  }
setTallerSlice({ [key]: v });
}

export const TALLER_MODEL_ORDER = ['puter', 'openrouter', 'google', 'anthropic', 'openai', 'xai', 'meta', 'qwen', 'deepseek', 'mistral', 'cohere', 'perplexity', 'together', 'bedrock'];

export function tallerProvidersBy(): Record<string, AipRow[]> {
  try {

    return termModelsByProviderData() || {};
  } catch {
    return {};
  }
}

export function tallerModelKeys(by: Record<string, AipRow[]>): string[] {
  return Object.keys(by).sort((a, b) => {
    const ia = TALLER_MODEL_ORDER.indexOf(a), ib = TALLER_MODEL_ORDER.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    return a.localeCompare(b);
  });
}

export function resolveTallerModel(by: Record<string, AipRow[]>, keys: string[], tallerModel: string, termModel: string): string {
  let cur = tallerModel || termModel || '';
  if (!cur || !keys.some((k) => by[k].some((p) => p[0] === cur))) {
    if (by.puter && by.puter.length) cur = (by.puter[0][0] || '') as string;
    else if (keys.length) cur = (by[keys[0]][0][0] || '') as string;
    else cur = 'puter-auto';
  }
  return cur;
}

export function tallerMenuState(by: Record<string, AipRow[]>, keys: string[], cur: string): Win98MenuState {
  if (!keys.length) return { kind: 'empty' };
  const clean = (id: string) => {
    try {

      return cleanModelTitle(id);
    } catch {
      return id;
    }
  };
  return {
kind: 'menu',
wrap: 'win98-cascade taller-cascade',
provs: keys.map((prov, ci) => {
      const models = by[prov];
      const hasCur = models.some((p) => p[0] === cur);
      const label = (BRAND_LABEL[prov]) || prov;
      const icoBrand = BRAND_ICO && BRAND_ICO[prov] ? prov : BRAND_ICO && BRAND_ICO.openrouter ? 'openrouter' : '';
      return {
ci: 't' + ci,
on: !!hasCur,
prov: prov,
ico: { img: '', brand: icoBrand || '' },
label: label,
n: models.length,
fams: null,
flat: [
          {
head: null,
n: models.length,
btns: models.map((p) => {
              const free = p[7] === 'free' || /:free$/i.test(String(p[0])) || /gratis/i.test(String(p[3] || ''));
              return { id: p[0] as string, selected: p[0] === cur, title: clean((p[3] || p[0]) as string), free: !!free };
            }),
          },
        ],
      };
    }),
  };
}
