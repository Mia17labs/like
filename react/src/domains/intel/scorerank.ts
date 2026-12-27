import { isBizAnalysisModel } from '../genera/models';
import type { AipRow } from '../../store/types';
export function scoreAnalysisRank(p: unknown[]) {

    const s = isBizAnalysisModel(p as AipRow);
    const id = String(p[0] || '').toLowerCase();
    if (s >= 3)
        return 4;
    if (/claude|gpt-6|gpt-5\.6|gemini-4|gemini-3\.8-flash|grok-4\.[567]|qwen3|deepseek.*(r1|v4-pro)/.test(id))
        return 3;
    if (s === 2)
        return 3;
    if (s === 1)
        return 2;
    if (/free|:free|flash|mini|nano|tiny|haiku/.test(id))
        return 1;
    return 0;
}
