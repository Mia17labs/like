export function admMasked(v: string | null) {
    return v ? ('••••' + String(v).slice(-4)) : '';
}
