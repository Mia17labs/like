export function googleReviewUrl(b: { placeId?: string; name?: string; city?: string } | null) {
    if (b && b.placeId)
        return 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(b.placeId);
    const q = ((b && b.name) || '') + ' ' + ((b && b.city) || '');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q.trim() || 'mi negocio');
}

import QRCode from 'qrcode/lib/core/qrcode';

export function qrImgUrl(data: string, size?: number) {
    try {
        const s = Math.max(64, Math.min(1024, Number(size) || 280));
        const qr = QRCode.create(String(data || ''), { errorCorrectionLevel: 'M' });
        const n = qr.modules.size;
        if (!n) return '';
        let rects = '';
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                if (qr.modules.get(r, c)) rects += 'M' + c + ' ' + r + 'h1v1h-1z';
            }
        }
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" width="' + s + '" height="' + s + '" shape-rendering="crispEdges"><path fill="#ffffff" d="M0 0h' + n + 'v' + n + 'h-' + n + 'z"/><path fill="#000000" d="' + rects + '"/></svg>';
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    } catch {
        return '';
    }
}
