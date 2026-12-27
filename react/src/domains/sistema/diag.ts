export interface DiagData {
biz: { name: string };
gaps: { title: string; why: string }[];
offer: { name: string; cta: string };
setup: number;
mrr?: number;
}
export function diagnosisWaText(d: DiagData | null) {
    if (!d)
        return '';
    const b = d.biz;
    const lines = ['Hola ' + b.name + ',', '', 'He revisado cómo os ven en Google. 3 puntos claros:'];
d.gaps.forEach(function (g, i) {
lines.push((i + 1) + ') ' + g.title + ' — ' + g.why);
    });
    if (!d.gaps.length)
lines.push('La base está bien; el salto es convertir búsquedas en citas.');
lines.push('', 'Propuesta: ' + d.offer.name + ' · ' + Math.round(d.setup) + '€ setup' + (d.mrr ? (' + ' + Math.round(d.mrr) + '€/mes') : ''));
lines.push(d.offer.cta);
    return lines.join('\n');
}
