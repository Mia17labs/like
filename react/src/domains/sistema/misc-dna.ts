import type { ActName } from '../../lib/actNames';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { getPack } from '../../store/slices/pack';
import { getAdmin } from '../../store/slices/admin';
import { getRouting, syncRoutingFromS } from '../../store/slices/routing';
import type { RoutingMap } from '../../store/slices/routing';
import { AIP as AIP_CATALOG } from '../../core/catalog';
import type { AipRow } from '../../store/types';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];

import { TAGLINES, WEB_SKILL, getDomainFavicon as getDomainFaviconDirect } from './brands';
import { expandPalette } from './palette';
import { bizLang } from './lang';
import { suggest } from '../intel/suggest';
import type { SuggestBiz } from '../intel/suggest';
import { svcById } from '../comercial/svcatalog';
import { currentUser as currentUserDirect } from './auth-run';
import { eur as eurDirect } from '../../lib/dom';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { resolveAct } from '../../lib/events';

function dmFn(name: ActName) {
  return resolveAct(name);
}
function statsDirect(...a: unknown[]): unknown {
  const f = dmFn('stats');
  return f ? f(...a) : undefined;
}

function safe(e: unknown, ctx = 'views-misc'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

function eurFmt(n?: number): string {
  try {
    return eurDirect(n);
  } catch (e) {
safe(e);
  }
  return String(n);
}

type _DnaBiz = BizItem & { brandColors?: string[]; claim?: string; tagline?: string; region?: string; country?: string; logo?: string; logoUrl?: string; web?: string; tel?: string; addr?: string; hours?: string; opening_hours?: string; social?: unknown; socials?: unknown; categories?: unknown; types?: unknown; photos?: unknown; images?: unknown; place_id?: string; latitude?: number; longitude?: number; lon?: number; webBriefFromScore?: string };

type _Dna = { colors: string[]; font: string; tone: string; tagline: string; model?: string | number; company?: string | number; skill: string; sector: string; city: string; phone: string; address: string; website: string; ratingLine: string; scoreLine: string; logoHint: string; logoUrl: string; brandName: string; nap: string; hours: string; email: string; socials?: unknown; categories?: unknown; photos?: unknown; placeId: string; lat?: number | null; lon?: number | null; scoreDetail?: unknown; briefFromScore: string }
interface _UpsellRow { name: string; desc: string; price: string; svcId: string; inPack: boolean }
interface _NavUser { name?: string; logoDataUrl?: string }

export function genDnaData(b: _DnaBiz): _Dna;
export function genDnaData(b?: _DnaBiz | null): _Dna | null;
export function genDnaData(b?: _DnaBiz | null): _Dna | null {
  if (!b) return null;
  let routing: RoutingMap = {};
  try {
syncRoutingFromS();
routing = getRouting() || {};
  } catch {
routing = {};
  }
  const modelId = routing['Prototipos web'] || 'puter-auto';

  const mp = AIP.find((p) => p && p[0] === modelId) || AIP[0];
  const sectorPalettes: Record<string, string[] | null> = {
restaurante: ['#8B1E3F', '#F2C14E', '#1A1210'],
bar: ['#1B1B2F', '#E94560', '#0F0F1A'],
cafe: ['#4B2E19', '#D4A574', '#1C140E'],
clinica: ['#0B6E4F', '#38B2AC', '#0A1628'],
dental: ['#0E7490', '#67E8F9', '#0B1220'],
peluqueria: ['#7C3AED', '#F9A8D4', '#1A1025'],
hair: ['#7C3AED', '#F9A8D4', '#1A1025'],
gym: ['#111827', '#F97316', '#0B0F19'],
fitness: ['#111827', '#F97316', '#0B0F19'],
hotel: ['#1E293B', '#C9A227', '#0F172A'],
inmobiliaria: ['#1D4ED8', '#93C5FD', '#0B1220'],
real_estate: ['#1D4ED8', '#93C5FD', '#0B1220'],
abogado: ['#1E293B', '#B45309', '#0F172A'],
lawyer: ['#1E293B', '#B45309', '#0F172A'],
cosmetics: ['#9D174D', '#FBCFE8', '#1F0A14'],
beauty: ['#9D174D', '#FBCFE8', '#1F0A14'],
farmacia: ['#047857', '#6EE7B7', '#0A1F18'],
pharmacy: ['#047857', '#6EE7B7', '#0A1F18'],
veterin: ['#0369A1', '#7DD3FC', '#0B1220'],
taller: ['#334155', '#F59E0B', '#0F172A'],
auto: ['#334155', '#F59E0B', '#0F172A'],
tienda: ['#BE185D', '#F9A8D4', '#1A0A12'],
shop: ['#BE185D', '#F9A8D4', '#1A0A12'],
educacion: ['#1D4ED8', '#FBBF24', '#0B1220'],
school: ['#1D4ED8', '#FBBF24', '#0B1220'],
default: null,
  };
  const sec= String(b.sector || '').toLowerCase();
  let colors = null;
  for (const k in sectorPalettes) {
    if (k !== 'default' && sec.indexOf(k) >= 0) {
colors = sectorPalettes[k];
      break;
    }
  }
  if (!colors) colors = ['#0a84ff', '#64d2ff', '#101425'];
  if (b.brandColors && b.brandColors.length >= 2) colors = b.brandColors.slice(0, 3);
  if (b.dna && b.dna.colorsFromScore && b.dna.colors) colors = b.dna.colors as string[];
colors = expandPalette(colors);
  let taglines: Record<string, string> = {};
  try {
taglines = TAGLINES || {};
  } catch {
taglines = {};
  }
  const tag = b.claim || b.tagline || taglines[b.sector || ''] || 'Tu negocio, ahora también en internet';
  const cityLine = [b.city, b.region, b.country].filter(Boolean).join(', ');
  const scoreLine = b.score != null ? 'Puntuación ' + String(b.score) + '/100' + (b.scoreSource ? ' · ' + String(b.scoreSource) : '') : '';
  const ratingLine = b.rating ? b.rating + '★ · ' + (b.reviews || 0) + ' reseñas' : '';
  let webSkill = '';
  try {
    const ws = WEB_SKILL;
webSkill = (ws && ws.name) || '';
  } catch {
webSkill = '';
  }
  let logoUrl = b.logo || b.logoUrl || '';
  if (!logoUrl) {
    const web = b.website || b.web || '';
    if (web) {
      try {
logoUrl = getDomainFaviconDirect(web, { size: 128 });
      } catch (e) {
safe(e);
      }
    }
  }
  const dna: _Dna = {
colors,
font: 'Instrument Sans',
tone: (b.rating ?? 0) >= 4.4 ? 'Editorial · confianza y prestigio' : 'Cercano · directo y local',
tagline: tag,
model: mp && mp[3],
company: mp && mp[2],
skill: webSkill,
sector: b.sector || '',
city: cityLine,
phone: b.phone || b.tel || '',
address: b.address || b.addr || cityLine,
website: b.website || b.web || '',
ratingLine,
scoreLine,
logoHint: (b.website || b.web) ? 'Favicon/logo probable en ' + (b.website || b.web) : 'Monograma tipográfico con iniciales de "' + (b.name || 'Biz') + '"',
logoUrl,
brandName: b.name || '',
nap: [b.name, b.address || b.addr, b.city, b.phone || b.tel].filter(Boolean).join(' · '),
hours: b.hours || b.opening_hours || '',
email: b.email || '',
socials: b.social || b.socials || {},
categories: b.categories || b.types || [],
photos: b.photos || b.images || [],
placeId: b.placeId || b.place_id || '',
lat: b.lat || b.latitude || null,
lon: b.lon || b.lng || b.longitude || null,
scoreDetail: b.scoreDetail || null,
briefFromScore: b.webBriefFromScore || '',
  };
b.dna = dna;
  return dna;
}

export function upsellRowsFor(b?: BizItem | null): _UpsellRow[] | null {
  if (!b) return null;
  let sugg: string[][] = [];
  try {
sugg = suggest(b as SuggestBiz) || [];
  } catch (e) {
safe(e);
    return [];
  }
  let pack: string[] = [];
  try {
    const p = getPack() || [];
pack = Array.isArray(p) ? p : [];
  } catch (e) {
safe(e);
  }
  return sugg.map((sg) => {
    const s = svcById(sg[0]);
    if (!s) return null;
    return { name: String(s[1] ?? ''), desc: sg[1], price: eurFmt(Number(s[4] ?? 0)) + '/mes', svcId: String(s[0] ?? ''), inPack: pack.indexOf(String(s[0] ?? '')) >= 0 };
  }).filter((r): r is _UpsellRow => !!r);
}

export function lecturaData(): { n: number; won: number; mrr: string; packN: number } {
syncBizFromS();
  const list = getBiz() || [];
  const won = list.filter((b) => b && b.stage === 'ganado').length;
  let mrrPot = 0;
  try {
mrrPot = ((statsDirect() || {}) as { mrrPot?: number }).mrrPot || 0;
  } catch (e) {
safe(e);
  }
  let packN = 0;
  try {
    const p = getPack() || [];
packN = Array.isArray(p) ? p.length : 0;
  } catch (e) {
safe(e);
  }
  return { n: list.length, won, mrr: eurFmt(mrrPot), packN };
}

export function moneyFmtData(n?: number, b?: BizItem): string {
  let l = 'es';
  try {
l = (bizLang && bizLang(b || null)) || 'es';
  } catch (e) {
safe(e);
  }
  if (l === 'en') return '$' + Math.round(n as number).toLocaleString('en-US');
  return eurFmt(n);
}

export function agencyNameData(): string {
  return adminField('agencyName', 'MiaLike');
}

function adminField(k: string, dflt: string): string {
  try {
    const adm = getAdmin() || {};

    return String((adm)[k] || dflt);
  } catch {
    return dflt;
  }
}

export function agentNameData(): string {
  return adminField('agentName', 'Agente');
}

export function navUserChipData(): { name: string; logoDataUrl: string } | null {
  let u: _NavUser | null = null;
  try {
u = currentUserDirect() as _NavUser | null;
  } catch (e) {
safe(e);
  }
  if (!u) return null;
  return { name: u.name as string, logoDataUrl: u.logoDataUrl || '' };
}
