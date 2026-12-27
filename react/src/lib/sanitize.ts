const BAD_TAGS = /<\s*\/?\s*(script|iframe|object|embed|link|meta|style|base)\b[^>]*>/gi;
const ON_ATTRS = /\s+on[a-zA-Z]+\s*=\s*("[^"]*"|'[^']*'|[^\s"'`>=]+)/g;
const JS_URL = /((?:href|srcdoc|src|action|xlink:href|formaction)\s*=\s*["']?)\s*(javascript|data:text\/html|vbscript)\s*:/gi;

export function sanitizeHtml(html: unknown): string {
  if (html === null || html === undefined) return '';
  let out = String(html);

  let prev = '';
  while (prev !== out) {
prev = out;
BAD_TAGS.lastIndex = 0;
out = out.replace(BAD_TAGS, '');
ON_ATTRS.lastIndex = 0;
out = out.replace(ON_ATTRS, '');
JS_URL.lastIndex = 0;
out = out.replace(JS_URL, '$1#blocked:');
  }
  return out;
}

const _RICH_ATTRS: Record<string, Set<string>> = {};
for (const t of ['p', 'div', 'span', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'hr', 'pre', 'code', 'blockquote']) _RICH_ATTRS[t] = new Set(['class']);
_RICH_ATTRS['br'] = new Set();
_RICH_ATTRS['img'] = new Set(['class', 'src', 'alt', 'width', 'height', 'loading']);
_RICH_ATTRS['a'] = new Set(['class', 'href', 'target', 'title']);
const _RICH_VOID = new Set(['br', 'hr', 'img']);
function _richUrlOk(kind: string, v: string): boolean {
  if (kind === 'src') return /^(https:|data:image\/)/i.test(v);
  return /^https?:/i.test(v);
}

export function decodeHtmlEntities(s: string): string {
  return String(s).replace(/&(amp|lt|gt|quot|#39);/g, function (_m: string, n: string): string {
    if (n === 'amp') return '&';
    if (n === 'lt') return '<';
    if (n === 'gt') return '>';
    if (n === 'quot') return '"';
    return "'";
  }).replace(/&#(\d+);/g, function (m: string, n: string): string {
    try {
      const c = String.fromCharCode(parseInt(n, 10));
      return c || m;
    } catch {
      return m;
    }
  });
}
function _richAttrs(el: Element, raw: string | undefined, tag: string): void {
  if (!raw) return;
  const allow = _RICH_ATTRS[tag];
  const re = /([a-zA-Z-]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]*))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    const name = (m[1] || '').toLowerCase();
    if (!allow.has(name)) continue;
    let v = m[2] || '';
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);

v = decodeHtmlEntities(v);
    if (name === 'class') {

el.setAttribute('class', v);
    } else if (name === 'src' || name === 'href') {
      if (_richUrlOk(name, v)) el.setAttribute(name, v);
    } else if (name === 'target') {
      if (v === '_blank') {
el.setAttribute('target', '_blank');
el.setAttribute('rel', 'noopener');
      }
    } else {
el.setAttribute(name, v);
    }
  }
  if (tag === 'a' && !el.hasAttribute('rel')) el.setAttribute('rel', 'noopener');
}

export function renderRichHtml(parent: Element, html: string, doc?: Document): void {
  const d = doc || parent.ownerDocument;
  const src = String(html);
parent.replaceChildren();
  const re = /<\/?([a-zA-Z][a-zA-Z0-9]*)(\s[^<>]*)?\/?>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const stack: Element[] = [parent];
  const text = function (s: string): void {
    if (!s) return;
stack[stack.length - 1].appendChild(d.createTextNode(decodeHtmlEntities(s)));
  };
  while ((m = re.exec(src)) !== null) {
text(src.slice(last, m.index));
last = m.index + m[0].length;
    const name = (m[1] || '').toLowerCase();
    const closing = m[0][1] === '/';
    if (!_RICH_ATTRS[name]) {
text(m[0]);
      continue;
    }
    if (closing) {
      if (stack.length > 1 && stack[stack.length - 1].tagName.toLowerCase() === name) stack.pop();
      continue;
    }
    const el = d.createElement(name);
_richAttrs(el, m[2], name);

    if ((name === 'p' || name === 'li') && stack.length > 1 && stack[stack.length - 1].tagName.toLowerCase() === name) stack.pop();
stack[stack.length - 1].appendChild(el);
    if (!_RICH_VOID.has(name)) stack.push(el);
  }
text(src.slice(last));
}
