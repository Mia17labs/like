import { httpGuard } from './ai-base';
import { apiErrorMessage, extractChatContent } from './aimsgs';
export const CHAT_TIMEOUT_MS = 120000;
const ADAPT_MIN_TOKENS = 1000;
const ADAPT_MAX_TRIES = 3;
export function isLengthError(msg: string): boolean {
  return /max_?tokens|too (large|long)|length|context|output limit|dépasse|trop long/i.test(String(msg || ''));
}
function isServerBusy(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503;
}

export async function pumpSse(resp: Response, onData: (ev: string, data: unknown) => void): Promise<boolean> {
  if (!resp.body?.getReader) return false;
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '', event = '', data: string[] = [], complete = false;
  function dispatch(): void {
    if (!data.length) { event = ''; return; }
    const payload = data.join('\n');
data = [];
    if (payload === '[DONE]') { complete = true; return; }
    let parsed: unknown;
    try { parsed = JSON.parse(payload); } catch { event = ''; return; }
    if (!parsed || typeof parsed !== 'object') { event = ''; return; }
    const d = parsed as { error?: unknown; type?: string; delta?: { stop_reason?: string }; choices?: Array<{ finish_reason?: string }>; candidates?: Array<{ finishReason?: string }>; promptFeedback?: { blockReason?: string } };
    if (event === 'error' || d.type === 'error' || d.error || d.promptFeedback?.blockReason) throw new Error('El proveedor interrumpió la respuesta');
    const reasons = [...(d.choices || []).map((c) => c.finish_reason), ...(d.candidates || []).map((c) => c.finishReason), d.delta?.stop_reason].filter(Boolean);
onData(event, d);
    if (event === 'message_stop' || d.type === 'message_stop' || reasons.length) complete = true;
event = '';
  }
  try {
    for (;;) {
      const chunk = await reader.read();
buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      const lines = buffer.split('\n');
buffer = lines.pop() || '';
      for (const raw of lines) {
        const line = raw.replace(/\r$/, '');
        if (!line) dispatch();
        else if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
        if (complete) return true;
      }
      if (chunk.done) {
        if (buffer.startsWith('data:')) data.push(buffer.slice(5).trim());
dispatch();
        return true;
      }
    }
  } finally {
    try { await reader.cancel(); } catch { /* */ }
    try { reader.releaseLock(); } catch { /* */ }
  }
}
export async function checkStreamResponse(response: Response): Promise<void> {
  if (!response.ok) throw new Error(apiErrorMessage(response.status, await response.json().catch(() => ({})), 'HTTP ' + response.status));
}
function sseTextOa(d: unknown): string {
  try {
    const c = (d as { choices?: Array<{ delta?: { content?: unknown }; message?: { content?: unknown } }> }).choices;
    const first = c && c[0];
    if (!first) return '';
    const t = (first.delta && first.delta.content) || (first.message && first.message.content);
    return typeof t === 'string' ? t : '';
  } catch {
    return '';
  }
}
export interface OaChatCall {
url: string;
headers: Record<string, string>;
body: (mt: number, stream: boolean) => string;
signal?: AbortSignal;
maxTok: number;
onToken?: (t: string) => void;
parseErr?: (status: number, body: unknown) => string;
retryGeneric?: boolean;
}
export async function chatOpenAICompat(c: OaChatCall): Promise<string> {
  const parseErr = c.parseErr || (function (status: number, body: unknown) { return apiErrorMessage(status, body, 'HTTP ' + status); });
  let mt = Math.max(1, Math.floor(c.maxTok) || 4096);
  let serverRetried = false;
  for (let attempt = 0; attempt < ADAPT_MAX_TRIES; attempt++) {

    if (c.onToken) {
      try {
        const rs = await httpGuard(c.url, {
signal: c.signal || undefined,
method: 'POST',
headers: Object.assign({ Accept: 'text/event-stream' }, c.headers),
body: c.body(mt, true),
        }, CHAT_TIMEOUT_MS);
        await checkStreamResponse(rs);
        if (rs.ok) {
          let out = '';
          const consumed = await pumpSse(rs, function (_ev: string, d: unknown) {
            const t = sseTextOa(d);
            if (t) {
out += t;
              try {
                if (c.onToken) c.onToken(t);
              } catch { /* */ }
            }
          });
          if (consumed && out) return out;
        }
      } catch {
c.signal?.throwIfAborted(); 
      }
    }

    const r = await httpGuard(c.url, {
signal: c.signal || undefined,
method: 'POST',
headers: c.headers,
body: c.body(mt, false),
    }, CHAT_TIMEOUT_MS);
    if (r.ok) {
      const d = await r.json();
      return extractChatContent(d);
    }
    const e = await r.json().catch(() => ({}));
    const msg = parseErr(r.status, e);
    const next = Math.floor(mt / 2);
    if ((isLengthError(msg) || (c.retryGeneric === true && /provider returned error/i.test(msg))) && next >= ADAPT_MIN_TOKENS && attempt + 1 < ADAPT_MAX_TRIES) {
mt = next;
      continue;
    }
    if (isServerBusy(r.status) && !serverRetried && attempt + 1 < ADAPT_MAX_TRIES) {
serverRetried = true;
      continue;
    }
    throw new Error(msg);
  }
  throw new Error('Sin respuesta del proveedor tras varios intentos');
}
