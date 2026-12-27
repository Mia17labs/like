interface _BrandRec { name: string; domain: string | null; aliasOf?: string; noFav?: boolean }
interface _BrandHit { key: string; name?: string; domain?: string | null; noFav?: boolean }
interface _BrandOpts { size?: number; bg?: string; className?: string; sizeClass?: string; alt?: string; label?: string }
export const BRAND_ICONS: Record<string, _BrandRec> = {
google: { name: "Google", domain: "google.com" },
places: { name: "Google Places", domain: "google.com", aliasOf: "google" },
openstreetmap: { name: "OpenStreetMap", domain: "openstreetmap.org" },
osm: { name: "OSM", domain: "openstreetmap.org", aliasOf: "openstreetmap" },
nominatim: { name: "Nominatim", domain: "openstreetmap.org", aliasOf: "openstreetmap" },
openmeteo: { name: "Open-Meteo", domain: "open-meteo.com" },
foursquare: { name: "Foursquare", domain: "foursquare.com" },
yelp: { name: "Yelp", domain: "yelp.com" },
tripadvisor: { name: "TripAdvisor", domain: "tripadvisor.com" },
apollo: { name: "Apollo", domain: "apollo.io" },
hunter: { name: "Hunter", domain: "hunter.io" },
anymail: { name: "Anymail", domain: "anymailfinder.com" },
clearbit: { name: "Clearbit", domain: "clearbit.com" },
wappalyzer: { name: "Wappalyzer", domain: "wappalyzer.com" },
builtwith: { name: "BuiltWith", domain: "builtwith.com" },
brandfetch: { name: "Brandfetch", domain: "brandfetch.com" },
puter: { name: "Puter", domain: "puter.com" },
openrouter: { name: "OpenRouter", domain: "openrouter.ai" },
orcarouter: { name: "OrcaRouter", domain: "orcarouter.ai" },
mistral: { name: "Mistral", domain: "mistral.ai" },
gemini: { name: "Gemini", domain: "gemini.google.com" },
anthropic: { name: "Anthropic", domain: "anthropic.com" },
openai: { name: "OpenAI", domain: "openai.com" },
xai: { name: "xAI", domain: "x.ai" },
deepseek: { name: "DeepSeek", domain: "deepseek.com" },
qwen: { name: "Qwen", domain: "tongyi.aliyun.com" },
meta: { name: "Meta", domain: "meta.com" },
cohere: { name: "Cohere", domain: "cohere.com" },
perplexity: { name: "Perplexity", domain: "perplexity.ai" },
together: { name: "Together", domain: "together.ai" },
bedrock: { name: "AWS Bedrock", domain: "aws.amazon.com" },
aws: { name: "AWS", domain: "aws.amazon.com" },
azure: { name: "Azure", domain: "azure.microsoft.com" },
pollinations: { name: "Pollinations", domain: "pollinations.ai" },
huggingface: { name: "Hugging Face", domain: "huggingface.co" },
stability: { name: "Stability", domain: "stability.ai" },
fal: { name: "fal.ai", domain: "fal.ai" },
elevenlabs: { name: "ElevenLabs", domain: "elevenlabs.io" },
midjourney: { name: "Midjourney", domain: "midjourney.com" },
shopify: { name: "Shopify", domain: "shopify.com" },
woo: { name: "WooCommerce", domain: "woocommerce.com" },
telegram: { name: "Telegram", domain: "telegram.org" },
whatsapp: { name: "WhatsApp", domain: "whatsapp.com" },
canva: { name: "Canva", domain: "canva.com" },
slack: { name: "Slack", domain: "slack.com" },
figma: { name: "Figma", domain: "figma.com" },
notion: { name: "Notion", domain: "notion.so" },
zapier: { name: "Zapier", domain: "zapier.com" },
tiktok: { name: "TikTok", domain: "tiktok.com" },
stripe: { name: "Stripe", domain: "stripe.com" },
vercel: { name: "Vercel", domain: "vercel.com" },
cloudflare: { name: "Cloudflare", domain: "cloudflare.com" },
replicate: { name: "Replicate", domain: "replicate.com" },
calendly: { name: "Calendly", domain: "calendly.com" },
calcom: { name: "Cal.com", domain: "cal.com" },
"cal.com": { name: "Cal.com", domain: "cal.com", aliasOf: "calcom" },
simplybook: { name: "SimplyBook", domain: "simplybook.me" },
acuity: { name: "Acuity", domain: "acuityscheduling.com" },
booksy: { name: "Booksy", domain: "booksy.com" },
fresha: { name: "Fresha", domain: "fresha.com" },
setmore: { name: "Setmore", domain: "setmore.com" },
tidycal: { name: "TidyCal", domain: "tidycal.com" },
msbookings: { name: "Microsoft Bookings", domain: "bookings.microsoft.com", noFav: true },
capcut: { name: "CapCut", domain: "capcut.com" },
gmail: { name: "Gmail", domain: "gmail.com" },
drive: { name: "Google Drive", domain: "drive.google.com" },
iplogger: { name: "IPLogger", domain: "iplogger.org" },

openmart: { name: "Openmart", domain: "openmart.ai" },
outscraper: { name: "Outscraper", domain: "outscraper.com" },
azuremaps: { name: "Azure Maps", domain: "azure.microsoft.com", aliasOf: "azure" },
opencode: { name: "OpenCode", domain: "opencode.ai" },
opencodego: { name: "OpenCode Go", domain: "opencode.ai", aliasOf: "opencode" },
"opencode-agent": { name: "OpenCode agente", domain: "opencode.ai", aliasOf: "opencode" },
emailjs: { name: "EmailJS", domain: "emailjs.com" },
microsoft: { name: "Microsoft", domain: "microsoft.com" },
voice: { name: "Voz IA", domain: "openai.com" },
openroutermedia: { name: "OpenRouter Media", domain: "openrouter.ai", aliasOf: "openrouter" },
"openrouter-media": { name: "OpenRouter Media", domain: "openrouter.ai", aliasOf: "openrouter" },
smspool: { name: "SMSPool", domain: "smspool.net" },

geocoding: { name: "Geocoding API", domain: "google.com", aliasOf: "google" },
addrval: { name: "Address Validation", domain: "google.com", aliasOf: "google" },
"places-aggregate": { name: "Places Aggregate", domain: "google.com", aliasOf: "google" },
streetview: { name: "Street View", domain: "google.com", aliasOf: "google" },
pagespeed: { name: "PageSpeed Insights", domain: "google.com", aliasOf: "google" },
"custom-search": { name: "Custom Search", domain: "google.com", aliasOf: "google" },
vision: { name: "Cloud Vision", domain: "google.com", aliasOf: "google" },
youtube: { name: "YouTube Data", domain: "youtube.com", aliasOf: "google" },
"openai-tts": { name: "OpenAI TTS", domain: "openai.com", aliasOf: "openai" },
"open-meteo": { name: "Open-Meteo", domain: "open-meteo.com", aliasOf: "openmeteo" },
cal: { name: "Cal.com", domain: "cal.com", aliasOf: "calcom" },
portfolio: { name: "Portfolio", domain: null },
cartera: { name: "Cartera", domain: null, aliasOf: "portfolio" }
};
export const BRAND_ALIASES: Record<string, string> = {
"google places": "google",
"google_places": "google",
"google place": "google",
places: "google",
"google ai": "google",
"google ai studio": "gemini",
osm: "openstreetmap",
"open street map": "openstreetmap",
nominatim: "openstreetmap",
"open-meteo": "openmeteo",
"open meteo": "openmeteo",
"apollo.io": "apollo",
"hunter.io": "hunter",
anymailfinder: "anymail",
"mistral ai": "mistral",
claude: "anthropic",
grok: "xai",
"x.ai": "xai",
llama: "meta",
"hugging face": "huggingface",
"stability ai": "stability",
"fal.ai": "fal",
woocommerce: "woo",
"whatsapp web": "whatsapp",
"meta business": "meta",
"google ads": "google",
"google drive": "drive",
"dall·e": "openai",
"dall-e": "openai",
sora: "openai",
orca: "orcarouter",
"aws bedrock": "bedrock",
amazon: "aws"
};
export function textColorFor(bg?: unknown): string {
    let h= String(bg || "").replace("#", "");
    if (h.length === 3)
h = h.split("").map(function (c: string) { return c + c; }).join("");
    const r = parseInt(h.slice(0, 2), 16) || 0, g = parseInt(h.slice(2, 4), 16) || 0, b = parseInt(h.slice(4, 6), 16) || 0;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return l < 140 ? "#ffffff" : "#0a0e1a";
}
export function logoFallbackDataUri(label?: unknown, bg?: unknown): string {
    const t = String(label || "?")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 2)
        .toUpperCase() || "?";
    const c = String(bg || "#38e1ff");
    const tc = textColorFor(c);
    return ("data:image/svg+xml," +
encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' +
'<rect width="32" height="32" rx="8" fill="' +
c +
'"/>' +
'<text x="16" y="21" text-anchor="middle" fill="' +
tc +
'" font-size="11" font-family="system-ui,sans-serif" font-weight="800">' +
t +
"</text></svg>"));
}
export function normalizeDomain(url?: unknown): string {
    let s= String(url == null ? "" : url).trim().toLowerCase();
    if (!s)
        return "";
    if (s.indexOf("@") > 0)
s = s.split("@").pop() || "";
s = s.replace(/^https?:\/\//i, "").replace(/^\/\//, "");
s = s.split("/")[0].split("?")[0].split("#")[0];
s = s.replace(/:\d+$/, "");
    if (s.indexOf(".") < 0)
        return s;
    return s.replace(/[^a-z0-9.-]/g, "");
}
export function favUrl(domain?: unknown, sz?: unknown): string {
    if (!domain)
        return "";
    return "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(String(domain)) + "&sz=" + String(sz || 64);
}

export function favChainSrc(domain?: unknown, _tryIdx?: unknown, sz?: unknown): string {
    return favUrl(domain, sz);
}
export function normalizeBrandKey(brand?: unknown): string {
    const raw= String(brand == null ? "" : brand).trim();
    if (!raw)
        return "";
    const low = raw.toLowerCase().replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
    if (BRAND_ALIASES[low])
        return BRAND_ALIASES[low];
    if (BRAND_ICONS[low]) {
        const e = BRAND_ICONS[low];
        return e.aliasOf || low;
    }

    const keys = Object.keys(BRAND_ICONS);
    for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const rec = BRAND_ICONS[k];
        if (rec.aliasOf)
            continue;
        if (String(rec.name || "").toLowerCase() === low)
            return k;
        if (low.indexOf(String(rec.name || "").toLowerCase()) === 0 && (rec.name || "").length > 2)
            return k;
    }

    for (let j = 0; j < keys.length; j++) {
        const k2 = keys[j];
        const rec2 = BRAND_ICONS[k2];
        if (rec2.aliasOf)
            continue;
        if (low.indexOf(k2) >= 0)
            return k2;
        if (rec2.name && low.indexOf(String(rec2.name).toLowerCase()) >= 0)
            return k2;
    }
    return low.replace(/\s+/g, "");
}
export function getBrandRecord(brand?: unknown): _BrandHit | null {
    const key = normalizeBrandKey(brand);
    if (!key)
        return null;
    let rec = BRAND_ICONS[key];
    if (rec && rec.aliasOf)
rec = BRAND_ICONS[rec.aliasOf] || rec;
    if (rec)
        return Object.assign({ key: key }, rec);
    return { key: key, name: brand as string | undefined, domain: null };
}

export function brandTileColor(key?: unknown): string {
    const hues = [199, 262, 174, 24, 340, 46, 152, 288, 12, 218, 170, 315];
    const s= String(key || "?");
    let h = 0;
    for (let i = 0; i < s.length; i++)
h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return "hsl(" + hues[h % hues.length] + ",70%,55%)";
}

export function getBrandIcon(brand?: unknown, opts?: _BrandOpts): string {
opts = opts || {};
    const rec = getBrandRecord(brand);
    if (!rec)
        return logoFallbackDataUri("?", opts.bg);

    
    if (rec.noFav || !rec.domain)
        return logoFallbackDataUri(rec.name || rec.key || "?", opts.bg || brandTileColor(rec.key));
    return favChainSrc(rec.domain, 0, opts.size || 64);
}

export function brandLogo(name?: unknown): string {
    return getBrandIcon(name);
}

const FAV_DEAD: Record<string, boolean> = { "bookings.microsoft.com": true };

export function isFavDead(url?: unknown): boolean {
    const dom = normalizeDomain(url);
    return !!(dom && FAV_DEAD[dom]);
}

const _faviconCache = Object.create(null);

export function getDomainFavicon(url?: unknown, opts?: _BrandOpts): string {
opts = opts || {};
    const sz = opts.size || 64;
    const dom = normalizeDomain(url);
    if (!dom || FAV_DEAD[dom])
        return logoFallbackDataUri((opts.label || "?").slice(0, 2), opts.bg);
    if (_faviconCache[dom])
        return _faviconCache[dom];

    const src = favChainSrc(dom, 0, sz);
_faviconCache[dom] = src;
    return src;
}

export function renderBrandIcon(brand?: unknown, options?: _BrandOpts): string {
options = options || {};
    const size = options.size || 20;
    let cls = "brand-icon" + (options.className ? " " + options.className : "");
    if (options.sizeClass)
cls += " brand-icon--" + options.sizeClass;
    const rec = getBrandRecord(brand);
    const alt = options.alt || (rec && rec.name) || String(brand || "");
    let src = getBrandIcon(brand, { size: size * 2, bg: options.bg });
    if (!src)
src = logoFallbackDataUri((alt as string).slice(0, 2), options.bg);
    return ('<img class="' +
cls +
'" src="' +
String(src).replace(/"/g, "") +
'" width="' +
size +
'" height="' +
size +
'" alt="' +
String(alt).replace(/"/g, "&quot;") +
'" loading="lazy" data-img-fallback data-brand="' +
String((rec && rec.key) || brand || "").replace(/"/g, "") +
        (rec && rec.domain ? '" data-fav-domain="' + String(rec.domain).replace(/"/g, "") : "") +
'">');
}
export function renderDomainFavicon(url?: unknown, options?: _BrandOpts): string {
options = options || {};
    const size = options.size || 20;
    const cls = "brand-icon" + (options.className ? " " + options.className : "");
    const src = getDomainFavicon(url, options);
    const alt = options.alt || normalizeDomain(url) || "site";
    return ('<img class="' +
cls +
'" src="' +
String(src).replace(/"/g, "") +
'" width="' +
size +
'" height="' +
size +
'" alt="' +
String(alt).replace(/"/g, "&quot;") +
'" loading="lazy" data-img-fallback data-fav-domain="' +
String(normalizeDomain(url) || "").replace(/"/g, "") +
'">');
}

export function listKnownProviders(): string[] {
    return Object.keys(BRAND_ICONS).filter(function (k: string) {
        return !BRAND_ICONS[k].aliasOf;
    });
}
export function assertProvidersCovered(list?: unknown): unknown[] {
    const missing: unknown[] = [];
    ((list as unknown[]) || []).forEach(function (p) {
        const k = normalizeBrandKey(p);
        if (!k || !BRAND_ICONS[k] && !BRAND_ICONS[normalizeBrandKey(p)]) {
            const gr = getBrandRecord(p);
            if (!gr || !gr.domain && !BRAND_ICONS[k])
missing.push(p);
        }
        const rec = getBrandRecord(p);
        if (!rec || (!rec.domain && !BRAND_ICONS[rec.key] && !BRAND_ICONS[normalizeBrandKey(p)])) {
            /* */
        }
    });
    return missing;
}
export const PROVIDER_LABELS: Record<string, string> = { puter: 'Puter', openrouter: 'OpenRouter', orcarouter: 'OrcaRouter', opencodego: 'OpenCode Go', custom: 'Router externo', google: 'Google AI', anthropic: 'Anthropic', openai: 'OpenAI', xai: 'xAI', deepseek: 'DeepSeek', qwen: 'Qwen', meta: 'Meta', mistral: 'Mistral', cohere: 'Cohere', perplexity: 'Perplexity', together: 'Together', bedrock: 'AWS Bedrock', azure: 'Azure', pollinations: 'Pollinations', huggingface: 'Hugging Face', stability: 'Stability', fal: 'fal.ai', elevenlabs: 'ElevenLabs', midjourney: 'Midjourney' };
export const DS_ICONS: Record<string, string> = {
star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.9 7.2 18l.9-5.4L4.2 8.7l5.4-.8L12 3z"/></svg>',
msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.9-5.7A8 8 0 1 1 21 12z"/></svg>',
clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
post: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/></svg>',
menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 4l6 2 5-2v16l-5 2-6-2-5 2V6l5-2z"/><path d="M9 4v16M15 6v16"/></svg>',
cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
ads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 11v2a9 9 0 0 0 18 0v-2"/><path d="M12 3a5 5 0 0 1 5 5v3H7V8a5 5 0 0 1 5-5z"/></svg>',
phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>',
check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'
};
export const BRAND_ICO: Record<string, string> = {
pollinations: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 12c2-4 6-4 8 0-2 4-6 4-8 0z"/><circle cx="12" cy="12" r="2"/></svg>',
huggingface: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a5 5 0 015 5v1.1A4.5 4.5 0 0120 12.5V14a4 4 0 01-1.2 2.9A5 5 0 0112 22a5 5 0 01-6.8-5.1A4 4 0 014 14v-1.5A4.5 4.5 0 017 8.1V7a5 5 0 015-5zm-3.2 9.8a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zm6.4 0a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM9.5 16.2c.7.7 1.6 1 2.5 1s1.8-.3 2.5-1"/></svg>',
stability: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6 6 1-4.5 4.2L18 20l-6-3.2L6 20l1.5-6.8L3 9l6-1 3-6z"/></svg>',
fal: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4V6zm0 5h12v2H4v-2zm0 5h16v2H4v-2z"/></svg>',
elevenlabs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 8h2v8H4V8zm4-3h2v14H8V5zm4 5h2v4h-2v-4zm4-2h2v8h-2V8zm4 3h2v2h-2v-2z"/></svg>',
midjourney: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>',
mistral: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h4v4H3V6zm5 0h4v4H8V6zm5 0h4v4h-4V6zm5 0h3v4h-3V6zM3 11h4v4H3v-4zm14 0h4v4h-4v-4zM3 16h4v4H3v-4zm5 0h4v4H8v-4zm5 0h4v4h-4v-4zm5 0h3v4h-3v-4z"/></svg>',
deepseek: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.4 0-8 2.7-8 6v6c0 3.3 3.6 6 8 6s8-2.7 8-6V9c0-3.3-3.6-6-8-6zm0 2c3.3 0 6 1.8 6 4s-2.7 4-6 4-6-1.8-6-4 2.7-4 6-4z"/></svg>',
qwen: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 14.9V19h-2v-2.1A6 6 0 016.1 11H4V9h2.1A6 6 0 0111 4.1V2h2v2.1A6 6 0 0117.9 9H20v2h-2.1A6 6 0 0113 16.9z"/></svg>',
google: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 11.5v2.9h6.1c-.3 1.5-1.9 4.3-6.1 4.3A6.7 6.7 0 115.3 12 6.7 6.7 0 0112 5.3c1.9 0 3.2.8 3.9 1.5l2.1-2A9.4 9.4 0 0012 2.5 9.5 9.5 0 1021.5 12c0 .6-.1 1.2-.2 1.7L12 11.5z"/></svg>',
anthropic: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.8 4h-3.6L4 20h3.2l1.3-3.4h6.9L16.7 20H20L13.8 4zm-1.1 9.4H9.3L11.5 8l1.2 5.4z"/></svg>',
xai: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4l7.2 8.4L4.3 20h3.1l5-5.8L17.5 20H20l-7.4-8.7L19.6 4h-3.1l-4.7 5.5L7.2 4H4z"/></svg>',
meta: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.1 7.2c-1.6 0-2.9 1.4-3.8 3.1-.8-1.7-2-3.1-3.5-3.1C2.5 7.2 1 9.8 1 13.6 1 18 3.3 21 5.8 21c1.4 0 2.5-1 3.5-2.6.3-.5.6-1.1.9-1.7.3.6.6 1.2.9 1.7 1 1.6 2.1 2.6 3.5 2.6 2.5 0 4.8-3 4.8-7.4 0-3.8-1.5-6.4-3.8-6.4-1.5 0-2.7 1.4-3.5 3.1-.9-1.7-2.2-3.1-3.8-3.1zm-6 2.2c.6 0 1.4 1.1 2 2.7.5 1.3.8 2.8.8 4 0 2.1-.7 3.4-1.8 3.4-1.4 0-2.6-2.1-2.6-5.2 0-2.4.7-4.9 1.6-4.9zm9.8 0c.9 0 1.6 2.5 1.6 4.9 0 3.1-1.2 5.2-2.6 5.2-1.1 0-1.8-1.3-1.8-3.4 0-1.2.3-2.7.8-4 .6-1.6 1.4-2.7 2-2.7z"/></svg>',
openai: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.3 10.1a5.4 5.4 0 0 0-.6-5.1 5.5 5.5 0 0 0-5.9-2.3A5.5 5.5 0 0 0 6.4 1a5.5 5.5 0 0 0-3.7 7.1A5.4 5.4 0 0 0 1.7 14a5.5 5.5 0 0 0 5.9 2.3A5.5 5.5 0 0 0 17.6 23a5.5 5.5 0 0 0 3.7-7.1 5.5 5.5 0 0 0 1-5.8zM12 20.3a3.9 3.9 0 0 1-2.5-.9l.1-.1 4.1-2.4a.3.3 0 0 0 .2-.3v-5.7l1.7 1v4.8a3.9 3.9 0 0 1-3.6 3.6zm-8.3-3.5a3.9 3.9 0 0 1-.5-2.6l.1.1 4.1 2.4c.1 0 .2 0 .3 0l5-2.9v1.9L8.5 18a3.9 3.9 0 0 1-4.8-1.2zM4.4 7a3.9 3.9 0 0 1 2-1.7v5.1c0 .1 0 .2-.1.3L6.2 13 4.5 12V7.2L4.4 7zm12.9 2.9v-1.9L21.4 6c1.5 1.7 1.4 4.3-.2 5.8l-.1-.1-4.1-2.4a.3.3 0 0 1-.1-.3l.4-.1zm1.7-4.1l-.1.1-4.1 2.4a.3.3 0 0 1-.3 0l-5-2.9V3.5L13.5 2a3.9 3.9 0 0 1 5.5 3.8zM8.3 13.7l-1.7-1V8a.3.3 0 0 1 .1-.3L12 5.1v1.9l-3.5 2c-.1 0-.2.1-.2.3v4.4zm1.1-7L13.5 4l4.2 2.4v4.8L13.5 13l-4.1-2.4V6.7z"/></svg>',
orcarouter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 12c4-8 12-8 16 0-4 8-12 8-16 0z"/><circle cx="12" cy="12" r="2.5"/></svg>',
openrouter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>',
puter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8M12 18v4"/></svg>',
cohere: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>',
perplexity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 3v18M5 8h14M5 16h14"/></svg>',
together: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="8" cy="12" r="4"/><circle cx="16" cy="12" r="4"/></svg>',
bedrock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 18h16L12 4 4 18z"/></svg>'
};
export const BRAND_ORDER = ['Puter', 'OpenRouter', 'Google', 'Anthropic', 'OpenAI', 'xAI', 'DeepSeek', 'Qwen', 'Meta', 'Mistral', 'NVIDIA', 'Cohere', 'Z.ai', 'Perplexity', 'Together', 'Amazon', 'AWS', 'Azure-openai', 'Minimax'];
export const PROVIDER_ORDER = ['puter', 'openrouter', 'orcarouter', 'opencodego', 'custom', 'google', 'anthropic', 'openai', 'xai', 'deepseek', 'qwen', 'meta', 'mistral', 'cohere', 'perplexity', 'together', 'bedrock', 'azure', 'pollinations', 'huggingface', 'stability', 'fal', 'elevenlabs', 'midjourney'];
export const BRAND_LABEL: Record<string, string> = {
anthropic: 'Anthropic', xai: 'xAI', meta: 'Meta', openai: 'OpenAI', google: 'Google',
openrouter: 'OpenRouter', orcarouter: 'OrcaRouter', puter: 'Puter', qwen: 'Qwen', deepseek: 'DeepSeek', mistral: 'Mistral',
cohere: 'Cohere', perplexity: 'Perplexity', together: 'Together', bedrock: 'AWS Bedrock',
pollinations: 'Pollinations'
};
export const CALL_SCRIPT = [
'Hola, buenos días, ¿hablo con el responsable de {name}? Soy del equipo MiaLike.',
'Le contacto porque {name} tiene {rating}★ y {reviews} reseñas, pero la presencia web/ficha se puede potenciar mucho.',
'No le llamo a vender humo: le hemos preparado un prototipo real con su nombre y sector. Se lo puedo mandar por WhatsApp en 10 segundos.',
'La idea es simple: que quien le busque en Google le elija a usted, con fotos, horarios y un botón claro de contacto o reserva.',
'Si el prototipo no le convence, paramos. Si le gusta, en días lo publicamos y dejamos la ficha alineada.',
'¿Prefiere que se lo mande ahora por WhatsApp y hablamos 5 minutos el {day} a una hora que le venga bien?',
'Antes de colgar: ¿hay alguna duda de precio, plazos o de quién mantiene la web después?'
];
export const TAGLINES = { Restaurante: 'Cocina de siempre, reservas desde el móvil', Cafeteria: 'El punto de encuentro del barrio, ahora online', 'Clinica dental': 'Sonrisas sanas, citas sin llamadas', 'Taller mecanico': 'Tu coche a punto, presupuesto en un clic', Peluqueria: 'Tu estilo, tu cita, sin esperas', Panaderia: 'Horno artesano, pedidos por encargo', Gimnasio: 'Entrena hoy, apúntate online', Veterinario: 'Cuidamos de tu mejor amigo', Ferreteria: 'Todo para tu hogar, sin dar mil vueltas', Floristeria: 'Ramos con alma, entrega el mismo día', Fisioterapia: 'Recupera tu movimiento, pide cita online', Asesoria: 'Tus papeles al día, sin colas' };
export const AIT: Array<[string, string]> = [['Copy de emails', 'puter-auto'], ['Análisis de identidad', 'puter-auto'], ['Clasificación de leads', 'puter-auto'], ['Prototipos web', 'puter-auto']];
export const WEB_SKILL = { id: 'frontend-design', icon: 'FD', name: 'Frontend Design', desc: 'Guía de diseño aplicada a landing pages: jerarquía visual, paletas, tipografía y maquetación por sector.' };
export const WEB_SKILLS = [
    { id: 'frontend-design', name: 'Frontend Design', prompt: 'Eres diseñador frontend senior. Entrega SIEMPRE un documento HTML5 completo (<!DOCTYPE html>…</html>) con CSS embebido en <style>. Reglas: (1) HTML semántico (header/nav/main/section/footer). (2) Layout mobile-first con flex y grid. (3) Jerarquía tipográfica clara (H1>H2>body). (4) CTA principal visible above-the-fold. (5) Sin frameworks JS ni dependencias salvo Google Fonts si hace falta. (6) Contraste legible, spacing consistente (8px system). (7) Componentes: nav, hero, servicios (3), prueba social, contacto. (8) El BRIEF del usuario manda sobre cualquier preferencia tuya.' },
    { id: 'html-css-pure', name: 'HTML/CSS puro', prompt: 'Desarrollador web puro. Solo HTML5+CSS3 autocontenido en un único archivo. Cero JS frameworks, cero CDN salvo fuentes. Código de entrega limpio, indentado, listo para publicar. Mobile-first. El BRIEF es obligatorio.' },
    { id: 'conversion', name: 'Conversion / CRO', prompt: 'Especialista CRO para negocios locales. CTAs claros y repetidos, prueba social (reseñas/números), urgencia sutil sin mentir, formularios cortos (máx 3 campos), jerarquía de oferta (principal + secundaria). Un solo objetivo de conversión por página. Subordinado al BRIEF.' },
    { id: 'a11y', name: 'Accesibilidad WCAG', prompt: 'Experto WCAG 2.2 AA. Semántica real, contraste ≥4.5:1, focus visible, labels en inputs, landmarks ARIA mínimos, textos alternativos, tamaños táctiles ≥44px. Mobile-first legible. No sacrifiques a11y por estética salvo que el BRIEF lo ordene.' },
    { id: 'repo-style', name: 'Repo / design system', prompt: 'Replica el design system / repo indicado en el BRIEF o en la URL de estilo. Respeta tokens de color, tipografía y spacing. CSS modular estilo BEM-light. No inventes otro lenguaje visual si el BRIEF aporta uno.' },
    { id: 'seo-local', name: 'SEO local', prompt: 'SEO on-page local: title y meta description orientados a ciudad+servicio, headings con keywords naturales, NAP visible, schema-friendly markup, CTAs de llamada y Google Maps, texto de zona de servicio. Sin keyword stuffing.' },
    { id: 'luxury', name: 'Lujo / premium', prompt: 'Estética premium: tipografía refinada (serif en titulares si encaja), mucho whitespace, hero cinematográfico, microcopy elegante, paleta restringida, animaciones CSS sutiles. Cero gritos comerciales.' },
    { id: 'minimal', name: 'Minimal suizo', prompt: 'Diseño suizo minimal: grid estricto, tipografía tipográfica, poco color, máxima claridad, bordes finos, sin decoración innecesaria.' },
    { id: 'bold-startup', name: 'Bold startup', prompt: 'Look startup moderno: gradients sutiles, cards flotantes, dark/light punchy, tipografía display, animaciones CSS ligeras, CTAs grandes.' },
    { id: 'local-service', name: 'Servicio local', prompt: 'Negocio de barrio: confianza, hero con foto/placeholder, horarios, teléfono sticky o destacado, reseñas, zona de servicio, mapa o dirección. CTA WhatsApp/llamar prioritario.' },
    { id: 'ecommerce-lite', name: 'E-commerce lite', prompt: 'Vitrina de productos simple: grid de cards, precio, CTA comprar/consultar, sin backend real. Filtros visuales opcionales. Mobile-first.' },
    { id: 'booking-first', name: 'Booking first', prompt: 'Orientado a reserva: CTA principal «Reservar», slots horarios visuales, urgencia de agenda, formularios cortos, confirmación clara.' },
    { id: 'storytelling', name: 'Storytelling', prompt: 'Narrativa de marca: historia del negocio, timeline, valores, equipo, cerrar con CTA humano. Ritmo de lectura editorial.' },
    { id: 'mobile-app-feel', name: 'App-like mobile', prompt: 'Sensación app nativa: bottom bar, chips, cards táctiles, tipografía grande, safe-areas, gestos visuales. Mobile-first extremo.' },
    { id: 'performance', name: 'Performance CSS', prompt: 'CSS minimal, sin libs, estructura critical-ish, poco peso, fuentes limitadas (máx 2), HTML corto y eficaz. Evita sombras pesadas y filtros costosos.' },
    { id: 'bilingual-ready', name: 'ES/EN ready', prompt: 'Estructura lista para 2 idiomas (atributos data-i18n en nodos clave). Copy principal en el idioma del BRIEF/negocio. Comentarios claros para traducción.' },
    { id: 'dark-mode', name: 'Dark UI', prompt: 'Interfaz oscura premium, acentos de marca, contraste cuidado, glow sutil en CTAs, superficies en capas (elevación).' },
    { id: 'print-elegant', name: 'Editorial print', prompt: 'Estética revista: serif en titulares, columnas, pull-quotes, ritmo vertical de lectura, márgenes generosos.' },
    { id: 'trust-medical', name: 'Confianza (salud/legal)', prompt: 'Tono serio profesional: credenciales, avisos legales sutiles, claridad, sin hype, CTA de contacto formal, tipografía sobria.' },
    { id: 'food-hospitality', name: 'Food & hospitality', prompt: 'Carta visual, ambiente, horarios, reserva/pedido, hero apetecible (placeholders CSS elegantes), CTA reservar/pedir.' }
];
export function brandIconHtml(name?: unknown): string {
    const key= String(name || '').toLowerCase().replace(/\s+/g, '');
    const map: Record<string, string> = {
openai: 'openai', anthropic: 'anthropic', google: 'google', gemini: 'google',
xai: 'xai', meta: 'meta', mistral: 'mistral', deepseek: 'deepseek', qwen: 'qwen',
puter: 'puter', openrouter: 'openrouter', orcarouter: 'orcarouter', pollinations: 'pollinations',
huggingface: 'huggingface', stability: 'stability', fal: 'fal',
elevenlabs: 'elevenlabs', midjourney: 'midjourney', cohere: 'cohere'
    };
    const k = map[key] || key;
    if (BRAND_ICO[k])
        return '<span class="brand-ico" aria-hidden="true">' + BRAND_ICO[k] + '</span>';
    return '<span class="brand-ico brand-ico-fallback">' + String(name || '?').slice(0, 1).toUpperCase() + '</span>';
}
