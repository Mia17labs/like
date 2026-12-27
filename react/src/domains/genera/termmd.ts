import { safeUrl, esc as escDirect } from '../../lib/dom';
export function termEsc(s?: unknown) {
    return escDirect(s ? s : '');
}
export function extractArtifact(text: string) {
    const fenced = text.match(/```(?:html|css|js|javascript|tsx?|python|json|xml)?\s*([\s\S]+?)```/i);
    if (fenced) {
        const lang = (text.match(/```(\w+)/) || [])[1] || 'code';
        return {
lang: lang,
code: fenced[1].trim(),
isHtml: /html|xml/i.test(lang) || /<html[\s>]/i.test(fenced[1]) || /<!DOCTYPE/i.test(fenced[1])
        };
    }
    if (/<!DOCTYPE html|<html[\s>]/i.test(text)) {
        const m = text.match(/(<!DOCTYPE[\s\S]+<\/html>|<html[\s\S]+<\/html>)/i);
        if (m)
            return {
lang: 'html',
code: m[1].trim(),
isHtml: true
            };
    }
    return null;
}
export function formatTermRich(raw: string) {
    const lines = String(raw || '').split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
        const line = lines[i];

        const im = line.match(/^!\[([^\]]*)\]\((https?:[^)\s]+)\)\s*$/);
        if (im) {
            const safe = (typeof safeUrl === 'function' ? safeUrl(String(im[2]).replace(/"/g, '')) : String(im[2]).replace(/"/g, '')) || '';
            if (/\.(mp4|webm|mov)(\?|$)/i.test(safe) || /video/i.test(im[1] || '')) {
out.push('<video class="term-gen-vid" src="' + safe + '" controls playsinline preload="metadata"></video>');
            }
            else {
out.push('<img class="term-gen-img" src="' + safe + '" alt="' + termEsc(im[1] || 'image') + '" loading="lazy" />');
            }
i++;
            continue;
        }

        if (/^###\s+/.test(line)) {
out.push('<div class="tr-h3">' + inlineTermMd(line.replace(/^###\s+/, '')) + '</div>');
        }
        else if (/^##\s+/.test(line)) {
out.push('<div class="tr-h2">' + inlineTermMd(line.replace(/^##\s+/, '')) + '</div>');
        }
        else if (/^#\s+/.test(line)) {
out.push('<div class="tr-h1">' + inlineTermMd(line.replace(/^#\s+/, '')) + '</div>');
        }
        else if (/^[-*]\s+/.test(line)) {
out.push('<div class="tr-li"><span class="tr-bullet">•</span><span>' + inlineTermMd(line.replace(/^[-*]\s+/, '')) + '</span></div>');
        }
        else if (/^\d+[.)]\s+/.test(line)) {
            const num = (line.match(/^(\d+)/) || [])[1] || '1';
out.push('<div class="tr-li tr-num"><span class="tr-n">' + num + '</span><span>' + inlineTermMd(line.replace(/^\d+[.)]\s+/, '')) + '</span></div>');
        }
        else if (/^---+$/.test(line.trim())) {
out.push('<hr class="tr-hr"/>');
        }
        else if (!line.trim()) {
out.push('<div class="tr-gap"></div>');
        }
        else {
out.push('<div class="tr-p">' + inlineTermMd(line) + '</div>');
        }
i++;
    }
    return out.join('');
}
export function inlineTermMd(s: string) {
    let t = termEsc(s);

t = t.replace(/\*\*([^*]+)\*\*/g, '<strong class="tr-strong">$1</strong>');

t = t.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em class="tr-em">$2</em>');

t = t.replace(/`([^`]+)`/g, '<code class="tr-code">$1</code>');

t = t.replace(/(\d+[.,]?\d*\s*€)/g, '<span class="tr-price">$1</span>');
    return t;
}
export function termMsgTitle(content: unknown) {
    if (content == null)
        return 'Chat';
    if (typeof content === 'string')
        return content.replace(/\s+/g, ' ').trim().slice(0, 48) || 'Chat';
    if (Array.isArray(content)) {
        const t = content.map(function (p) {
            return p && p.text ? p.text : (p && p.type === 'text' ? p.text : '');
        }).join(' ');
        return t.replace(/\s+/g, ' ').trim().slice(0, 48) || 'Chat';
    }
    return 'Chat';
}
