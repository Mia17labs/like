export function mistralIsChatty(id: string) {
    const s = String(id || '').toLowerCase();
    if (/embed|moderat|ocr|transcri|tts|voxtral|whisper|rerank|classifier/i.test(s))
        return false;
    if (/pixtral|vision/i.test(s))
        return true; 
    return /mistral|ministral|codestral|mixtral|magistral|devstral|open-mistral|open-mixtral/i.test(s);
}
export function mistralPreferId(a: string, b: string) {

    const al = /latest$/i.test(a), bl = /latest$/i.test(b);
    if (al && !bl)
        return -1;
    if (bl && !al)
        return 1;
    return a.length - b.length;
}
export function mistralDedupeList(ids: string[]) {
    const groups: Record<string, string[]> = {};
ids.forEach(function (id) {
        const key = String(id).toLowerCase()
            .replace(/-latest$/, '')
            .replace(/-\d{4}(-\d{2})?$/, '')
            .replace(/-\d{2}\d{2}$/, '');
        if (!groups[key])
groups[key] = [];
groups[key].push(id);
    });
    const out: string[] = [];
Object.keys(groups).forEach(function (k) {
        const arr = groups[k].slice().sort(mistralPreferId);
out.push(arr[0]);
    });
    return out;
}
export function mistralPriorityScore(id: string) {
    const s = String(id).toLowerCase();
    if (/small-latest|ministral-8b|codestral-latest|medium-latest/.test(s))
        return 0;
    if (/small|ministral|nemo|codestral/.test(s))
        return 1;
    if (/medium|large-latest/.test(s))
        return 2;
    if (/large|magistral|pixtral/.test(s))
        return 3;
    return 4;
}
