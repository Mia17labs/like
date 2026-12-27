
import { chatViaEdge, hasServerKey } from '../../lib/ai-edge';
import { provJson, sbOn } from '../../lib/prov-fetch';
import { fetchWithTimeout } from '../../lib/utils';
import { getConn } from '../../store/slices/conn';

import { SOCIAL_KEYS, type SocialKey } from './social-keys';
export { SOCIAL_KEYS, SOCIAL_NAME, type SocialKey } from './social-keys';

const HOSTS: Record<SocialKey, RegExp> = {
  instagram: /(^|\.)instagram\.com$/,
  facebook: /(^|\.)(facebook\.com|fb\.com)$/,
  tiktok: /(^|\.)tiktok\.com$/,
  linkedin: /(^|\.)linkedin\.com$/,
  x: /(^|\.)(x\.com|twitter\.com)$/,
  youtube: /(^|\.)(youtube\.com|youtu\.be)$/,
};
const GENERIC = /^\/(search|sharer|share|explore|hashtag|login|signup|watch|results|intent|home|p|reel|tags)?\/?$/i;

export function cleanSocialUrl(k: SocialKey, raw: unknown): string {
  const s = String(raw == null ? '' : raw).trim();
  if (!s || /^(null|n\/?d|none|-)$/i.test(s)) return '';
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s.replace(/^\/+/, ''));
  } catch {
    return '';
  }
  const host = u.hostname.toLowerCase().replace(/^(www|m|mobile)\./, '');
  if (!HOSTS[k].test(host)) return '';
  if (GENERIC.test(u.pathname) || /\/(sharer|search)\b/i.test(u.pathname)) return '';
  if (k === 'linkedin' && !/^\/(company|in|school)\/[^/]+/i.test(u.pathname)) return '';
  if (k === 'youtube' && host !== 'youtu.be' && !/^\/(@[^/]+|c\/[^/]+|channel\/[^/]+|user\/[^/]+)/i.test(u.pathname)) return '';
  return 'https://' + host + u.pathname.replace(/\/+$/, '');
}

export function parseSocialAnswer(text: string): Partial<Record<SocialKey, string>> {
  const out: Partial<Record<SocialKey, string>> = {};
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) return out;
  let j: unknown;
  try {
    j = JSON.parse(m[0]);
  } catch {
    return out;
  }
  if (!j || typeof j !== 'object') return out;
  const rec = j as Record<string, unknown>;
  for (const k of SOCIAL_KEYS) {
    const v = cleanSocialUrl(k, rec[k] ?? (k === 'x' ? rec.twitter : undefined));
    if (v) out[k] = v;
  }
  return out;
}

export interface SocialQuery { name: string; city?: string; country?: string; address?: string; website?: string; phone?: string }

export function socialPrompt(q: SocialQuery): { system: string; user: string } {
  const where = [q.address, q.city, q.country].filter(Boolean).join(', ');
  return {
    system: 'Eres un investigador que busca en la web. Responde SOLO con un objeto JSON. Si no encuentras un perfil oficial con certeza, pon null. Nunca inventes enlaces.',
    user:
      'Busca los perfiles oficiales en redes sociales de este negocio:\n' +
      'Nombre: ' + q.name + '\n' +
      (where ? 'Ubicación: ' + where + '\n' : '') +
      (q.website ? 'Web: ' + q.website + '\n' : '') +
      (q.phone ? 'Teléfono: ' + q.phone + '\n' : '') +
      'Devuelve exactamente: {"instagram": url|null, "facebook": url|null, "tiktok": url|null, "linkedin": url|null, "x": url|null, "youtube": url|null}',
  };
}

export interface SocialResult { links: Partial<Record<SocialKey, string>>; model: string; provider: string; sources: string[] }

export function respModel(v: unknown, fallback: string): string {
  const s = String(v == null ? '' : v).trim();
  return s || fallback;
}

export function socialAiNote(ai: { model?: string; provider?: string; at?: number; sources?: string[] } | undefined): string {
  if (!ai || typeof ai !== 'object' || Array.isArray(ai)) return '';
  const prov = String(ai.provider || '').trim();
  const mod = String(ai.model || '').trim();
  if (!prov && !mod) return '';
  const when = ai.at ? new Date(ai.at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : '';
  const src = Array.isArray(ai.sources) && ai.sources.length ? ' · ' + ai.sources.length + (ai.sources.length === 1 ? ' fuente' : ' fuentes') : '';
  return 'IA · ' + (prov || 'IA') + ' · ' + (mod ? 'modelo ' + mod : 'modelo N/D') + (when ? ' · ' + when : '') + src + ' · verifica antes de usar';
}

function srcList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => (typeof x === 'string' ? x : x && typeof x === 'object' ? String((x as { url?: unknown }).url || '') : '')).filter((x) => /^https?:\/\//.test(x)).slice(0, 8);
}

type ChatJson = { choices?: Array<{ message?: { content?: unknown } }>; citations?: unknown; search_results?: unknown; model?: unknown };

export async function findSocialsAi(q: SocialQuery): Promise<SocialResult> {
  const { system, user } = socialPrompt(q);
  const messages = [{ role: 'system', content: system }, { role: 'user', content: user }];
  if (sbOn()) {
    if (hasServerKey('perplexity')) {
      const d = (await provJson({ provider: 'perplexity', method: 'POST', path: '/chat/completions', data: { model: 'sonar', messages, temperature: 0, max_tokens: 500 } })) as ChatJson | null;
      const text = String(d?.choices?.[0]?.message?.content ?? '');
      
      return { links: parseSocialAnswer(text), model: respModel(d?.model, 'sonar'), provider: 'Perplexity', sources: srcList(d?.citations ?? d?.search_results) };
    }
    if (hasServerKey('openrouter')) {
      const text = await chatViaEdge('openrouter', 'perplexity/sonar', system, [{ role: 'user', content: user }], 500, 0);
      return { links: parseSocialAnswer(text), model: 'perplexity/sonar', provider: 'OpenRouter', sources: [] };
    }
    if (hasServerKey('google')) {
      const d = (await provJson({
        provider: 'google',
        method: 'POST',
        path: '/v1beta/models/gemini-4-neon:generateContent',
        data: { system_instruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0, maxOutputTokens: 600 } },
      })) as { candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> }; groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string } }> } }>; modelVersion?: unknown } | null;
      const cand = d?.candidates?.[0];
      const text = (cand?.content?.parts || []).map((p) => String(p.text ?? '')).join('');
      const sources = (cand?.groundingMetadata?.groundingChunks || []).map((c) => String(c.web?.uri || '')).filter(Boolean).slice(0, 8);
      return { links: parseSocialAnswer(text), model: respModel(d?.modelVersion, 'gemini-4-neon') + ' + Google Search', provider: 'Google', sources };
    }
    throw new Error('sin-motor');
  }
  const orKey = String(getConn().openrouter || '').trim();
  if (!orKey) throw new Error('sin-motor');
  const r = await fetchWithTimeout('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + orKey },
    body: JSON.stringify({ model: 'perplexity/sonar', messages, temperature: 0, max_tokens: 500 }),
  }, 60000);
  const d = (await r.json().catch(() => null)) as ChatJson | null;
  if (!r.ok) throw new Error('OpenRouter HTTP ' + r.status);
  return { links: parseSocialAnswer(String(d?.choices?.[0]?.message?.content ?? '')), model: respModel(d?.model, 'perplexity/sonar'), provider: 'OpenRouter', sources: srcList(d?.citations) };
}
