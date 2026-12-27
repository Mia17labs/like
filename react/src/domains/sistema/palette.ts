export function expandPalette(base3: string[]) {
    const c = (base3 || []).slice(0, 3);
    while (c.length < 3)
c.push('#0a84ff');
    function mix(hex: string, t: number, toward: string) {
hex = String(hex || '#888').replace('#', '');
        if (hex.length === 3)
hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        const n: number = parseInt(hex, 16);
        if (isNaN(n))
            return '#888888';
        let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        const tr = toward === 'white' ? 255 : 0, tg = tr, tb = tr;
r = Math.round(r + (tr - r) * t);
g = Math.round(g + (tg - g) * t);
b = Math.round(b + (tb - b) * t);
        return '#' + [r, g, b].map(function (x) {
            const s: string = Math.max(0, Math.min(255, x)).toString(16);
            return s.length < 2 ? '0' + s : s;
        }).join('');
    }
    function mid(a: string, b: string, t: number) {
a = String(a || '#888').replace('#', '');
b = String(b || '#888').replace('#', '');
        if (a.length === 3)
a = a[0] + a[0] + a[1] + a[1] + a[2] + a[2];
        if (b.length === 3)
b = b[0] + b[0] + b[1] + b[1] + b[2] + b[2];
        const na: number = parseInt(a, 16), nb: number = parseInt(b, 16);
        if (isNaN(na) || isNaN(nb))
            return '#888888';
        const ra = (na >> 16) & 255, ga = (na >> 8) & 255, ba = na & 255;
        const rb = (nb >> 16) & 255, gb = (nb >> 8) & 255, bb = nb & 255;
        const r: number = Math.round(ra + (rb - ra) * t);
        const g: number = Math.round(ga + (gb - ga) * t);
        const bl: number = Math.round(ba + (bb - ba) * t);
        return '#' + [r, g, bl].map(function (x) {
            const s: string = Math.max(0, Math.min(255, x)).toString(16);
            return s.length < 2 ? '0' + s : s;
        }).join('');
    }
    const primary = c[0], accent = c[1], bg = c[2];
    return [
primary,
accent,
bg,
mix(primary, 0.22, 'white'),
mix(primary, 0.4, 'black'),
mix(accent, 0.28, 'white'),
mix(accent, 0.42, 'black'),
mix(bg, 0.12, 'white'),
mix(bg, 0.3, 'black'),
mid(primary, accent, 0.5),
mid(accent, bg, 0.45),
mix(primary, 0.55, 'white')
    ];
}
