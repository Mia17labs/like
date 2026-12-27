export function emailFindNormalizeDomain(raw: string) {
    let s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (!s)
        return '';

    if (s.indexOf('@') > 0 && s.indexOf(' ') < 0) {
s = s.split('@').pop() || '';
    }
s = s.replace(/^https?:\/\//i, '').replace(/^\/\//, '');
s = s.split('/')[0].split('?')[0].split('#')[0];
s = s.replace(/:\d+$/, '');
s = s.replace(/^www\./, '');

s = s.replace(/[^a-z0-9.-]/g, '');
    if (s.indexOf('.') < 0)
        return s; 
    return s;
}
