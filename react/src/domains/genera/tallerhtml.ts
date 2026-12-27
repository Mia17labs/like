import { esc } from '../../lib/dom';
import { waMeLink } from '../comercial/wa';
import type { BizItem } from '../../store/slices/biz';

export function safeHtmlLang(lang?: unknown): string {
    const v = String(lang || 'es');
    return /^[A-Za-z]{2}(-[A-Za-z]{2})?$/.test(v) ? v : 'es';
}
export function tallerFrameHtml(docHtml: string) {
    const src = String(docHtml || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;');

    return '<iframe class="taller-preview-frame" sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="' + src + '" title="Taller preview"></iframe>';
}
export function tallerMissionBar(pack: { accent?: string }, steps: string[]) {
    const accent = pack.accent || '#3d9bff';
    return '<div class="tm-bar" data-dyn="--pack-accent:' + accent + '">' +
steps.map(function (s: string, i: number) { return '<div class="tm-step"><span class="tm-num">' + (i + 1) + '</span><span>' + esc(s) + '</span></div>'; }).join('<div class="tm-line"></div>') +
'</div>';
}
export function tallerBizInputs(c: { b?: unknown; name?: string; city?: string; phone?: string; sector?: string }) {
    if (c.b)
        return '';
    return '<div class="at-field"><label class="atelier-field-label">Datos del negocio (sin ficha en cartera)</label><div class="atelier-meta-row">' +
'<input id="tallerName" class="input" value="' + esc(c.name === 'Vuestro negocio' ? '' : c.name) + '" placeholder="Nombre">' +
'<input id="tallerCity" class="input" value="' + esc(c.city) + '" placeholder="Ciudad">' +
'<input id="tallerPhone" class="input" value="' + esc(c.phone) + '" placeholder="Teléfono">' +
'<input id="tallerSector" class="input" value="' + esc(c.sector === 'negocio local' ? '' : c.sector) + '" placeholder="Sector">' +
'</div></div>';
}
export function tallerBuildCartaHTML(c: BizItem, itemsText: string, aiText: string) {
    const title = (c.name || 'Carta') + (c.city ? ' · ' + c.city : '');
    const lines = (itemsText || '').split('\n').map(function (l: string) {
        return l.trim();
    }).filter(Boolean);
    const bodyItems = lines.length ? lines.map(function (l: string) {
        return '<li><span>' + l.replace(/[<>]/g, '') + '</span></li>';
    }).join('') : '<li>[completar ítems]</li>';
    const extra = aiText ? '<div class="ai-note">' + String(aiText).replace(/[<>]/g, '').replace(/\n/g, '<br>') + '</div>' : '';
    const wa = c.phone ? waMeLink(c.phone, 'Hola, vi la carta de ' + (c.name || '')) : '';
    return '<!DOCTYPE html><html lang="' + safeHtmlLang(c.lang) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title.replace(/[<>]/g, '') + '</title>' +
'<style>*{box-sizing:border-box}body{font-family:system-ui,sans-serif;max-width:420px;margin:0 auto;padding:24px 16px;background:#0b0d12;color:#f2f2f2}' +
'h1{font-size:1.35rem;margin:0 0 4px}h1+p{opacity:.65;margin:0 0 20px;font-size:13px}' +
'ul{list-style:none;padding:0;margin:0}li{padding:12px 0;border-bottom:1px solid #2a2f3a;display:flex;justify-content:space-between;gap:12px;font-size:15px}' +
'a.btn{display:block;text-align:center;background:#25d366;color:#000;text-decoration:none;padding:14px;border-radius:12px;margin-top:24px;font-weight:700}' +
'.ai-note{margin-top:20px;font-size:13px;opacity:.8;line-height:1.45}.qr{text-align:center;margin-top:20px}img{border-radius:8px}</style></head><body>' +
'<h1>' + title.replace(/[<>]/g, '') + '</h1><p>Carta digital · MiaLike</p><ul>' + bodyItems + '</ul>' + extra +
        (wa ? ('<a class="btn" href="' + wa + '">WhatsApp</a>') : '') +
'</body></html>';
}
