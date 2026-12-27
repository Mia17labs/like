import { emailFindNormalizeDomain } from '../intel/enrich';
export function bizLang(b: { country?: string } | null) {
    const c = (b && b.country) || 'ES';
    if (c === 'IT')
        return 'it';
    if (c === 'PT')
        return 'pt';
    if (c === 'US' || c === 'GB' || c === 'UK')
        return 'en';
    return 'es';
}
export function bizLocale(b: { country?: string }) {
    const l = bizLang(b);
    return ({
es: 'es-ES',
it: 'it-IT',
pt: 'pt-PT',
en: 'en-US'
    })[l] || 'es-ES';
}
export function langLabel(code: string) {
    return ({
es: 'español',
it: 'italiano',
pt: 'portugués (Portugal)',
en: 'English (US)'
    })[code] || code;
}
export function bizDomain(b: { website?: string; websiteUri?: string; web?: string }) {
    let u = String((b && (b.website || b.websiteUri || b.web)) || '').trim();
    if (!u)
        return '';
    try {
        if (!/^https?:\/\//i.test(u))
u = 'https://' + u;
        const h = new URL(u).hostname.replace(/^www\./i, '');
        return h;
    }
    catch {
        return emailFindNormalizeDomain(u);
    }
}
