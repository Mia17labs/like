export const DELIVERY_STEPS = [
    { id: 'brief', label: 'Brief firmado / datos del negocio' },
    { id: 'access', label: 'Accesos ficha Google / WA Business' },
    { id: 'gbp', label: 'Ficha Google optimizada' },
    { id: 'web', label: 'Landing / web publicada' },
    { id: 'booking', label: 'Sistema de citas activo (si aplica)' },
    { id: 'reviews', label: 'Flujo de pedir reseñas activo' },
    { id: 'handoff', label: 'Entrega al cliente + formación 15 min' },
    { id: 'mrr', label: 'Cobro recurrente / retainer activado' }
];
export function deliveryProgressOf(b: { delivery?: { done?: Record<string, unknown> } } | null, steps: { id: string }[]): { done: number; total: number; pct: number } {
    const list: Array<{ id: string }> = Array.isArray(steps) ? steps : [];
    const n = list.length;
    const done = list.filter(function (s) {
        return b && b.delivery && b.delivery.done && b.delivery.done[s.id];
    }).length;
    return {
done: done,
total: n,
pct: Math.round(done / n * 100)
    };
}
