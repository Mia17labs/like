export function isSecretFieldName(k: unknown): boolean {
  const s = String(k || '');
  return /(key|token|secret|password|pass|credential|apikey|api_key|accesskey|session|oauth|refresh|private|auth)/i.test(s);
}

export function redactConn<T extends object>(conn: T | null | undefined): T {
  const c: Record<string, unknown> = Object.assign({}, conn || {});

  const known = ['qwen', 'google', 'openrouter', 'orcarouter', 'opencodego', 'opencodezen', 'custom', 'mistral', 'gemini', 'openai', 'anthropic', 'hunter', 'anymail', 'builtwith', 'wappalyzer', 'clearbit', 'apollo', 'iplogger', 'elevenKey', 'openaiTtsKey', 'tgBotToken', 'emailJsKey', 'shopifyToken', 'wooKey', 'wooSecret', 'huggingface', 'hf', 'fal', 'stability', 'waToken', 'waKey', 'deepseek', 'xai', 'cohere', 'perplexity', 'together', 'meta', 'foursquare', 'yelp', 'tripadvisor', 'brandfetch', 'places', 'googlePlaces', 'azuremaps', 'openmart', 'outscraper', 'customsearch', 'csKey', 'opencodePass'];

known.push('emailUrl', 'waUrl');
known.forEach(function (k: string) { if (c[k] != null) c[k] = ''; });
Object.keys(c).forEach(function (k: string) {
    if (isSecretFieldName(k) && typeof c[k] === 'string') c[k] = '';
  });
  return c as T;
}

export function redactAws<T extends object>(aws: T | null | undefined): T {
  const a: Record<string, unknown> = Object.assign({}, aws || {});
a.accessKey = '';
a.secretKey = '';
a.sessionToken = '';
  return a as T;
}

export function redactSmm<T extends object>(smm: T | null | undefined): T {
  const s: Record<string, unknown> = Object.assign({}, smm || {});
Object.keys(s).forEach(function (k: string) {
    if (isSecretFieldName(k) && typeof s[k] === 'string') s[k] = '';
  });
  if (Array.isArray(s.providers)) {
s.providers = s.providers.map(function (p: Record<string, unknown>) {
      const o: Record<string, unknown> = Object.assign({}, p || {});
Object.keys(o).forEach(function (k: string) {
        if (isSecretFieldName(k) && typeof o[k] === 'string') o[k] = '';
      });
      return o;
    });
  }
  return s as T;
}

export function redactAdmin<T extends object>(admin: T | null | undefined): T {
  const a: Record<string, unknown> = Object.assign({}, admin || {});
  const gk: Record<string, unknown> = Object.assign({}, a.globalKeys || {});
Object.keys(gk).forEach(function (k: string) {
    if (k === 'notes') return;
    if (typeof gk[k] === 'string') gk[k] = '';
  });
a.globalKeys = gk;

  if (a.userKeys && typeof a.userKeys === 'object') { a.userKeys = {}; }
  return a as T;
}

export function redactUsers(users: unknown): Record<string, unknown>[] {
  if (!Array.isArray(users)) return [];
  return users.map(function (u: Record<string, unknown>) {
    const x: Record<string, unknown> = Object.assign({}, u || {});
Object.keys(x).forEach(function (k: string) {
      if (isSecretFieldName(k)) delete x[k];
    });
    return x;
  });
}
