import { needsBookingSector, hasBookingSignals } from '../comercial/booking';
export function bandOf(p: number) {
    return p >= 70 ? 'alta' : p >= 45 ? 'media' : 'baja';
}
export function calcProb(_b?: unknown) {

    return null;
}
export interface SuggestBiz {
website?: string;
sector?: string;
reviews?: number;
rating?: number;
}
export function suggest(b: SuggestBiz) {
    const reviews = b.reviews || 0;
    const rating = b.rating || 0;
    const o = [
        ['ficha-vende', 'Ficha Google sin maximizar: pack ficha que vende en 10 días.']
    ];
    if (!b.website)
o.push(['web-pro', 'Sin página web: propuesta directa con reservas.']);
    if (needsBookingSector(b) && !hasBookingSignals(b)) {
o.unshift(['booking-setup', 'Sector de citas sin reservas online: calendario / Booksy / WA estructurado.']);
o.push(['chatbot', 'Bot de citas 24/7 para no perder llamadas.']);
    }
    if (reviews >= 80)
o.push(['repu', reviews + ' reseñas activas: hay que gestionarlas.']);

    if (rating >= 4.4)
o.push(['seo-local', rating + ' estrellas: capitalizar demanda con SEO local.']);
o.push(['gbp', 'Ficha Google optimizada convierte búsquedas de zona.']);
    return o.slice(0, 4);
}
export function potMRR(_b?: unknown): number | null {

    return null;
}

export function potMRRTotal(list: readonly unknown[]): number | null {
    let known = 0;
    let sum = 0;
    for (const b of list) {
        const v = potMRR(b);
        if (v != null) {
known++;
sum += v;
        }
    }
    return known ? sum : null;
}
