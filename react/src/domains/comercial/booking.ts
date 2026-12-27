export interface BookingSectorBiz {
sector?: string;
primaryType?: string;
type?: string;
name?: string;
}
export function needsBookingSector(b: BookingSectorBiz) {
    const s = String((b && b.sector) || '').toLowerCase();
    const t = String((b && b.primaryType) || (b && b.type) || '').toLowerCase();
    const hay = s + ' ' + t + ' ' + (b.name || '').toLowerCase();
    const keys = ['peluquer', 'barber', 'belleza', 'estetic', 'salón', 'salon', 'spa', 'masaje', 'fisioter', 'dental', 'dentista', 'clínica', 'clinica', 'médic', 'medic', 'veterinar', 'tattoo', 'tatuaj', 'uñas', 'unas', 'nail', 'manicur', 'pedicur', 'psicolog', 'podolog', 'osteopat', 'nutricion', 'entrenador', 'gimnas', 'yoga', 'pilates', 'reserva', 'hotel', 'hostal', 'restaur', 'cafetería', 'cafeter', 'bar ', 'pub'];
    return keys.some(function (k) {
        return hay.indexOf(k) >= 0;
    });
}
export interface BookingSignalsBiz {
hasBooking?: boolean;
reservable?: boolean;
_bookingManual?: unknown;
website?: string;
websiteUri?: string;
mapsUri?: string;
bookingUrl?: string;
}
export function hasBookingSignals(b: BookingSignalsBiz) {
    if (b.hasBooking === true || b.reservable === true)
        return true;
    if (b.hasBooking === false && b._bookingManual)
        return false;
    const uri = String(b.website || b.websiteUri || b.mapsUri || '').toLowerCase();
    const blob = uri + ' ' + String(b.bookingUrl || '').toLowerCase();
    if (/booksy|treatwell|calendly|simplybook|setmore|reservo|covermanager|thefork|opentable|book\.|reserva|booking|appoint|cita|schedul|fresha|square\.site/.test(blob))
        return true;
    return false;
}
