type MultimodalPart = string | { text?: string; content?: string };
export function extractHtmlFromResponse(text: string | MultimodalPart[] | null) {
    if (text == null)
        return null;
    let s = String(text).trim();
    if (!s)
        return null;

    if (Array.isArray(text)) {
s = text.map(function (p) {
            if (typeof p === 'string')
                return p;
            return (p && (p.text || p.content || '')) || '';
        }).join('\n').trim();
    }

    const fenceRe = /```(?:html|HTML|htm)?\s*([\s\S]*?)```/g;
    const fm = fenceRe.exec(s);
    if (fm && fm[1] && fm[1].length > 80)
s = fm[1].trim();

    if (s.length < 1200 && /no (puedo|puedo generar|es posible)|cannot (generate|create|output)|as an ai|i'm unable|i am unable|no puedo ayud/i.test(s) && !/<html|<body|<div/i.test(s)) {
        return null;
    }

    if (/<!DOCTYPE/i.test(s)) {
        const d = s.search(/<!DOCTYPE/i);
s = s.slice(d);
        const endDo = s.toLowerCase().lastIndexOf('</html>');
        if (endDo >= 0)
            return s.slice(0, endDo + 7).trim();

        if (s.length > 200)
            return s + (/<\/html>/i.test(s) ? '' : '</html>');
        return s.trim();
    }

    if (/<html[\s>]/i.test(s)) {
        const m = s.match(/<html[\s\S]*?<\/html>/i);
        if (m)
            return m[0].trim();
        const start = s.search(/<html/i);
        if (start >= 0 && s.length - start > 200) {
            return s.slice(start) + (/<\/html>/i.test(s.slice(start)) ? '' : '</html>');
        }
    }

    if (/<(?:head|body|header|main|section|style|div|nav)[\s>]/i.test(s) && s.length > 120) {
        if (!/<html/i.test(s)) {
            return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Web</title></head><body>' + s + '</body></html>';
        }
        return s.trim();
    }

    if (/^\s*</.test(s) && s.length > 120)
        return s.trim();

    const tagHit = s.search(/<(?:style|div|section|header|main)[\s>]/i);
    if (tagHit >= 0 && s.length - tagHit > 200) {
        const frag = s.slice(tagHit);
        return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Web</title></head><body>' + frag + '</body></html>';
    }
    return null;
}
