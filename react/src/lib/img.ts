import { getBrandRecord } from '../domains/sistema/brands';
import { imgOnErrorFallback, faviconUpgrade } from '../domains/io/assets';

export function bindImgFallbacks(root?: ParentNode | null): void {
root = root || (typeof document !== 'undefined' ? document : null);
    if (!root) return;
    const imgs = root.querySelectorAll
? root.querySelectorAll('img[data-hide-on-error], img[data-img-fallback], img[onerror]')
: [];
    for (let i = 0; i < imgs.length; i++) {
        const img = imgs[i];
        if (img.getAttribute('data-err-bound'))
            continue;
img.setAttribute('data-err-bound', '1');
img.removeAttribute('onerror');

        (function (node: Element) {
            if (!node.getAttribute('data-fav-domain') && !node.getAttribute('data-domain')) {
                const bk: string | null = node.getAttribute('data-brand');
                if (bk) {
                    const brec = getBrandRecord(bk);
                    if (brec && brec.domain)
node.setAttribute('data-fav-domain', brec.domain);
                }
            }
        })(img);
        (function (node: Element) {
            let loadTimer: ReturnType<typeof setTimeout> | null = null;
            function clearLoadTimer(): void {
                if (loadTimer) {
clearTimeout(loadTimer);
loadTimer = null;
                }
            }
            function favDomainOf(): string {
                return node.getAttribute('data-fav-domain') || node.getAttribute('data-domain') || '';
            }
            function imgFail(): void {
clearLoadTimer();
                if (node.hasAttribute('data-img-fallback')) {
                    const lbl = node.getAttribute('data-fallback-label') || '?';
                    const bgc = node.getAttribute('data-fallback-bg') || '#666';
imgOnErrorFallback(node as HTMLImageElement, lbl, bgc);
                    const dom: string = favDomainOf();
                    if (dom)
faviconUpgrade(node as HTMLImageElement, dom, 64, 0);
                    return;
                }
                if (node.hasAttribute('data-hide-on-error')) {
                    (node as HTMLElement).hidden = true;
                }
            }
node.addEventListener('error', imgFail);
node.addEventListener('load', clearLoadTimer);

loadTimer = setTimeout(function () {
loadTimer = null;
                if (!node.isConnected)
                    return;
                const him = node as HTMLImageElement;
                if (!him.complete || him.naturalWidth === 0)
imgFail();
            }, 4000);

            const him0 = node as HTMLImageElement;
            if (him0.complete && him0.naturalWidth === 0)
imgFail();
        })(img);
    }
}
