import {
isAdminUser, isJefeUser, canManageTeamUser, needsPipeApprovalUser,
canWriteUser, featureOnFor, roleLabelOf } from './auth';
import { getUsers, setUsersSlice, syncUsersFromS } from '../../store/slices/users';
import type { UserItem } from '../../store/slices/users';
import { getAuth, setAuthSlice, syncAuthFromS } from '../../store/slices/auth';
import { getAdmin, setAdminSlice, syncAdminFromS } from '../../store/slices/admin';
import { getWorkMode, setWorkModeSlice, syncWorkModeFromS } from '../../store/slices/workMode';

import { toast as toastDirect } from '../../lib/dom';
import { storeDel as storeDelDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

import { resolveAct, registerAct } from '../../lib/events';

import { SERVICES } from '../comercial/svcatalog';
function logActivityDirect(...a: unknown[]): void {
  try {

    const f = resolveAct('logActivity');
    if (typeof f === 'function') f(...a);
  } catch { /* sin admin: noop */ }
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

export function ensureAdminCatalogData(featureMeta?: Array<[string, string]>): void {

  try {
syncAdminFromS();
  } catch {
    return;
  }
  try {
    if (!getAdmin()) return;
  } catch {
    return;
  }
  const adm = getAdmin() || {};
  const rawCat = (adm).catalog;
  const cat = rawCat && typeof rawCat === 'object' ? Object.assign({}, rawCat) : {};
  const rawFeat = (adm).features;
  const feat = rawFeat && typeof rawFeat === 'object' ? Object.assign({}, rawFeat) : {};
  try {

    const sv = SERVICES;
    if (sv && Array.isArray(sv)) {
sv.forEach((x) => {

        const k = x[0];
        if (typeof k !== 'string') return;
        if (cat[k] === undefined) cat[k] = true;
      });
    }
  } catch (e) {
safeCatchDirect(e, 'auth');
  }
  (featureMeta || []).forEach((f) => {
    if (feat[f[0]] === undefined) feat[f[0]] = true;
  });
  try {
setAdminSlice({ catalog: cat, features: feat });
  } catch (e) {
safeCatchDirect(e, 'auth');
  }
}

export function ensureUserWorkModesData(): void {
  let users: UserItem[] = [];
  try {
syncUsersFromS();
users = getUsers() || [];
  } catch {
    return;
  }
  const fixed = (users || []).map((u) => {
    if (u && u.workMode !== 'sell' && u.workMode !== 'full') {
      return { ...u, workMode: u.role === 'admin' ? 'full' : 'sell' };
    }
    return u;
  });
  try {
setUsersSlice(fixed);
  } catch {
    /* noop */
  }
}

export function currentUserData(): UserItem | null {
syncUsersFromS();
syncAuthFromS();
  const users = getUsers() || [];
  const a = getAuth() || {};
  const uid = a.userId;
  if (!uid) return null;
  return users.find((x) => x && x.id === uid && x.active !== false) || null;
}

export function effectiveWorkModeData(): string {
  const u = currentUserData();
  if (u && (u.workMode === 'sell' || u.workMode === 'full')) return u.workMode;
  try {
syncWorkModeFromS();
    return getWorkMode() === 'sell' ? 'sell' : 'full';
  } catch {
    return 'full';
  }
}

export function isAdminData(): boolean {
  return isAdminUser(currentUserData());
}

export function isJefeData(): boolean {
  return isJefeUser(currentUserData());
}

export function canManageTeamData(): boolean {
  return canManageTeamUser(currentUserData());
}

export function needsPipeApprovalData(): boolean {
  return needsPipeApprovalUser(currentUserData());
}

export function canWriteData(): boolean {
  return canWriteUser(currentUserData());
}

export function featureOnData(key?: string): boolean {
syncAdminFromS();
  const adm = getAdmin() || {};
  return featureOnFor((adm).features, key ?? '', isAdminData(), canManageTeamData());
}

export function isLoggedInData(): boolean {
syncAuthFromS();
  const a = getAuth() || {};
  return !!a.loggedIn;
}

export function roleLabelData(role?: string): string {
  return roleLabelOf(role);
}

export function loginCore(u: string, p: string, demo?: { user: string; pass: string }): { ok: boolean; userId?: string; error?: 'empty' | 'noready' | 'bad' } {
  const user = String(u || '').trim();
  const pass = String(p || '');
  if (!user || !pass) return { ok: false, error: 'empty' };
  const demoUser = (demo && demo.user) || '';
  const demoPass = (demo && demo.pass) || '';
  const okDemo = !!demoUser && user === demoUser && pass === demoPass;
syncUsersFromS();
  const users = getUsers() || [];
  if (!user) return { ok: false, error: 'empty' };
  let ok = okDemo;
  let okRow: UserItem | null = null;
  if (ok) {
okRow = users.find((x) => x && x.id === 'u-admin') || null;
  }
  if (!ok) {
okRow = users.find((x) => x && x.active !== false &&
      (x.email === user || x.name === user || x.login === user) &&
      typeof x.pass === 'string' && x.pass.length > 0 && x.pass === pass) || null;
ok = !!okRow;
  }
  if (!ok) return { ok: false, error: 'bad' };
syncAuthFromS();
  try {
logActivityDirect('Login', 'auth');
  } catch (e) {
safeCatchDirect(e, 'auth');
  }

  try {
setAuthSlice({ loggedIn: true, userId: okRow ? okRow.id ?? 'u-admin' : 'u-admin' });
  } catch (e) {
safeCatchDirect(e, 'auth');
    return { ok: false, error: 'noready' };
  }
  try {
ensureUserWorkModesData();
  } catch (e) {
safeCatchDirect(e, 'auth');
  }
  try {
setWorkModeSlice(effectiveWorkModeData());
  } catch {
    try {
setWorkModeSlice('full');
    } catch (e2) {
safeCatchDirect(e2, 'auth');
    }
  }
persistNow();
  return { ok: true, userId: okRow ? okRow.id ?? 'u-admin' : 'u-admin' };
}

export function logoutCore(): void {

  try {
storeDelDirect('mialike.secure.token');
storeDelDirect('mialike.secure.user');
  } catch (e) {
safeCatchDirect(e, 'auth');
  }
  try {
logActivityDirect('Logout', 'auth');
  } catch (e) {
safeCatchDirect(e, 'auth');
  }
syncAuthFromS();
  try {
    
    setAuthSlice({ ...getAuth(), userId: null, loggedIn: false });
  } catch (e) {
safeCatchDirect(e, 'auth');
  }
persistNow();
toastDirect('Sesión cerrada');
}

export const ROLES: Record<string, { label: string; level: number; desc: string }> = {
admin: { label: 'Admin', level: 4, desc: 'Todo: equipo y roles, claves de equipo, módulos Admin y Osint. Sus cierres no piden aprobación y usa cualquier API.' },
jefe: { label: 'Jefe comercial', level: 3, desc: 'Gestiona el equipo (altas, roles, activar/desactivar). Sin módulos Admin ni Osint. Sus cierres no piden aprobación.' },
comercial: { label: 'Comercial', level: 2, desc: 'Vende por WhatsApp/Email con leads del piloto. Sus cierres piden aprobación. Usa las APIs que le actives.' },
agent: { label: 'Agente', level: 2, desc: 'Como comercial: vende y sus cierres piden aprobación. Usa las APIs que le actives.' },
viewer: { label: 'Solo lectura', level: 1, desc: 'Solo mira: no puede escribir ni cambiar nada.' } };

export const FEATURE_META: Array<[string, string]> = [
    ['panel', 'Panel'],
    ['agenda', 'Agenda'],
    ['radar', 'Radar'],
    ['analisis', 'Análisis 360'],
    ['term', 'Chat IA'],
    ['bots', 'Bots IA'],
    ['scanners', 'Escáneres'],
    ['mapa', 'Cartera'],
    ['score', 'Score'],
    ['datos', 'Datos'],
    ['ia', 'Modelos IA'],
    ['webs', 'Webs'],
    ['clientes', 'Clientes DB'],
    ['webbook', 'Web citas'],
    ['shops', 'Tiendas'],
    ['smm', 'SMM'],
    ['blockchain', 'Blockchain'],
    ['auto', 'Piloto Auto'],
    ['servicio', 'Auto-Servicio'],
    ['servicios', 'Catálogo servicios'],
    ['taller', 'Taller entrega'],
    ['propuestas', 'Propuestas'],
    ['campanas', 'Campañas'],
    ['pipeline', 'Pipeline'],
    ['entrega', 'Entrega'],
    ['smspool', 'SMSPool'],
    ['users', 'Usuarios'],
    ['admin', 'Administración'],
];
export const DEMO_LOGIN = { user: '', pass: '' };

export function ensureAdminCatalog() {
ensureAdminCatalogData(FEATURE_META);
}
export function ensureUserWorkModes() {
ensureUserWorkModesData();
}
export function currentUser() {
    return currentUserData();
}
export function effectiveWorkMode() {
    return effectiveWorkModeData();
}

export function isAdmin() {
    return isAdminData();
}
export function isJefe() {
    return isJefeData();
}

export function canManageTeam() {
    return canManageTeamData();
}

export function needsPipeApproval() {
    return needsPipeApprovalData();
}
export function canWrite() {
    return canWriteData();
}
export function featureOn(key?: string) {
    return featureOnData(key);
}
export function isLoggedIn() {
    return isLoggedInData();
}

export function roleLabel(role?: string) {
    return roleLabelData(role);
}

registerAct('isAdmin', () => isAdmin());
registerAct('currentUser', () => currentUser());

registerAct('ensureAdminCatalog', () => { ensureAdminCatalog(); });
registerAct('ensureUserWorkModes', () => { ensureUserWorkModes(); });
registerAct('effectiveWorkMode', () => effectiveWorkMode());
