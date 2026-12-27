export function safeMediaUrl(u: string) {
u = String(u || '').trim();
    if (!u)
        return '';
    if (/^(https?:|blob:|data:image\/|data:video\/)/i.test(u)) {
        return u.replace(/"/g, '').replace(/'/g, '');
    }
    return '';
}
