export function pad2(n: number) { return n < 10 ? '0' + n : String(n); }
export function formatTimeParts(date: Date) {
    const d = date instanceof Date ? date : new Date(date);
    return {
h: pad2(d.getHours()),
m: pad2(d.getMinutes()),
s: pad2(d.getSeconds()),
day: d.getDate(),
month: d.getMonth(),
year: d.getFullYear(),
weekday: d.getDay(),
isoDate: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
    };
}
export function formatMoney(n: number, locale?: string) {
    const v = Math.round(Number(n) || 0);
    try {
        return new Intl.NumberFormat(locale || 'es-ES').format(v) + '\u00a0€';
    }
    catch {
        return v + ' €';
    }
}

interface _Svc { name?: string; setup?: number; mrr?: number; score?: number; inputPerM?: number; outputPerM?: number; [n: number]: string | number }
export function serviceLabel(svc?: _Svc | null): string {
    if (!svc)
        return '';
    return String(svc.name || svc[1] || '');
}
export function serviceEconomics(svc?: _Svc | null) {
    if (!svc)
        return { setup: 0, mrr: 0, score: 0 };
    return {
setup: svc.setup != null ? svc.setup : (svc[3] || 0),
mrr: svc.mrr != null ? svc.mrr : (svc[4] || 0),
score: svc.score != null ? svc.score : (svc[5] || 0)
    };
}

export function closeProbability(_biz?: unknown, _weights?: unknown) {
    return null;
}

export function potentialMrr(serviceIds: string[], svcMrrFn: (id: string) => number) {
    const ids = serviceIds || [];

    const fn = svcMrrFn;
    return ids.reduce(function (acc, id) {
        return acc + (typeof fn === 'function' ? fn(id) : 0);
    }, 0);
}
export function aipCostPerLead(model?: _Svc | null, tokensPerLead?: unknown) {
    if (!model)
        return 0;
    const inn = model.inputPerM != null ? model.inputPerM : Number(model[4] || 0);
    const out = model.outputPerM != null ? model.outputPerM : Number(model[5] || 0);
    const tok = (tokensPerLead || 2000) as number;
    return ((inn + out) / 1000000) * tok;
}
