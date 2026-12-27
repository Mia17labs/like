import { isoDial } from '../../lib/utils';
export function waMeLink(phone: string | null, text: string | null) {
    const p = String(phone || '').replace(/[^0-9]/g, '');
    const t = encodeURIComponent(text || '');
    return p ? ('https://wa.me/' + p + (t ? ('?text=' + t) : '')) : ('https://wa.me/?text=' + t);
}
export function normalizeWaPhone(raw: string, country: string) {
    let phone = String(raw || '').replace(/[^0-9]/g, '');
    if (phone.indexOf('00') === 0)
phone = phone.slice(2);
    const dial = (typeof isoDial === 'function') ? String(isoDial(country)).replace('+', '') : '';
    if (dial && phone.length >= 9 && phone.length <= 10)
phone = dial + phone;
    return phone;
}

import { probableMobile, toWa164 } from '../../lib/phone-kind';

export { probableMobile };

export function waIntroText(name?: string | null): string {
    const n = String(name || '').trim();
    return n ? ('Hola, le escribo por su negocio «' + n + '». ¿Le atiendo por WhatsApp?') : 'Hola, ¿le atiendo por WhatsApp?';
}

export function waFichaIntro(source: string | null | undefined, name?: string | null): string {
    const s = String(source || '').trim();
    if (s === 'google') return 'Hola, vi tu ficha en Google Places y me gustaría conocer más sobre tu negocio.';
    if (s === 'google-manual') return 'Hola, vi tu ficha en Google Maps y me gustaría conocer más sobre tu negocio.';
    return waIntroText(name);
}

export function waRowLink(raw: string | null | undefined, cc?: string | null, name?: string | null): string {
    if (!String(raw || '').trim()) return '';
    if (!probableMobile(raw, cc)) return '';
    return waMeLink(toWa164(String(raw || ''), String(cc || '')), waIntroText(name));
}

export function telHref(raw: string | null | undefined): string {
    const p = String(raw || '').replace(/\s+/g, '');
    return p ? ('tel:' + p) : '';
}
