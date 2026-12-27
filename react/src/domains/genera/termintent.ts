export function termWantsVideoGen(text: string) {
    const t = String(text || '');
    return /genera(r)?\s+(un\s+)?v[ií]deo|crea(r)?\s+(un\s+)?v[ií]deo|haz(me)?\s+(un\s+)?v[ií]deo|generate\s+(a\s+)?video|create\s+(a\s+)?video|sora\b|seedance|txt2vid|text.?to.?video/i.test(t);
}
export function termWantsImageGen(text: string) {
    const t = String(text || '');
    return /genera(r)?\s+(una?\s+)?(imagen|foto|dibujo|ilustraci[oó]n)|crea(r)?\s+(una?\s+)?(imagen|foto|dibujo)|dibuja|haz(me)?\s+(una?\s+)?(imagen|foto)|pintame|piname|generate\s+(an?\s+)?image|create\s+(an?\s+)?image|draw\s+(me\s+)?(a\s+)?|txt2img|text.?to.?image|imagen de\b|foto de\b|make\s+(me\s+)?(an?\s+)?image/i.test(t);
}
