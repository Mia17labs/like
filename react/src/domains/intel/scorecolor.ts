export function scoreRankColor(lvl: number | null) {

    const n = lvl ?? -1;
    if (n >= 4)
        return { bg: 'rgba(48,209,88,.18)', fg: '#30d158', bar: '#30d158', label: 'Top' };
    if (n >= 3)
        return { bg: 'rgba(56,225,255,.16)', fg: '#7ee8ff', bar: '#38e1ff', label: 'Strong' };
    if (n >= 2)
        return { bg: 'rgba(255,214,10,.12)', fg: '#ffd60a', bar: '#ffd60a', label: 'OK' };
    return { bg: 'rgba(255,255,255,.06)', fg: '#9aa3b5', bar: '#6b7280', label: 'Low' };
}
