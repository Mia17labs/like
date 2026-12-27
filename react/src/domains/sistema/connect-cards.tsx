import type { ActName } from '../../lib/actNames';
import { getConn } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';
import { getAiKeys } from '../../store/slices/aiKeys';
import type { AiKeys } from '../../store/slices/aiKeys';
import { getAws } from '../../store/slices/aws';
import type { AwsState } from '../../store/slices/aws';
import { useExtProvidersView } from '../../store/slices/misc';
import { hasServerKey } from '../../lib/ai-edge';
import { resolveAct } from '../../lib/events';
import type { GeminiBoxData } from '../genera/mpick';
import type { EmailState, FoundEmail } from '../intel/intel';
import { ProviderCards, ProviderFallback, ProvidersError, type ProvCard, MistralCurated } from '../genera/genera';
import type { MistralBoxState } from '../genera/iaview';

export function orcaBoxState(v: unknown): { n: number; apiTotal: number; freeN: number } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { n?: unknown; apiTotal?: unknown; freeN?: unknown };
  if (typeof o.n !== 'number' || typeof o.apiTotal !== 'number' || typeof o.freeN !== 'number') return null;
  return { n: o.n, apiTotal: o.apiTotal, freeN: o.freeN };
}
export function geminiBoxState(v: unknown): GeminiBoxData | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.added !== 'number' || typeof o.okN !== 'number' || typeof o.quotaN !== 'number' ||
    typeof o.txtN !== 'number' || typeof o.imgN !== 'number' || typeof o.msg !== 'string' ||
    !Array.isArray(o.okIds) || !Array.isArray(o.qIds)) return null;
  return {
added: o.added, okN: o.okN, quotaN: o.quotaN, txtN: o.txtN, imgN: o.imgN, msg: o.msg,
okIds: o.okIds.filter((x): x is string => typeof x === 'string'),
qIds: o.qIds.filter((x): x is string => typeof x === 'string'),
  };
}

export function emailFindState(v: unknown): EmailState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; errors?: unknown; message?: unknown; provider?: unknown; organization?: unknown; pattern?: unknown; emails?: unknown };
  if (o.kind === 'empty') return { kind: 'empty', errors: Array.isArray(o.errors) ? o.errors.filter((e): e is string => typeof e === 'string') : [] };
  if (o.kind === 'error') return { kind: 'error', message: typeof o.message === 'string' ? o.message : '' };
  if (o.kind === 'results') {
    return {
kind: 'results',
provider: typeof o.provider === 'string' ? o.provider : '',
organization: typeof o.organization === 'string' ? o.organization : '',
pattern: typeof o.pattern === 'string' ? o.pattern : '',
emails: Array.isArray(o.emails) ? o.emails.filter((e): e is FoundEmail => !!e && typeof e === 'object') : [],
    };
  }
  return null;
}

export function connIsOn(id: string, c: Conn, k: AiKeys, a: AwsState, serverPlaces?: boolean): boolean {
  const t = (v: unknown) => !!(v && String(v).trim());
  if (id === 'openrouter') return !!(c.openrouter || k.openrouter);
  if (id === 'orcarouter') return !!(c.orcarouter || k.orcarouter);
  if (id === 'mistral') return !!(c.mistral || k.mistral);
  if (id === 'gemini') return !!(c.gemini || k.google);
  if (id === 'qwen') return !!(c.qwen || k.qwen);
  if (id === 'openai') return !!(k.openai || c.openai);
  
  if (id === 'google') return !!(t(c.google) || t(k.google) || (serverPlaces !== undefined ? serverPlaces : hasServerKey('places')));
  if (id === 'aws') return !!(a && a.accessKey && a.secretKey);
  if (id === 'elevenlabs') return t(c.elevenKey);
  if (id === 'voice') return t(c.elevenKey) || t(c.openaiTtsKey);
  if (id === 'pollinations') return c.pollinationsEnabled === true;
  if (id === 'opencode') return c.opencodeOn === true && t(c.opencodeUrl);
  if (id === 'shopify') return !!(c.shopifyShop && c.shopifyToken && t(c.shopifyToken));
  if (id === 'woo') return !!(c.wooUrl && c.wooKey && c.wooSecret);
  if (id === 'iplogger') return t(c.iplogger);
  if (k[id] && String(k[id]).trim()) return true;
  if (c[id] && String(c[id]).trim()) return true;
  return false;
}

export function loadConnDraft(): Record<string, string> {
  const c = getConn() || {};
  const k= getAiKeys() || {};
  const a = getAws() || {};
  return {
openaiKey: k.openai || c.openai || '', customBaseUrl: c.customBaseUrl || '',
customModel: c.customModel || '', customKey: c.custom || '',
openRouterKey: c.openrouter || k.openrouter || '', orcaRouterKey: c.orcarouter || k.orcarouter || '',
mistralKey: c.mistral || k.mistral || '', geminiKey: c.gemini || k.google || '',
qwenKey: c.qwen || '', googleKey: c.google || '', hunterKey: c.hunter || '',
anymailKey: c.anymail || '', builtwithKey: c.builtwith || '', wappalyzerKey: c.wappalyzer || '',
clearbitKey: c.clearbit || '', apolloKey: c.apollo || '',
emailJsKey: c.emailJsKey || '', emailJsService: c.emailJsService || '', emailJsTemplate: c.emailJsTemplate || '',
emailUrl: c.emailUrl || '', waUrl: c.waUrl || '',
awsAccessKey: a.accessKey || '', awsSecretKey: a.secretKey || '', awsSessionToken: a.sessionToken || '',
awsRegion: a.region || 'eu-south-2',
tgBotToken: c.tgBotToken || '', tgChat: c.tgDefaultChat || '',
elevenKey: c.elevenKey || '', openaiTtsKey: c.openaiTtsKey || '',
  };
}

export function callConnGate(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (f) f(...args);
  } catch {
    /* noop */
  }
}

export function mistralBox(conn: Conn): MistralBoxState | null {
  const v = (conn as Record<string, unknown>).mistralCurated as MistralBoxState | null | undefined;
  if (!v || typeof v !== 'object') return null;
  if (v.loading === true || typeof v.error === 'string') return v;
  if (typeof v.okN === 'number' && Array.isArray(v.items)) return v;
  return null;
}

export function MistralBox({ state }: { state: MistralBoxState | null }): React.JSX.Element {
  if (!state) return <></>;
  if (state.loading === true) return <>Listando y sondeando cuotas…</>;
  if (typeof state.error === 'string') return <>{state.error}</>;
  return <MistralCurated okN={state.okN} quotaN={state.quotaN} total={state.total} raw={state.raw} eu={state.eu} items={state.items} />;
}

export function extProvidersViewState(v: unknown): { kind: 'cards'; cards: ProvCard[] } | { kind: 'fallback'; list: { keyId: string; company: string }[] } | { kind: 'error'; message: string } | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as { kind?: unknown; cards?: unknown; list?: unknown; message?: unknown };
  if (s.kind === 'cards' && Array.isArray(s.cards)) {
    return { kind: 'cards', cards: s.cards.filter((c): c is ProvCard => !!c && typeof c === 'object') };
  }
  if (s.kind === 'fallback' && Array.isArray(s.list)) {
    return { kind: 'fallback', list: s.list.filter((c): c is { keyId: string; company: string } => !!c && typeof c === 'object').map((c) => ({ keyId: String((c as { keyId?: unknown }).keyId ?? ''), company: String((c as { company?: unknown }).company ?? '') })) };
  }
  if (s.kind === 'error') return { kind: 'error', message: typeof s.message === 'string' ? s.message : '' };
  return null;
}
export function ExtProvidersGridView(): React.JSX.Element {
  const st = extProvidersViewState(useExtProvidersView());
  if (!st) return <></>;
  if (st.kind === 'cards') return <ProviderCards cards={st.cards} />;
  if (st.kind === 'fallback') return <ProviderFallback list={st.list} />;
  return <ProvidersError message={st.message} />;
}
