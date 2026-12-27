import { getZone } from '../../store/slices/zone';
export function clfNormalizeCity(s: string | null) { return String(s || '').trim(); }
export interface GeoHit {
cc?: string;
pop?: number;
admin?: unknown;
name?: string;
source?: string;
label?: string;
country?: string;
}
export function filterGeoHitsByScope(rows: GeoHit[], scope: string) {
scope = scope || getZone().scope || 'all';
rows = rows || [];
    if (scope === 'all' || !scope)
        return rows.slice();

    if (scope === 'nat') {

        return rows.filter(function (x) {
            return (x.pop || 0) >= 100000 || !x.admin;
        });
    }
    if (scope === 'city') {
        return rows.filter(function (x) {
            return !!x.name && (x.pop || 0) < 5000000;
        });
    }
    return rows.slice();
}
