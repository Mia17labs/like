import { isoDial } from '../../lib/utils';
export function normalizePhone(b: { phone?: string; country?: string } | null) {
    if (!b || !b.phone)
        return '';
    let phone = String(b.phone).replace(/[^0-9]/g, '');
    if (phone.indexOf('00') === 0)
phone = phone.slice(2);
    const dial = (typeof isoDial === 'function') ? String(isoDial(b.country)).replace('+', '') : '';
    if (dial && phone.length >= 9 && phone.length <= 10)
phone = dial + phone;
    return phone;
}
