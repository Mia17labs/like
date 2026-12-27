export interface TeamUser {
role?: string;
active?: boolean;
}
export function isAdminUser(u?: TeamUser | null): boolean {
    return !!(u && u.role === 'admin' && u.active);
}
export function isJefeUser(u?: TeamUser | null): boolean {
    return !!(u && u.active && (u.role === 'jefe' || u.role === 'jefe_comercial'));
}

export function canManageTeamUser(u?: TeamUser | null): boolean {
    return isAdminUser(u) || isJefeUser(u);
}

export function needsPipeApprovalUser(u?: TeamUser | null): boolean {
    if (!u || !u.active)
        return false;
    if (u.role === 'admin' || u.role === 'jefe' || u.role === 'jefe_comercial')
        return false;
    return u.role === 'comercial' || u.role === 'agent';
}
export function canWriteUser(u?: TeamUser | null): boolean {
    return !!(u && u.active && u.role !== 'viewer');
}
export function featureOnFor(features: Record<string, unknown> | null | undefined, key: string, isAdm: boolean, canTeam: boolean): boolean {
    if (!features)
        return true;
    if (features[key] === false)
        return false;
    if ((key === 'admin' || key === 'osint') && !isAdm)
        return false;
    if (key === 'users' && !canTeam)
        return false;
    return true;
}
export function roleLabelOf(role?: string): string {
    const r = String(role || '').toLowerCase();
    if (r === 'admin')
        return 'admin';
    if (r === 'comercial')
        return 'comercial';
    if (r === 'manager')
        return 'manager';
    return r || 'usuario';
}
