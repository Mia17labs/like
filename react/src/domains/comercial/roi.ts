import { svcById } from './svcatalog';

import { safeCatch } from '../../lib/utils';
export function _roiPack(id: string, fallbackSetup: number, fallbackMrr: number) {
    try {
        const s = (typeof svcById === 'function') ? svcById(id) : null;
        if (s)
            return [(s.setup != null ? s.setup : s[3]), (s.mrr != null ? s.mrr : s[4])];
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'app-config');
    }
    return [fallbackSetup, fallbackMrr];
}

export const ROI: Record<string, (string | number | null)[]> = { esencial: _roiPack('web-es', 690, 29), pro: _roiPack('web-pro', 1190, 49), premium: _roiPack('web-prem', 1890, 79) };
export const PUTER_PRIORITY = [
'puter-auto',
'openrouter:openrouter/free',
'openrouter:google/gemma-4-31b-it:free',
'openrouter:google/gemma-4-26b-a4b-it:free',
'openrouter:nvidia/nemotron-3.5-lightning:free',
'openrouter:nvidia/nemotron-3.5-super-vl:free',
'openrouter:nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
'openrouter:nvidia/nemotron-3-ultra-550b-a55b:free',
'openrouter:liquid/lfm-3-1.7b:free',
'openrouter:particle-ai/particle-1:free',
'openai:openai/gpt-6-luna', 'google:google/gemini-4-neon',
'anthropic:anthropic/claude-haiku-5-5', 'mistralai:mistralai/mistral-small-2603',
'mistralai:mistralai/mistral-large-4', 'openai:openai/gpt-6.2-sol',
'google:google/gemini-3.8-flash', 'anthropic:anthropic/claude-sonnet-5-6',
'infron:deepseek/deepseek-v4.1-flash-1214', 'infron:x-ai/grok-4.7'
];
