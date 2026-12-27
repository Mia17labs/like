import { needsBookingSector, hasBookingSignals } from '../comercial/booking';
import { bizLang } from '../sistema/lang';
export interface ScanBiz {
id?: string;
name?: string;
city?: string;
country?: string;
sector?: string;
phone?: string;
website?: string;
reviews?: number | null;
rating?: number | null;
signals?: { ficha?: number | null; social?: number | null };
}
export interface ScanGap {
id?: string;
sev?: string;
title?: string;
why?: string;
pitch?: string;
packs?: string[];
}
export function scanGaps(b: ScanBiz) {
    const gaps = [];

    const ficha = (b.signals && b.signals.ficha != null) ? b.signals.ficha : null;
    const social = (b.signals && b.signals.social != null) ? b.signals.social : null;
    const rev = b.reviews || 0;
    const rating = b.rating || 0;
    const hasPhone = !!(b.phone && String(b.phone).replace(/\D/g, '').length >= 7);
    if (!hasPhone) {
gaps.push({
id: 'no_phone',
sev: 'high',
title: 'Sin teléfono visible',
why: 'El cliente no puede llamar ni escribir por WhatsApp desde Google.',
pitch: 'Pack Contacto 30s / Landing + WhatsApp',
packs: ['contact-30s', 'landing-wa', 'wa']
        });
    }
    if (ficha == null) {
        /* */
    }
    else if (ficha <= 2) {

gaps.push({
id: 'weak_gbp',
sev: 'high',
title: 'Ficha Google incompleta (' + ficha + '/5 campos)',
why: 'Faltan datos básicos en la ficha: Maps no te recomienda.',
pitch: 'Reparación ficha Google (7 días)',
packs: ['gbp-fix', 'ficha-vende', 'gbp']
        });
    }
    else if (ficha === 3) {
gaps.push({
id: 'gbp_okish',
sev: 'med',
title: 'Ficha mejorable (' + ficha + '/5 campos)',
why: 'Hay base, pero faltan campos que Google premia.',
pitch: 'Optimización ficha + posts',
packs: ['gbp-fix', 'gbp']
        });
    }
    if (rev === 0) {
gaps.push({
id: 'no_reviews',
sev: 'high',
title: 'Cero reseñas',
why: 'Sin prueba social, pierdes frente a cualquiera con 10+ reseñas.',
pitch: 'Sprint reseñas 30 días',
packs: ['sprint-resenas', 'reputation-rescue', 'repu']
        });
    }
    else if (rev < 12) {
gaps.push({
id: 'few_reviews',
sev: 'med',
title: 'Pocas reseñas (' + rev + ')',
why: 'Los líderes locales suelen tener 20–80. Estás por debajo.',
pitch: 'Captura y respuesta de reseñas',
packs: ['sprint-resenas', 'review-reply', 'repu']
        });
    }
    if (rating > 0 && rating < 4.0) {
gaps.push({
id: 'low_rating',
sev: 'high',
title: 'Valoración baja (' + rating + '★)',
why: 'Debajo de 4★ frena casi todas las decisiones de compra locales.',
pitch: 'Rescate de reputación 30 días',
packs: ['reputation-rescue', 'review-reply']
        });
    }
    else if (rating > 0 && rating < 4.3) {
gaps.push({
id: 'mid_rating',
sev: 'med',
title: 'Valoración mejorable (' + rating + '★)',
why: 'El umbral cómodo del cliente suele ser 4.3+.',
pitch: 'Gestión de reseñas pro',
packs: ['review-reply', 'repu']
        });
    }
    if (!b.website) {
gaps.push({
id: 'no_web',
sev: 'high',
title: 'Sin web propia',
why: 'Quien busca en Google no tiene a dónde aterrizar ni cómo reservar online.',
pitch: 'Landing o Web esencial',
packs: ['landing-wa', 'web-es', 'ficha-vende']
        });
    }
    if (needsBookingSector(b) && !hasBookingSignals(b)) {
gaps.push({
id: 'no_booking',
sev: 'high',
title: 'Sin sistema de citas / reservas online',
why: 'Sector de cita previa (peluquería, clínica, belleza, etc.) sin Booksy/Treatwell/calendario visible. Pierden huecos y siguen al teléfono.',
pitch: 'Reservas / citas online + recordatorios',
packs: ['booking-setup', 'chatbot', 'contact-30s', 'landing-wa']
        });
    }
    else if (needsBookingSector(b) && hasBookingSignals(b)) {
        /* */
    }
    if (social != null && social < 35) {
gaps.push({
id: 'no_social',
sev: 'low',
title: 'Poca presencia en redes',
why: 'No es prioritario, pero un boost inicial ayuda a la confianza.',
pitch: 'Kit social / SMM de arranque',
packs: ['social', 'smm-pack']
        });
    }
    if (rev < 15 || (rating > 0 && rating < 4.4) || (ficha != null && ficha <= 2)) {
gaps.push({
id: 'behind_comp',
sev: 'med',
title: 'Por detrás del típico líder local',
why: 'Rivales con más reseñas o mejor ficha absorben las búsquedas de zona.',
pitch: 'Informe competencia + plan de igualar',
packs: ['comp-report', 'gbp-fix', 'sprint-resenas']
        });
    }

    const sevRank: Record<string, number> = {
high: 0,
med: 1,
low: 2
    };
gaps.sort(function (a: ScanGap, b: ScanGap) {
        const ra = sevRank[a.sev ?? ''];
        const rb = sevRank[b.sev ?? ''];
        return (ra == null ? 3 : ra) - (rb == null ? 3 : rb);
    });
    return gaps;
}
export function filterGapsForTab(gaps: ScanGap[], tab: string) {
    if (tab === 'gbp')
        return gaps.filter(function (g: ScanGap) {
            return /gbp|weak_gbp|gbp_okish|no_phone|no_web/.test(g.id || '');
        });
    if (tab === 'contact')
        return gaps.filter(function (g: ScanGap) {
            return /no_phone|no_web|contact|no_booking|booking/.test(g.id || '');
        });
    if (tab === 'repu')
        return gaps.filter(function (g: ScanGap) {
            return /review|rating|repu/.test(g.id || '');
        });
    if (tab === 'comp')
        return gaps.filter(function (g: ScanGap) {
            return /comp|behind|few_reviews|weak_gbp/.test(g.id || '');
        });
    if (tab === 'nap') {
        const g = gaps.filter(function (x: ScanGap) {
            return /no_phone|nap/.test(x.id || '');
        });
        if (!g.length)
g.push({
id: 'nap_check',
sev: 'low',
title: 'Revisar consistencia NAP',
why: 'Nombre, dirección y teléfono deben coincidir en Maps, web y directorios.',
pitch: 'Limpieza de datos NAP',
packs: ['nap-clean', 'gbp-fix']
            });
        return g;
    }
    return gaps;
}
export function runScannerOnList(tab: string, list: ScanBiz[]) {
    return list.map(function (b: ScanBiz) {
        const all = scanGaps(b);
        const gaps = filterGapsForTab(all, tab);
        const packs: string[] = [];
gaps.forEach(function (g: ScanGap) {
            (g.packs || []).forEach(function (p: string) {
                if (packs.indexOf(p) < 0)
packs.push(p);
            });
        });
        return {
id: b.id,
name: b.name,
city: b.city,
country: b.country,
sector: b.sector,
prob: null, 
phone: b.phone,
rating: b.rating,
reviews: b.reviews,
lang: bizLang(b),
gaps: gaps.slice(0, 5),
packs: packs.slice(0, 4),
topPitch: gaps[0] ? gaps[0].pitch : 'Mantener presencia local'
        };
    }).sort(function (a, b) {

        const ga = (a.gaps || []).length, gb = (b.gaps || []).length;
        if (gb !== ga)
            return gb - ga;
        return (b.reviews || 0) - (a.reviews || 0);
    });
}
