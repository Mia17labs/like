export function smsStatusLabel(st?: string | number) {
    const m: Record<string, string> = {
1: 'Pendiente',
2: 'Expirado',
3: 'Completado',
4: 'Reenvío',
5: 'Cancelado',
6: 'Reembolsado',
7: 'Procesando',
8: 'Activando'
    };
    return m[st ?? 0] || ('Estado ' + st);
}
