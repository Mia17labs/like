import { bizLang } from '../sistema/lang';
import type { BizItem } from '../../store/slices/biz';
export function buildSubjects(b: BizItem) {
    const L = bizLang(b);
    const n = b.name || '';
    const r = b.rating || 0;
    const rev = b.reviews || 0;
    if (L === 'it')
        return ['Prototipo web gratuito per ' + n, n + ': ' + r + '★ e ' + rev + ' recensioni, ma senza sito'];
    if (L === 'pt')
        return ['Protótipo web gratuito para ' + n, n + ': ' + r + '★ e ' + rev + ' avaliações, sem site'];
    if (L === 'en')
        return ['Free website prototype for ' + n, n + ': ' + r + '★ from ' + rev + ' reviews — still no site'];
    return ['Prototipo web gratuito para ' + n, n + ': ' + r + '★ en reseñas pero sin web'];
}
