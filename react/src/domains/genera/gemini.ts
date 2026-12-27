export const GEMINI_FREE_PREF = [
'gemini-4-neon', 'gemini-4-hydrogen', 'gemini-4-carbon', 'gemini-helium',
'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.1-pro-preview',
'gemini-3-flash-preview',
'gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-image', 'gemini-3.1-flash-lite-image', 'gemini-3-pro-image'
];
export const GEMINI_IMAGE_FREE = [
'gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-image', 'gemini-3.1-flash-lite-image',
'gemini-3-pro-image', 'gemini-2.5-flash-image'
];
export function geminiDisplayName(m: { name?: string | number; displayName?: string }) {
    const id = String(m.name || '').replace(/^models\//, '');
    const n = m.displayName || id;
    return String(n).replace(/^models\//, '');
}
export interface GeminiModelRef {
name?: string | number;
supportedGenerationMethods?: string[];
supported_generation_methods?: string[];
}
export function geminiIsTextChatModel(m: GeminiModelRef | string) {
    const id = String((typeof m === 'string' ? m : m.name) || '').replace(/^models\//, '').toLowerCase();
    if (!id)
        return false;

    if (/embed|aqa|imagen|image|vision|video|tts|audio|speech|robotics|veo|lyria|banana|omni|live|translate|computer-use|antigravity|deep-research/i.test(id))
        return false;
    if (/gemini-.*-image|pro-image|flash-image|native-audio/.test(id))
        return false;
    const methods = (typeof m === 'string' ? [] : (m.supportedGenerationMethods || m.supported_generation_methods)) || [];
    if (methods.length && !methods.some(function (x) {
        return String(x).toLowerCase() === 'generatecontent';
    }))
        return false;

    if (!/gemini/i.test(id))
        return false;
    return true;
}
export function geminiFreeRank(id: string) {
    const clean = String(id || '').replace(/^models\//, '');
    const i = GEMINI_FREE_PREF.indexOf(clean);
    if (i >= 0)
        return i;

    if (/flash-lite/i.test(clean))
        return 40;
    if (/flash-image|banana/i.test(clean))
        return 45;
    if (/flash/i.test(clean) && !/pro/i.test(clean))
        return 50;
    return 100;
}
export function geminiIsFreeTierId(id: string) {
    const clean = String(id || '').replace(/^models\//, '').toLowerCase();
    if (geminiFreeRank(clean) < 100)
        return true;
    if (/flash|lite|gemma|banana|nano/i.test(clean))
        return true;
    if (GEMINI_IMAGE_FREE.indexOf(clean) >= 0)
        return true;
    return false;
}
