import { brandLogo } from '../sistema/brands';
import { scoreRankColor } from './scorecolor';
import { cleanModelTitle } from '../genera/models';
import type { AipRow } from '../../store/types';
export interface ScoreCascRow {
p: AipRow;
lvl: number;
}
export function resolveScoreCasc(slot: string | number | undefined, ranked: ScoreCascRow[], cur: string, onBrand: string | null, brandFilter: string | null) {
    const brands: Record<string, ScoreCascRow[]> = {};
ranked.forEach(function (x) {
        const b = x.p[2] || 'Other';
        if (!brands[b])
brands[b] = [];
brands[b].push(x);
    });
    const brandNames = Object.keys(brands).sort(function (a: string, b: string) {
        const pa = Math.max.apply(null, brands[a].map(function (x: ScoreCascRow) { return x.lvl; }));
        const pb = Math.max.apply(null, brands[b].map(function (x: ScoreCascRow) { return x.lvl; }));
        return pb - pa;
    });
    return {
brands: brandNames.map(function (b: string) {
            const logo = brandLogo(b);
            const top = Math.max.apply(null, brands[b].map(function (x: ScoreCascRow) { return x.lvl; }));
            const col = scoreRankColor(top);
            return { b: b, on: onBrand !== undefined && onBrand !== null ? b === onBrand : false, logo: logo || '', fg: col.fg, label: col.label, slot: slot };
        }),
rows: ranked.filter(function (x: ScoreCascRow) { return !brandFilter || (x.p[2] || 'Other') === brandFilter; }).map(function (x: ScoreCascRow, i: number) {
            const col = scoreRankColor(x.lvl);
            const id = x.p[0];
            return {
id: id, on: id === cur, argsJson: '[' + String(slot) + ',' + JSON.stringify(String(id)) + ']',
name: cleanModelTitle(x.p[3] || id), meta: x.p[2] || '', fg: col.fg, bg: col.bg, rank: i + 1
            };
        })
    };
}
