interface WebShape {
website?: string;
web?: string;
}
interface ContactShape {
phone?: string;
email?: string;
}
interface HotShape extends WebShape, ContactShape {
stage?: string;
}
export const hasRealWeb = (b?: unknown) => {
    const o = b as WebShape | null | undefined;
    return !!(o && (o.website || o.web));
};
export const hasRealContact = (b?: unknown) => {
    const o = b as ContactShape | null | undefined;
    return !!(o && (((o.phone || '').replace(/\D/g, '').length >= 7) || o.email));
};
export const isHotBiz = (b?: unknown) => {
    const o = b as HotShape | null | undefined;
    return !!o && !hasRealWeb(o) && hasRealContact(o) && (o.stage === 'nuevo' || o.stage === 'contactado');
};

export const sortByReal = <T extends { reviews?: number | null; dist?: number | null }>(a: T[]): T[] => a.slice().sort((x, y) => ((y.reviews || 0) - (x.reviews || 0)) || ((x.dist != null ? x.dist : 1e9) - (y.dist != null ? y.dist : 1e9)));
