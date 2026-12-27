export const TALLER_PACKS = [
    { id: 'pack-ficha', cat: 'Reputación', title: 'Ficha que vende', desc: 'Descripción GBP, posts, QR de reseñas y guión de respuesta.', icon: 'doc', accent: '#f5c542', svc: ['ficha-vende', 'gbp-fix', 'google-post', 'qr-card', 'review-qr'], ai: true, fields: ['strengths', 'services'], exports: ['txt', 'html', 'wa', 'canva'], out: 'text+qr' },
    { id: 'pack-resenas', cat: 'Reputación', title: 'Motor de reseñas', desc: 'QR + secuencia WhatsApp 14 días + respuestas tipo.', icon: 'star', accent: '#f5c542', svc: ['review-qr', 'qr-card', 'repu'], ai: true, fields: ['reviewGoal'], exports: ['txt', 'html', 'wa'], out: 'sequence' },
    { id: 'pack-wa', cat: 'Conversión', title: 'WhatsApp que convierte', desc: 'Enlace wa.me, QR, mensajes y CTA para la ficha.', icon: 'msg', accent: '#25d366', svc: ['wa-click', 'landing-wa', 'contact-30s'], ai: true, fields: ['waMsg'], exports: ['txt', 'html', 'wa', 'canva'], out: 'wa+qr' },
    { id: 'pack-horarios', cat: 'Presencia', title: 'Horarios correctos', desc: 'Texto listo, festivos y checklist de 48 horas.', icon: 'clock', accent: '#3d9bff', svc: ['hours-fix'], ai: false, fields: ['hours'], exports: ['txt', 'html'], out: 'checklist' },
    { id: 'pack-posts', cat: 'Presencia', title: '8 posts Google', desc: 'Calendario de un mes personalizado por sector.', icon: 'post', accent: '#3d9bff', svc: ['google-post'], ai: true, fields: ['postThemes'], exports: ['txt', 'canva', 'drive'], out: 'calendar' },
    { id: 'pack-carta', cat: 'Conversión', title: 'Carta / precios QR', desc: 'HTML móvil + QR + botón WhatsApp.', icon: 'menu', accent: '#25d366', svc: ['menu-digital'], ai: true, fields: ['menuItems'], exports: ['html', 'wa', 'drive'], out: 'html' },
    { id: 'pack-nap', cat: 'Presencia', title: 'NAP · directorios', desc: 'Nombre, dirección y teléfono + lista de directorios.', icon: 'map', accent: '#3d9bff', svc: ['nap-boost'], ai: false, fields: ['napExtra'], exports: ['txt', 'drive'], out: 'checklist' },
    { id: 'pack-fotos', cat: 'Presencia', title: 'Brief de fotos', desc: 'Lista de tomas por sector y orden de subida a Maps.', icon: 'cam', accent: '#8bb6fa', svc: ['photo-pack'], ai: true, fields: ['photoNotes'], exports: ['txt', 'canva'], out: 'shotlist' },
    { id: 'pack-citas', cat: 'Conversión', title: 'Citas por WhatsApp', desc: 'Guión de bot, FAQs y confirmación.', icon: 'cal', accent: '#25d366', svc: ['booking-setup', 'chatbot'], ai: true, fields: ['slotNotes'], exports: ['txt', 'wa', 'notion'], out: 'script' },
    { id: 'pack-lsa', cat: 'Ads', title: 'Local Services Ads', desc: 'Checklist de verificación, zonas y llamadas.', icon: 'ads', accent: '#f97316', svc: ['lsa-setup'], ai: true, fields: ['lsaZones'], exports: ['txt', 'drive'], out: 'checklist' },
    { id: 'pack-callads', cat: 'Ads', title: 'Call-only 7 días', desc: 'Brief, keywords y exclusiones para Google Ads.', icon: 'phone', accent: '#f97316', svc: ['click-call'], ai: true, fields: ['keywords'], exports: ['txt', 'googleAds'], out: 'brief' },
    { id: 'pack-entrega', cat: 'Post-venta', title: 'Onboarding ganado', desc: 'Email de bienvenida y checklist de entrega.', icon: 'check', accent: '#34d399', svc: ['ficha-vende'], ai: true, fields: ['deliverables'], exports: ['txt', 'html', 'gmail'], out: 'email' },
    { id: 'pack-propuesta', cat: 'Comercial', title: 'Propuesta 1 página', desc: 'Oferta cerrada con el precio que indiques.', icon: 'doc', accent: '#60a5fa', svc: [], ai: true, fields: ['offer', 'notes'], exports: ['txt', 'html', 'wa', 'gmail'], out: 'proposal' }
];
export function svcHasBuilder(id: string) {
    return TALLER_PACKS.some(function (p) {
        return (p.svc || []).indexOf(id) >= 0;
    });
}

import { getTaller } from '../../store/slices/taller';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

export function tallerPackData() {
  let id = 'pack-ficha';
  try {
    const t = getTaller() || {};
id = (t.pack as string) || 'pack-ficha';
  } catch (e) {
    try {
safeCatchDirect(e, 'services');
    } catch {
      /* noop */
    }
  }
  return TALLER_PACKS.find((p?) => p && p.id === id) || TALLER_PACKS[0];
}
