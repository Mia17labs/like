import type { ChatMsg, FileRef } from '../../store/slices/term';
export function messageHasImages(messages?: ChatMsg[]) {
    if (!messages || !messages.length)
        return false;
    for (let i = 0; i < messages.length; i++) {
        const fs = messages[i] && messages[i].files;
        if (!fs || !fs.length)
            continue;
        for (let j = 0; j < fs.length; j++) {
            if (fs[j] && fs[j].isImg && fs[j].data)
                return true;
        }
    }
    return false;
}
export function toMultimodalMessages(messages?: ChatMsg[]) {
    return (messages || []).map(function (m: ChatMsg) {
        const files = m.files || [];
        const imgs = files.filter(function (f: FileRef) {
            return f && f.isImg && f.data && String(f.data).indexOf('base64,') > 0;
        });
        if (!imgs.length) {
            return { role: m.role, content: m.content || '' };
        }
        const parts = [];
        const text= String(m.content || '').trim();
        if (text)
parts.push({ type: 'text', text: text });
imgs.forEach(function (f: FileRef) {
            const url= String(f.data);

parts.push({
type: 'image_url',
image_url: { url: url }
            });
        });
        return { role: m.role === 'assistant' ? 'assistant' : 'user', content: parts };
    });
}

interface _AIContentPart { text?: unknown; content?: unknown }
interface _AIMessage { content?: string | _AIContentPart[]; text?: string }
interface _AIChoice { message?: _AIMessage; delta?: _AIMessage; text?: string; content?: string }
interface _AIResponse {
choices?: _AIChoice[];
message?: string | _AIMessage;
text?: unknown;
content?: unknown;
output_text?: unknown;
output?: { message?: _AIMessage } | null;
}
export function extractChatContent(d?: unknown) {
    const o = d as _AIResponse;
    try {
        if (d == null)
            return '';
        if (typeof d === 'string')
            return d;

        const ch = o.choices && o.choices[0];
        if (ch) {
            const msg = ch.message || ch.delta || null;
            if (msg) {
                const c = msg.content;
                if (typeof c === 'string' && c.length)
                    return c;
                if (Array.isArray(c)) {
                    return c.map(function (part?) {
                        if (typeof part === 'string')
                            return part;
                        return (part && (part.text || part.content || '')) || '';
                    }).join('');
                }
                if (typeof msg.text === 'string' && msg.text.length)
                    return msg.text;
            }
            if (typeof ch.text === 'string' && ch.text.length)
                return ch.text;
            if (typeof ch.content === 'string' && ch.content.length)
                return ch.content;
        }
        if (o.message) {
            if (typeof o.message === 'string')
                return o.message;
            if (typeof o.message.content === 'string')
                return o.message.content;
        }
        if (typeof o.text === 'string')
            return o.text;
        if (typeof o.content === 'string')
            return o.content;
        if (o.output_text)
            return String(o.output_text);
        if (o.output && o.output.message && o.output.message.content) {
            const oc = o.output.message.content;
            if (typeof oc === 'string')
                return oc;
            if (Array.isArray(oc))
                return oc.map(function (x?) { return (x && (x.text || x.content)) || ''; }).join('');
        }
        return '';
    }
    catch {
        return '';
    }
}
export function apiErrorMessage(status: number, body?: unknown, fallback?: string | null) {
    try {
        const e = body ? (body as { error?: unknown }).error : body;
        const ee = (e || body) as { message?: unknown; msg?: unknown; code?: unknown } | null;
        if (!ee)
            return fallback || ('HTTP ' + status);
        if (typeof ee === 'string')
            return ee;
        return (ee.message || ee.msg || ee.code || (fallback || ('HTTP ' + status))) as string;
    }
    catch {
        return fallback || ('HTTP ' + status);
    }
}
export function puterExtractText(resp?: unknown): string {
    const o = resp as _AIResponse;
    if (resp == null)
        return '';
    if (typeof resp === 'string')
        return resp;
    if (typeof resp === 'object') {

        const m = o.message;
        if (typeof m === 'string')
            return m;
        if (m && typeof m.content === 'string')
            return m.content;
        if (m && Array.isArray(m.content))
            return m.content.map(function (c) {
                return (c && (c.text || c.content)) || '';
            }).join('');
        if (typeof o.text === 'string')
            return o.text;
        if (typeof o.content === 'string')
            return o.content;
        if (Array.isArray(resp))
            return resp.map(puterExtractText).join('');
        try {
            return JSON.stringify(resp);
        }
        catch {
            return String(resp);
        }
    }
    return String(resp);
}
