import { logoFallbackDataUri, favUrl, isFavDead } from '../sistema/brands';

export function probeFavicon(domain: string, size: number, onDone: (url: string) => void, tryIdx?: number): () => void {
    
    if (isFavDead(domain)) {
onDone('');
        return function cancel() { /* */ };
    }
    
    let t: ReturnType<typeof setTimeout> | null = null;
    let probe: HTMLImageElement | null = null;
    let dead = false;
    function attempt(_i: number) {
        if (dead || typeof Image === 'undefined') {
onDone('');
            return;
        }
        const p: HTMLImageElement = new Image();
probe = p;
p.decoding = "async";
        const url = favUrl(domain, size || 64);
t = setTimeout(function () { t = null; p.src = ""; if (!dead) onDone(''); }, 3500);
p.onload = function () {
            if (t) clearTimeout(t);
t = null;
            if (!dead)
onDone(url);
        };
p.onerror = function () { if (t) clearTimeout(t); t = null; if (!dead) onDone(''); };
p.src = url;
    }
attempt(tryIdx || 0);
    return function cancel() {
dead = true;
        if (t) clearTimeout(t);
t = null;
        if (probe) {
probe.onload = null;
probe.onerror = null;
        }
    };
}
export function faviconUpgrade(img: HTMLImageElement, domain: string, size: number, tryIdx: number) {
    if (!img || !domain)
        return;
    if (img.dataset.upgrading)
        return;
img.dataset.upgrading = "1";
probeFavicon(domain, size, function (url: string) {
        if (url && img.isConnected) {
img.removeAttribute('data-fav-try');
img.src = url;
        }
        delete img.dataset.upgrading;
    }, tryIdx);
}
export function imgOnErrorFallback(el?: HTMLImageElement | null, label?: string, bg?: string) {
    if (!el)
        return;

    if (el.dataset.fb && /^data:/i.test(el.getAttribute('src') || ''))
        return;
el.dataset.fb = "1";
el.src = logoFallbackDataUri(label || el.alt || "?", bg);
el.hidden = false;
}

export {};
