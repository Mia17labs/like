import { PROVIDER_LABELS } from '../sistema/brands';
import type { AipRow } from '../../store/types';

import type { AipRowStored } from '../../core/catalog';

interface _CostBag { input?: unknown; output?: unknown; prompt_tokens?: unknown; completion_tokens?: unknown; prompt?: unknown; completion?: unknown; currency?: unknown }
interface _PuterCost { cost?: _CostBag; costs?: _CostBag; costs_currency?: string; name?: string; provider?: string; company?: string }
interface _PuterCaps { modalities?: { input?: string[]; output?: string[] }; id?: string; name?: string }
interface _PuterCo { provider?: string; company?: string }

import { getMpickFilters, setMpickFilters } from '../../store/slices/mpickUi';
function _mpickUid(root?: HTMLElement | null): string {
    try {
        return (root && root.dataset && root.dataset.mpick) || 'x';
    } catch {
        return 'x';
    }
}
function _mpickKey(key?: string): 'work' | 'tier' | 'brand' | null {
    return key === 'work' || key === 'tier' || key === 'brand' ? key : null;
}
export function getMultiVals(root?: HTMLElement | null, key?: string): string[] {
    if (!root) return [];
    const k = _mpickKey(key);
    if (!k) return [];
    return getMpickFilters(_mpickUid(root))[k];
}
export function setMultiVals(root?: HTMLElement | null, key?: string, arr?: string[]): void {
    if (!root) return;
    const k = _mpickKey(key);
    if (!k) return;
setMpickFilters(_mpickUid(root), k, arr || []);
}
export function toggleMultiVal(root?: HTMLElement | null, key?: string, val?: string): void {
    if (!root) return;
    const k = _mpickKey(key);
    if (!k) return;
    const v = val as string;
    if (v === 'all') {
setMultiVals(root, key, []);
        if (key === 'work')
setMultiVals(root, 'brand', []);
        return;
    }
    const a = getMultiVals(root, key);
    const i = a.indexOf(v);
    if (i >= 0)
a.splice(i, 1);
    else
a.push(v);
setMultiVals(root, key, a);
    if (key !== 'brand' && a.length) {
        /* */
    }
}
export function tierRank(t?: string): number {
    return t === 'free' ? 0 : t === 'limited' ? 1 : t === 'userpays' ? 2 : 3;
}
export function companySortKey(c?: string): string {
    const s = c as string;
    if (/^Puter · Recomendados/.test(s))
        return '0';
    if (/^Puter · Free/.test(s))
        return '1';
    if (/^Puter · Limitados/.test(s))
        return '2';
    if (/^Puter · Cheap/.test(s))
        return '3';
    if (/^Puter/.test(s))
        return '4';
    if (/^OpenRouter · Free/.test(s))
        return '5';
    return '9' + s;
}
export function cleanModelTitle(label?: unknown): string {
    return String(label || '')
        .replace(/^Puter\s*·\s*/i, '')
        .replace(/^OpenRouter\s*·\s*/i, '')
        .replace(/\s*·\s*GRATIS$/i, '')
        .replace(/\s*·\s*LIMITADO$/i, '')
        .replace(/\s*\(OpenRouter\)/i, '')
        .replace(/\s*\(Infron\)/i, '')
        .replace(/,\s*OpenCode Go\s*$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
}
export function shortModelTitle(p?: AipRow): string {
    const t = cleanModelTitle(p && (p[3] || p[0]));
    const brand = extractBrand(p && p[2]);
    const re = new RegExp('^' + brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:·-]\\s*', 'i');
    return t.replace(re, '').trim() || t;
}
export function isBizAnalysisModel(p?: AipRow): number {
    const id= String((p && p[0]) || '').toLowerCase();
    const name= String((p && p[3]) || '').toLowerCase();
    const h = id + ' ' + name;
    if (/puter-auto|openrouter\/free|openrouter\/auto/.test(h))
        return 3;
    if (/gemini-4|gemini-helium|gemini-3\.8-flash|gemini-2\.0-flash(?!-image)|gemini-2\.5-flash(?!-image)|gemini-flash|gemini-2\.5-pro|gemini-3\.1-pro/.test(h))
        return 2;
    if (/claude-sonnet|claude-opus|gpt-4o|gpt-6|gpt-5(?!.*nano)|qwen3|deepseek.*(r1|v4)|grok-3|grok-4/.test(h))
        return 2;
    if (/flash|sonnet|pro|reason|opus|haiku/.test(h) && !/image|embed|tts|veo/.test(h))
        return 1;
    return 0;
}
export function modelBrandOf(p?: AipRow): string {
    return extractBrand(p && p[2]) || 'Otros';
}
export function modelSeriesOf(p?: AipRow): string {
    const id= String((p && p[0]) || '').toLowerCase();
    const name= String((p && p[3]) || '').toLowerCase();
    const h = id + ' ' + name;

    if (/claude.*opus|opus-/.test(h))
        return 'Opus';
    if (/claude.*sonnet|sonnet-/.test(h))
        return 'Sonnet';
    if (/claude.*haiku|haiku-/.test(h))
        return 'Haiku';
    if (/claude.*fable|fable/.test(h))
        return 'Fable';

    if (/gpt-6\.3|gpt-6-3/.test(h))
        return 'GPT-6.3';
    if (/gpt-6\.2|gpt-6-2/.test(h))
        return 'GPT-6.2';
    if (/gpt-6\.1|gpt-6-1/.test(h))
        return 'GPT-6.1';
    if (/gpt-6|gpt-luna|gpt-sol/.test(h))
        return 'GPT-6';
    if (/gpt-5\.4|gpt-5-4/.test(h))
        return 'GPT-5.4';
    if (/gpt-5\.1|gpt-5-1/.test(h))
        return 'GPT-5.1';
    if (/gpt-5|fable-5/.test(h))
        return 'GPT-5';
    if (/gpt-4o|gpt-4\.1|gpt-4/.test(h))
        return 'GPT-4';
    if (/\bo3\b|\bo4\b|o1-/.test(h))
        return 'o-series';

    if (/gemini-4|gemini-helium|gemini 4/.test(h))
        return 'Gemini 4';
    if (/gemini-3|gemini 3/.test(h))
        return 'Gemini 3';
    if (/gemini-2\.5|gemini 2\.5|gemini-2-5/.test(h))
        return 'Gemini 2.5';
    if (/gemini-2\.0|gemini 2\.0|gemini-2-0/.test(h))
        return 'Gemini 2.0';
    if (/gemma-4|gemma 4/.test(h))
        return 'Gemma 4';
    if (/gemma-3|gemma 3/.test(h))
        return 'Gemma 3';
    if (/gemma/.test(h))
        return 'Gemma';

    if (/deepseek.*r1|reasoner|r1-/.test(h))
        return 'Reasoner';
    if (/deepseek.*v4\.1|v4-1|deepseek-flash/.test(h))
        return 'V4.1';
    if (/deepseek.*v4|v4-/.test(h))
        return 'V4';
    if (/deepseek/.test(h))
        return 'Chat';
    if (/qwen3\.|qwen-3|qwen 3/.test(h))
        return 'Qwen 3';
    if (/qwen2|qwen-2/.test(h))
        return 'Qwen 2.5';
    if (/qwen/.test(h))
        return 'Qwen';
    if (/grok-4\.7|grok 4\.7/.test(h))
        return 'Grok 4.7';
    if (/grok-4|grok 4/.test(h))
        return 'Grok 4';
    if (/grok-3|grok 3/.test(h))
        return 'Grok 3';
    if (/llama-4|llama 4/.test(h))
        return 'Llama 4';
    if (/llama-3|llama 3/.test(h))
        return 'Llama 3';
    if (/mistral|mixtral|codestral|magistral|pixtral/.test(h))
        return 'Mistral';
    if (/muse-/.test(h))
        return 'Muse';
    if (/nemotron|nova-/.test(h))
        return 'NVIDIA / Nova';
    if (/command|north-mini|cohere/.test(h))
        return 'Cohere';
    if (/glm-5|glm 5/.test(h))
        return 'GLM-5';
    if (/glm-4|glm 4/.test(h))
        return 'GLM-4';
    if (/sonar|perplexity/.test(h))
        return 'Sonar';
    if (/nano.?banana|imagen|flash-image|pro-image|image-preview/.test(h))
        return 'Imagen';
    if (/veo-/.test(h))
        return 'Veo';
    if (/lyria|tts|audio/.test(h))
        return 'Audio';
    if (/embed/.test(h))
        return 'Embeddings';
    if (/computer-use|antigravity|deep.research/.test(h))
        return 'Agents';
    if (/puter-auto|openrouter\/free|openrouter\/auto/.test(h))
        return 'Recomendados';
    return 'Otros';
}
export function modelWorkRoles(p?: AipRow): string[] {
    const id= String((p && p[0]) || '').toLowerCase();
    const name= String((p && p[3]) || '').toLowerCase();
    const h = id + ' ' + name;
    const roles: string[] = [];
    if (typeof isBizAnalysisModel === 'function' && isBizAnalysisModel(p) >= 1)
roles.push('biz');
    if (/coder|codestral|code|devstral|kat-coder|north-mini-code/.test(h))
roles.push('code');
    if (/claude|gpt-6|gpt-5|gpt-4o|gemini|qwen|deepseek|sonnet|opus|grok|llama|mistral|glm|fable|muse/.test(h)) {
        if (/html|web|frontend|ui|design|landing/.test(h) || /claude|gpt-6|gpt-5|gemini|qwen3|sonnet|opus/.test(h))
roles.push('web');
    }
    if (/agent|tool|function|computer-use|browser/.test(h) || /claude|gpt-6|gpt-5|sonnet|opus|gemini-(2\.5-pro|4)|qwen3/.test(h))
roles.push('agent');
    if (/reason|o3|o4|r1|thinking|opus|deepseek-reasoner|magistral/.test(h))
roles.push('reason');
    if (/nano|mini|flash|haiku|turbo|small|lite|chat|copy|gemma|nemotron.*nano/.test(h))
roles.push('chat');
    if (typeof isImageModel === 'function' ? isImageModel(p) : /image|imagen|banana|txt2img|flux|sdxl|dall-e|pollinations|seedream|gpt-image|vision|pixtral/i.test(h)) {
roles.push('image');
    }
    if (typeof isVideoModel === 'function' ? isVideoModel(p) : /sora|veo|seedance|runway|video/i.test(h)) {
roles.push('video');
    }
    else if (/vision|pixtral|gpt-4o|claude-sonnet|gemini-2|gemini-4|gemini-flash|llava/i.test(h) && !/tts|embed/.test(h)) {

roles.push('image');
    }
    if (!roles.length)
roles.push('chat', 'web');
    return roles;
}
export function modelWorkScore(p?: AipRow, role?: string): number {
    if (!role || role === 'all')
        return 0;
    const roles = modelWorkRoles(p);
    const id= String((p && p[0]) || '').toLowerCase();
    let s = roles.indexOf(role) >= 0 ? 10 : 0;
    if (role === 'biz') {
s += isBizAnalysisModel(p) * 8;
        if (/puter-auto|openrouter\/free/.test(id))
s += 12;
    }
    if (role === 'web') {
        if (/claude-sonnet|claude-opus|gpt-6|gpt-5(?!.*nano)|gemini-(2\.5-pro|3\.1-pro|4)|qwen3/.test(id))
s += 5;
    }
    if (role === 'code') {
        if (/coder|codestral|deepseek|qwen.*coder|gpt-6|gpt-5|claude/.test(id))
s += 5;
    }
    if (role === 'agent') {
        if (/claude|gpt-6|gpt-5|sonnet|opus|gemini/.test(id))
s += 5;
    }
    if (role === 'reason') {
        if (/o3|o4|r1|opus|reason|thinking/.test(id))
s += 6;
    }
    if (role === 'chat') {
        if (/nano|mini|flash|haiku|turbo|gemma|free/.test(id))
s += 4;
    }
    if (role === 'video') {
        if (typeof isVideoModel === 'function' && isVideoModel(p))
s += 12;
        if (/sora|veo|seedance|runway/i.test(id))
s += 8;
    }
    if (role === 'image') {
        if (typeof isImageModel === 'function' && isImageModel(p))
s += 12;
        if (/flux|dall-e|gpt-image|imagen|seedream|pollinations|banana|vision|pixtral/i.test(id))
s += 6;
    }
    return s;
}

export function splitWorkFilter(workFilter?: unknown): string[] {
    if (!workFilter || workFilter === 'all')
        return [];
    return String(workFilter).split(',').filter(Boolean);
}
export function workFilterHas(workFilter?: unknown, role?: string): boolean {
    return splitWorkFilter(workFilter).indexOf(role ?? '') >= 0;
}
export function modelWorkScoreAny(p?: AipRow, workFilter?: unknown): number {
    const parts = splitWorkFilter(workFilter);
    if (!parts.length)
        return 0;
    let best = 0;
    for (let i = 0; i < parts.length; i++) {
        const s = modelWorkScore(p, parts[i]) || 0;
        if (s > best)
best = s;
    }
    return best;
}
export function modelProviderKey(p?: AipRow): string {
    return String((p && p[1]) || 'other').toLowerCase();
}
export function modelLineOf(p?: AipRow): string | null {
    const id= String((p && p[0]) || '').toLowerCase();
    const name= String((p && p[3]) || '').toLowerCase();
    const h = id + ' ' + name;
    if (/claude|anthropic/.test(h))
        return 'Claude';
    if (/\bgpt-|fable-|gpt-luna|gpt-sol|dall|o3\b|o4\b|o1-/.test(h) || /openai/.test(id.split('/')[0] || ''))
        return 'GPT';
    if (/gemini|veo-|lyria|imagen|flash-image/.test(h))
        return 'Gemini';
    if (/gemma/.test(h))
        return 'Gemma';
    if (/deepseek/.test(h))
        return 'DeepSeek';
    if (/qwen/.test(h))
        return 'Qwen';
    if (/grok/.test(h))
        return 'Grok';
    if (/llama/.test(h))
        return 'Llama';
    if (/mistral|mixtral|codestral|magistral|pixtral/.test(h))
        return 'Mistral';
    if (/muse-/.test(h))
        return 'Muse';
    if (/nemotron|nova-/.test(h))
        return 'NVIDIA';
    if (/command|north-mini|cohere/.test(h))
        return 'Cohere';
    if (/glm-/.test(h))
        return 'GLM';
    if (/sonar|perplexity/.test(h))
        return 'Sonar';
    if (/puter-auto|openrouter\/free|openrouter\/auto/.test(h))
        return 'Recomendados';
    if (/flux|sdxl|stable-diffusion|dall-e|txt2img/.test(h))
        return 'Image';
    if (/embed/.test(h))
        return 'Embeddings';
    return null; 
}
export function tierMeta(tier?: string): { cls: string; label: string } {
    if (tier === 'free')
        return {
cls: 'free',
label: 'Free'
        };
    if (tier === 'limited')
        return {
cls: 'lim',
label: 'Limited'
        };
    if (tier === 'userpays')
        return {
cls: 'pay',
label: 'User-pays'
        };
    return {
cls: 'paid',
label: 'API key'
    };
}
export function channelLabel(p?: AipRow): string {
    if (p && p[1] === 'puter')
        return 'vía Puter';
    if (p && p[1] === 'openrouter')
        return 'OpenRouter';
    if (p && p[1] === 'orcarouter')
        return 'OrcaRouter';
    if (p && p[1] === 'bedrock')
        return 'AWS Bedrock';
    return ((p && p[1]) || '') as string;
}
export function isChatCapableModel(m?: _PuterCaps): boolean {
    if (!m)
        return false;
    const mods = m.modalities || {};
    const out = mods.output || [];
    const _inp = mods.input || []; 
    void _inp; 
    if (out.length && out.indexOf('text') < 0)
        return false;
    const id = (m.id || '') + (m.name || '');
    if (/txt2img|txt2vid|tts|speech|image-only|flux|stable-diffusion|lyria|whisper/i.test(id))
        return false;
    return true;
}
export function classifyPuterModel(m?: _PuterCost, id?: string): string {
    const { rawIn, rawOut } = modelCostNums(m);
    const name = (m && (m.name || id) || id || '') + '';
    const isFreeSuffix = /:free\b/i.test(String(id)) || /\bfree\b/i.test(name);
    const zeroCost = (rawIn === 0 && rawOut === 0);
    const isLimited = /\blimit/i.test(name) || /\blimit/i.test(String(id)) || isFreeSuffix;
    if (isFreeSuffix || /orcarouter\/free|-free$/i.test(String(id)) || (zeroCost && (/openrouter/i.test(String(id)) || /orcarouter/i.test(String(id)) || /infron/i.test(String(id)))))
        return 'free';
    if (isLimited)
        return 'limited';
    if (zeroCost)
        return 'userpays';
    if (rawIn <= 30 && rawOut <= 80)
        return 'userpays';
    return 'userpays';
}
export function puterCompanyLabel(m?: _PuterCo, tier?: string): string {
    const prov = (m && (m.provider || m.company || '')) || '';
    const map: Record<string, string> = {
openai: 'OpenAI',
anthropic: 'Anthropic',
claude: 'Anthropic',
google: 'Google',
gemini: 'Google',
xai: 'xAI',
'x-ai': 'xAI',
deepseek: 'DeepSeek',
mistral: 'Mistral',
meta: 'Meta',
'meta-llama': 'Meta',
qwen: 'Qwen',
alibaba: 'Qwen',
openrouter: 'OpenRouter',
orcarouter: 'OrcaRouter',
infron: 'OpenRouter',
cohere: 'Cohere',
perplexity: 'Perplexity',
together: 'Together',
'together-ai': 'Together',
zai: 'Z.ai',
z: 'Z.ai',
'z-ai': 'Z.ai',
nvidia: 'NVIDIA',
amazon: 'Amazon',
bedrock: 'AWS'
    };
    let brand = 'Puter';
    const low= String(prov).toLowerCase();
    if (map[low])
brand = map[low];
    else if (low)
brand = prov.charAt(0).toUpperCase() + prov.slice(1);
    const tierTag = tier === 'free' ? 'Free' : (tier === 'limited' ? 'Limitados' : 'User-Pays');
    return 'Puter · ' + brand + ' · ' + tierTag;
}
export function modelCostNums(m?: _PuterCost | null): { cin: number; cout: number; rawIn: number; rawOut: number } {

    const cost = ((m as _PuterCost).cost || (m as _PuterCost).costs) || {};
    const cin = cost.input != null ? Number(cost.input) : (cost.prompt_tokens != null ? Number(cost.prompt_tokens) : (cost.prompt != null ? Number(cost.prompt) : 0));
    const cout = cost.output != null ? Number(cost.output) : (cost.completion_tokens != null ? Number(cost.completion_tokens) : (cost.completion != null ? Number(cost.completion) : 0));

    const scale = ((m as _PuterCost).costs_currency === 'usd-cents' || cost.currency === 'usd-cents') ? 100 : 1;
    return {
cin: (cin || 0) / scale,
cout: (cout || 0) / scale,
rawIn: cin || 0,
rawOut: cout || 0
    };
}
export function isMediaModel(p?: AipRow): boolean {
    if (!p)
        return false;
    const id= String(p[0] || '').toLowerCase();
    const lab= String(p[3] || '').toLowerCase();
    const h = id + ' ' + lab;

    if (/gpt|claude|gemini|llama|qwen|deepseek|mistral|mixtral|command|grok|phi|nemotron|r1|sonnet|opus|haiku|flash|coder|instruct/i.test(h)
&& !/txt2img|txt2vid|dall-?e|flux|sdxl|stable-diffusion|sora|veo-|runway|kling|image-gen|seedream|pollinations|midjourney/i.test(h)) {
        return false;
    }
    return /txt2img|txt2vid|imagen|veo-|lyria|banana|tts|nano.?banana|flux|sdxl|stable-diffusion|dall-?e|dalle|midjourney|pollinations|seedream|grok-imagine|gpt-image|sora|runway|kling/i.test(h);
}
export function isImageModel(p?: AipRow | AipRowStored): boolean {
    const h = String((p && p[0]) || '') + ' ' + String((p && p[3]) || '');
    return /image|imagen|banana|txt2img|flux|sdxl|stable-diffusion|dall-e|dalle|pollinations|seedream|grok-imagine|gpt-image|stable-image|midjourney|nano-banana/i.test(h) && !/veo|sora|seedance|video/i.test(h);
}
export function isVideoModel(p?: AipRow | AipRowStored): boolean {
    const h = String((p && p[0]) || '') + ' ' + String((p && p[3]) || '');
    return /veo|sora|seedance|runway|txt2vid|kling|video/i.test(h);
}
export function extractBrand(companyLabel?: unknown): string {
    const s= String(companyLabel || "");
    if (/^Puter · /.test(s)) {
        const parts = s.split(" · ");
        return parts[1] || "Puter";
    }
    if (/^OpenRouter/.test(s))
        return "OpenRouter";
    if (/^AWS/.test(s))
        return "AWS";
    return s.split(" · ")[0] || s;
}
export function modelProviderLabel(p?: AipRow): string {
    const k = modelProviderKey(p);
    return PROVIDER_LABELS[k] || ((p && p[2]) ? String(p[2]).split(' · ')[0] : k) || 'Other';
}
export function modelFamilyBrand(p?: AipRow | null): string {
    if (!p)
        return 'Otros';
    const id= String(p[0] || '').toLowerCase();
    const lab= String(p[3] || '').toLowerCase();
    const h = id + ' ' + lab;
    const org = id.indexOf('/') >= 0 ? id.split('/')[0] : '';
    if (/anthropic|claude/.test(org) || /claude|anthropic/.test(h))
        return 'Anthropic';
    if (/openai|gpt-oss|dall-e|dalle|gpt-/.test(org) || /\bgpt-|dall|openai/.test(h))
        return 'OpenAI';
    if (/google|gemma|gemini/.test(org) || /gemini|gemma|veo|lyria/.test(h))
        return 'Google';
    if (/meta-llama|meta|llama/.test(org) || /\bllama\b/.test(h))
        return 'Meta';
    if (/qwen/.test(org) || /qwen/.test(h))
        return 'Qwen';
    if (/deepseek/.test(org) || /deepseek/.test(h))
        return 'DeepSeek';
    if (/mistral|mixtral|codestral|magistral|pixtral/.test(org + h))
        return 'Mistral';
    if (/x-ai|xai|grok/.test(org) || /grok/.test(h))
        return 'xAI';
    if (/nvidia|nemotron/.test(org + h))
        return 'NVIDIA';
    if (/cohere|north-/.test(org + h))
        return 'Cohere';
    if (/black-forest|flux|stability|sdxl/.test(org + h))
        return 'Image labs';
    if (/poolside|laguna/.test(org + h))
        return 'Poolside';
    if (/puter/.test(org) || modelProviderKey(p) === 'puter') {
        if (/claude/.test(h))
            return 'Anthropic';
        if (/gpt|openai/.test(h))
            return 'OpenAI';
        if (/gemini|gemma/.test(h))
            return 'Google';
        return 'Puter';
    }
    const b = modelBrandOf(p);
    if (b && b !== 'OpenRouter' && b !== 'Puter')
        return b;
    return org ? org.replace(/-/g, ' ').replace(/\b\w/g, function (c: string) {
        return c.toUpperCase();
    }) : 'Otros';
}
