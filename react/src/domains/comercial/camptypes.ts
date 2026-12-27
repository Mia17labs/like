import { getBrandIcon, getDomainFavicon } from '../sistema/brands';

export interface CampType {
id: string; cat: string; name: string; platform: string;
logo: string; desc: string; steps: string[]; aiPrompt: string;
}
export const CAMP_TYPES: CampType[] = [
    { id: 'gads-search', cat: 'ads', name: 'Google Ads · Search', platform: 'Google Ads', logo: 'https://cdn.simpleicons.org/googleads/4285F4', desc: 'Anuncios de búsqueda local (servicio + ciudad). Ideal Pack Ficha / web.', steps: ['Elegir 8–15 keywords localizadas', 'Anuncio RSA con 15 títulos', 'Extensiones de ubicación y llamada', 'Presupuesto diario 8–25€', 'Optimizar CPA a 7 días'], aiPrompt: 'Crea un plan Google Ads Search local' },
    { id: 'gads-pmax', cat: 'ads', name: 'Google Ads · Performance Max', platform: 'Google Ads', logo: 'https://cdn.simpleicons.org/googleads/4285F4', desc: 'Campañas multi-canal de Google con creatividades IA.', steps: ['Asset group con logo y 5 imágenes', 'Señales de audiencia zona', 'Feed de servicios', 'Presupuesto 15–40€/día', 'Revisar insights semanales'], aiPrompt: 'Plan Performance Max para negocio local' },
    { id: 'gads-local', cat: 'ads', name: 'Google Ads · Local / Maps', platform: 'Google Ads', logo: 'https://cdn.simpleicons.org/googlemaps/4285F4', desc: 'Impulsa la ficha en Maps y búsquedas «cerca de mí».', steps: ['Vincular GBP', 'Ubicaciones y radio', 'Creatividades de escaparate', 'Llamadas y direcciones como KPI'], aiPrompt: 'Campaña Local Ads / Maps' },
    { id: 'meta-traffic', cat: 'ads', name: 'Meta Ads · Tráfico local', platform: 'Meta', logo: 'https://cdn.simpleicons.org/meta/0081FB', desc: 'Tráfico a WhatsApp o landing desde Facebook/Instagram.', steps: ['Público 5–15 km alrededor', 'Creatividad carrusel servicios', 'CTA WhatsApp', 'Presupuesto 10–30€/día', 'Retargeting 7 días'], aiPrompt: 'Meta Ads tráfico a WhatsApp para negocio local' },
    { id: 'meta-leads', cat: 'ads', name: 'Meta Ads · Formularios lead', platform: 'Meta', logo: 'https://cdn.simpleicons.org/facebook/1877F2', desc: 'Captura de leads nativos en Instagram/Facebook.', steps: ['Formulario corto (nombre, tel, interés)', 'Audiencia lookalike clientes', 'Oferta one-shot 249€', 'CRM → Pipeline MiaLike'], aiPrompt: 'Meta Lead Ads para pack one-shot' },
    { id: 'tiktok-spark', cat: 'ads', name: 'TikTok Ads · Spark', platform: 'TikTok', logo: 'https://cdn.simpleicons.org/tiktok/ffffff', desc: 'Anuncios con vídeo nativo del negocio o UGC.', steps: ['3 vídeos 9:16 de 15s', 'Hook en 2s', 'CTA a WA o web', 'Test A/B creatividades'], aiPrompt: 'TikTok Spark Ads local' },
    { id: 'wa-broadcast', cat: 'msg', name: 'WhatsApp · Ráfaga comercial', platform: 'WhatsApp', logo: 'https://cdn.simpleicons.org/whatsapp/25D366', desc: 'Secuencia de 3 toques a leads calientes sin llamar.', steps: ['Día 0: mensaje + prototipo', '+48h seguimiento objeción', '+6 días cierre one-shot', 'Registrar en Pipeline'], aiPrompt: 'Secuencia WhatsApp 3 toques prospección local' },
    { id: 'email-drip', cat: 'msg', name: 'Email · Secuencia 3 toques', platform: 'Email', logo: 'https://cdn.simpleicons.org/gmail/EA4335', desc: 'Clásica drip: valor → prueba social → oferta.', steps: ['Email 1 valor (caso)', 'Email 2 prueba social', 'Email 3 oferta limitada', 'Usar EmailJS o Gmail'], aiPrompt: 'Secuencia email 3 toques ES/IT' },
    { id: 'seo-local', cat: 'organic', name: 'SEO local · 30 días', platform: 'SEO', logo: 'https://cdn.simpleicons.org/googlesearchconsole/4285F4', desc: 'Contenidos y fichas para rankear en ciudad + servicio.', steps: ['Keyword map ciudad', '3 landings servicio', 'GBP posts semanales', 'Citations NAP', 'Reviews plan'], aiPrompt: 'Plan SEO local 30 días' },
    { id: 'gbp-boost', cat: 'local', name: 'Google Business · Boost', platform: 'GBP', logo: 'https://cdn.simpleicons.org/google/4285F4',  desc: 'Optimización de ficha + reseñas + posts.', steps: ['Fotos profesionales', 'Categorías secundarias', '10 posts / mes', 'Pedir reseñas post-servicio', 'Productos/servicios en ficha'], aiPrompt: 'Plan optimización Google Business Profile' },
    { id: 'content-reels', cat: 'organic', name: 'Contenido · 12 reels/mes', platform: 'Orgánico', logo: 'https://cdn.simpleicons.org/instagram/E4405F', desc: 'Calendario de reels/TikTok para autoridad local.', steps: ['Pilares: antes/después, tips, ofertas', 'Batch grabación', 'CapCut', 'CTA a WA en bio'], aiPrompt: 'Calendario 12 reels mensuales negocio local' },
    { id: 'season-bf', cat: 'season', name: 'Temporada · Black Friday local', platform: 'Multi', logo: 'https://cdn.simpleicons.org/shopify/95BF47', desc: 'Oferta limitada 7–14 días con urgency.', steps: ['Oferta pack descuento', 'Ads + WA + email', 'Landing countdown', 'Stock/cupos'], aiPrompt: 'Campaña Black Friday para agencia local' },
    { id: 'season-navidad', cat: 'season', name: 'Temporada · Navidad / Reyes', platform: 'Multi', logo: 'https://cdn.simpleicons.org/googlecalendar/4285F4', desc: 'Regalos, menús, horarios especiales.', steps: ['Creatividades festivas', 'Horarios en GBP', 'Promo «reserva ya»', 'Remarketing'], aiPrompt: 'Campaña Navidad negocio local' },
    { id: 'ai-copy', cat: 'ai', name: 'IA · Pack creatividades Ads', platform: 'IA', logo: '',  desc: 'Genera con IA: 10 títulos, 5 descripciones, 3 hooks vídeo.', steps: ['Choose model en Chat IA', 'Brief del negocio', 'Exportar a Google/Meta', 'Test A/B'], aiPrompt: 'Genera 10 títulos RSA, 5 descripciones y 3 hooks de vídeo' },
    { id: 'ai-landing', cat: 'ai', name: 'IA · Landing de campaña', platform: 'IA', logo: 'https://cdn.simpleicons.org/googlechrome/4285F4', desc: 'Landing one-page orientada a la campaña activa.', steps: ['HTML en módulo Webs', 'CTA WhatsApp', 'Pixel Meta/Google', 'A/B headline'], aiPrompt: 'Estructura de landing para campaña de conversión local' },
    { id: 'retarget', cat: 'ads', name: 'Remarketing 7–14 días', platform: 'Multi', logo: 'https://cdn.simpleicons.org/googleanalytics/F9AB00', desc: 'Recupera visitas web y abiertos de email.', steps: ['Pixel / tag', 'Audiencia visitantes 7d', 'Anuncio prueba social', 'Excluir clientes'], aiPrompt: 'Plan remarketing 14 días' },
    { id: 'partner-local', cat: 'local', name: 'Partners locales', platform: 'Offline+', logo: '',  desc: 'Canjes con negocios complementarios de la zona.', steps: ['Lista 10 partners', 'Canje servicios', 'Post cruzado', 'Medición leads'], aiPrompt: 'Plan de partnerships locales' },
    { id: 'review-engine', cat: 'local', name: 'Motor de reseñas', platform: 'GBP', logo: 'https://cdn.simpleicons.org/google/4285F4', desc: 'Sistema para pedir y responder reseñas cada semana.', steps: ['Plantilla WA post-servicio', 'QR en local', 'Respuesta <24h', 'Meta 8 reseñas/mes'], aiPrompt: 'Sistema de captación de reseñas Google' }
];
export function campTypeById(id?: string): CampType | undefined {
    return CAMP_TYPES.find(function (c) {
        return c.id === id;
    });
}
export interface CampTypeRow {
logo?: string;
platform?: string;
name?: string;
}
export function campTypeLogoSrc(c: CampTypeRow): string {
    let src = c.logo || '';
    if (!src) {
        const plat = String(c.platform || c.name || 'google.com');
src = getBrandIcon(plat, { size: 64 }) || '';
        if (!src) {
src = getDomainFavicon(plat, { size: 64 });
        }
        if (!src) {
            const dom = plat.toLowerCase().replace(/\s+/g, '');
src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(dom.indexOf('.') < 0 ? dom + '.com' : dom) + '&sz=64';
        }
    }
    return src;
}
export function campTypeLogoHtml(c: CampTypeRow) {
    const src = campTypeLogoSrc(c);
    return '<img class="camp-type-logo" src="' + src + '" width="28" height="28" alt="" loading="lazy" data-hide-on-error">';
}
