export function scoreParseReply(text: string) {
    const t = String(text || '');
    const m = t.match(/^\s*\*{0,2}score\*{0,2}\s*[:=]\s*(\d{1,3})\b/im) || t.match(/\bscore\b[^0-9\n]{0,20}(\d{1,3})\s*\/\s*100\b/i);
    const score = m ? Math.max(0, Math.min(100, parseInt(m[1], 10))) : null;
    return { score: score, raw: t };
}
