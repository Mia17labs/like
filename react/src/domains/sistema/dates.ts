export function isoDate(d: Date) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function isoDayUTC(d: Date = new Date()) {
    return d.toISOString().slice(0, 10);
}
export function hmsEs(d: Date = new Date()) {
    return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
export function dateTimeEs(d: Date | number | string) {
    return new Date(d).toLocaleString('es-ES');
}
export function dateEs(d: Date | number | string) {
    return new Date(d).toLocaleDateString('es-ES');
}
export function shortDateTimeEs(d: Date | number | string) {
    return new Date(d).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
