import type { ActName } from '../../lib/actNames';
import { getUsers, addUserSlice, patchUserSlice, deleteUserSlice, syncUsersFromS } from '../../store/slices/users';

import type { UserItem } from '../../store/slices/users';
import { getAuth, setAuthSlice, syncAuthFromS } from '../../store/slices/auth';
import { getAdmin, setAdminSlice, syncAdminFromS } from '../../store/slices/admin';
import { getAiKeys, setAiKeySlice, setAiKeysSlice, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { getConn, setConnSlice, syncConnFromS, deleteConnKey } from '../../store/slices/conn';

import { showView } from './hub-run';
import { setWorkModeSlice } from '../../store/slices/workMode';

import { getView } from '../../store/slices/view';

import { toast as toastDirect } from '../../lib/dom';
import { supabaseReady as supabaseReadyDirect } from '../../lib/supabase';
import { isServerProvider as isServerProviderDirect, hasServerKey as hasServerKeyDirect } from '../../lib/ai-edge';
import { teamKeySet as teamKeySetDirect } from '../../lib/ai-team';
import { auditServerFire as auditServerFireDirect } from '../../lib/audit-log';
import { persistKeys as persistKeysDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { clamp as clampDirect } from '../../lib/dom';

import { apiCanUseData, currentIdentityData as currentIdentity } from '../../lib/access';
export { apiCanUseData };

function auFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista */ }
  return null;
}
function isAdminDirect(...a: unknown[]): boolean {
  const f = auFn('isAdmin');
  return f ? !!f(...a) : false;
}
function ensureUserWorkModesDirect(...a: unknown[]): unknown {
  const f = auFn('ensureUserWorkModes');
  return f ? f(...a) : undefined;
}
function effectiveWorkModeDirect(...a: unknown[]): unknown {
  const f = auFn('effectiveWorkMode');
  return f ? f(...a) : undefined;
}
function applyWorkModeNavDirect(...a: unknown[]): void {
  const f = auFn('applyWorkModeNav');
  if (f) f(...a);
}
function updateWorkModeBtnDirect(...a: unknown[]): void {
  const f = auFn('updateWorkModeBtn');
  if (f) f(...a);
}
function renderUsersDirect(...a: unknown[]): void {
  const f = auFn('renderUsers');
  if (f) f(...a);
}
function renderNavUserDirect(): void {
  const f = auFn('renderNavUser');
  if (f) f();
}
function renderAdminApiKeysDirect(...a: unknown[]): void {
  const f = auFn('renderAdminApiKeys');
  if (f) f(...a);
}
function showViewDirect(v?: string): void {
  try {
showView(v);
  } catch { /* sin hub: noop */ }
}

import { resolveAct } from '../../lib/events';
function syncApiGateUIDirect(...a: unknown[]): void {
  try {

    const f = resolveAct('syncApiGateUI');
    if (typeof f === 'function') f(...a);
  } catch { /* sin mpick: noop */ }
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function persistKeysNow(): void {
  try {
persistKeysDirect();
  } catch {
    /* noop */
  }
}

interface _UserForm { name?: string; email?: string; role?: string; phone?: string; zone?: string }

function isAdminOk(): boolean {
  try {
    return !!isAdminDirect();
  } catch {
    return false;
  }
}

function clampNum(v: number, lo: number, hi: number): number {
  try {
    return clampDirect(v, lo, hi);
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
  return Math.min(hi, Math.max(lo, v));
}

function usersList(): UserItem[] {
syncUsersFromS();
  const u = getUsers();
  return Array.isArray(u) ? u : [];
}

export function auditEntry(msg?: unknown, cat?: string): void {
  try {
syncAdminFromS();
    const adm = getAdmin() || {};
    if (!Array.isArray(adm.audit)) setAdminSlice({ audit: [] });
    const me = currentIdentity();
    const cur: { ts: number; by: string; role: string; userId: string; cat: string; msg: string }[] = (getAdmin() && getAdmin().audit) || [];
setAdminSlice({
audit: [{
ts: Date.now(), by: me.name, role: me.role, userId: me.id,
cat: cat || 'admin', msg: String(msg || '') }].concat(cur).slice(0, 300) });
    
    try {
      auditServerFireDirect(cat || 'admin', String(msg || ''));
    } catch { /* noop */ }
  } catch (e) {
safeCatchDirect(e, 'adminAudit');
  }
}

export function logAppActivity(msg?: unknown, cat?: string): void {
auditEntry(msg, cat || 'app');
}

export function setUserWorkMode(userId?: string, mode?: string): { ok: boolean } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  const u = usersList().find((x) => x && x.id === userId);
  if (!u) return { ok: false };
patchUserSlice(userId as string, { workMode: mode === 'sell' ? 'sell' : 'full' });
auditEntry('Modo ' + mode + ' → ' + (u.name || userId));
persistNow();
  try {
    const a = getAuth() || {};
    if (a.userId === userId) {
setWorkModeSlice(mode);
applyWorkModeNavDirect();
updateWorkModeBtnDirect();
    }
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
  try {
    const a = getAuth() || {};
    void a;
    const vw = currentView();
    if (vw === 'users') renderUsersDirect();
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
toastDirect((u.name || 'Usuario') + ' · ' + (mode === 'sell' ? 'Solo vender' : 'Modo completo'));
  return { ok: true };
}

function currentView(): string {

  try {
    return getView() || '';
  } catch {
    return '';
  }
}

export function isValidEmail(email: string): boolean {
  const t = email.trim();
  const at = t.indexOf('@');
  if (!t || t.includes(' ') || at < 1 || t.lastIndexOf('@') !== at) return false;
  return t.slice(at + 1).includes('.');
}

export function addUserData(form?: _UserForm): { ok: boolean; warn?: string; id?: string } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  const name = String((form && form.name) || '');
  const email = String((form && form.email) || '');
  const role = (form && form.role) || 'comercial';
  const emailTrimmed = email.trim();
  if (!name.trim() || !emailTrimmed) {
toastDirect('Nombre y email obligatorios', 'warn');
    return { ok: false };
  }
  if (!isValidEmail(emailTrimmed)) {
toastDirect('Email inválido (ej: nombre@tu-dominio.com)', 'warn');
    return { ok: false };
  }
  const list = usersList();
  if (list.some((u) => u && String(u.email || '').toLowerCase() === emailTrimmed.toLowerCase())) {
toastDirect('Ese email ya existe', 'warn');
    return { ok: false };
  }
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
addUserSlice({
id, name: name.trim(), email: emailTrimmed, role,
active: true, createdAt: Date.now(), lastLogin: null,
phone: String((form && form.phone) || '').trim(),
zone: (form && form.zone) || 'ALL',
workMode: role === 'admin' ? 'full' : 'sell',
notes: role === 'comercial' ? 'Comercial · contacto por mensaje' : '' } as UserItem);
auditEntry('Alta usuario ' + name.trim() + ' (' + role + ')');
persistNow();
toastDirect('Usuario creado: ' + name.trim());
  return { ok: true, id };
}

export function setUserRoleData(id?: string, role?: string): { ok: boolean } {
  if (!isAdminOk()) return { ok: false };
  const list = usersList();
  const u = list.find((x) => x && x.id === id);
  if (!u) return { ok: false };
  if (u.role === 'admin' && role !== 'admin' && list.filter((x) => x && x.role === 'admin' && x.active).length <= 1) {
toastDirect('Debe quedar al menos un admin activo', 'warn');
renderUsersGuard();
    return { ok: false };
  }
patchUserSlice(id as string, { role });
auditEntry('Rol de ' + u.name + ' → ' + role);
persistNow();
renderUsersGuard();
renderNavUserGuard();
  return { ok: true };
}

function renderUsersGuard(): void {
  try {
renderUsersDirect();
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
}

function renderNavUserGuard(): void {
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
}

export function toggleUserActiveData(id?: string): { ok: boolean } {
  if (!isAdminOk()) return { ok: false };
  const list = usersList();
  const u = list.find((x) => x && x.id === id);
  if (!u) return { ok: false };
  if (u.role === 'admin' && u.active && list.filter((x) => x && x.role === 'admin' && x.active).length <= 1) {
toastDirect('Debe quedar al menos un admin activo', 'warn');
    return { ok: false };
  }
  const nowActive = !u.active;
patchUserSlice(id as string, { active: nowActive });
auditEntry((nowActive ? 'Activado' : 'Desactivado') + ' ' + u.name);
persistNow();
renderUsersGuard();
  return { ok: true };
}

export function removeUserData(id?: string): { ok: boolean } {
  if (!isAdminOk()) return { ok: false };
  const list = usersList();
  const u = list.find((x) => x && x.id === id);
  if (!u) return { ok: false };
  const me = currentIdentity();
  if (u.id === me.id) {
toastDirect('No puedes eliminarte a ti mismo', 'warn');
    return { ok: false };
  }
  if (u.role === 'admin' && list.filter((x) => x && x.role === 'admin' && x.active).length <= 1) {
toastDirect('Debe quedar al menos un admin', 'warn');
    return { ok: false };
  }
deleteUserSlice(id as string);
auditEntry('Eliminado ' + u.name);
persistNow();
renderUsersGuard();
toastDirect('Usuario eliminado');
  return { ok: true };
}

export function switchUserTo(id?: string): { ok: boolean } {
  
  try {
    if (supabaseReadyDirect()) {
toastDirect('Entrar como no disponible en modo servidor · usa el login real', 'warn');
      return { ok: false };
    }
  } catch { /* */ }
  if (!isAdminOk()) {
toastDirect('Solo un administrador puede cambiar de usuario', 'warn');
    return { ok: false };
  }
  const u = usersList().find((x) => x && x.id === id);
  if (!u || !u.active) {
toastDirect('Usuario no disponible', 'warn');
    return { ok: false };
  }
syncAuthFromS();
setAuthSlice({ ...getAuth(), userId: u.id ?? null });
patchUserSlice(u.id as string, { lastLogin: Date.now() } as UserItem);
  try {
ensureUserWorkModesDirect();
setWorkModeSlice(effectiveWorkModeDirect());
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
persistNow();
  try {
applyWorkModeNavDirect();
updateWorkModeBtnDirect();
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
renderNavUserGuard();
toastDirect('Sesión: ' + u.name + ' · ' + (u.workMode === 'sell' ? 'Solo vender' : 'completo'));
  try {
    const vw = currentView();
    if (vw === 'admin' || vw === 'users') showViewDirect(isAdminOk() ? 'admin' : 'panel');
    else showViewDirect(vw);
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
  return { ok: true };
}

export function apiIsEnabled(id?: string): boolean {
syncAdminFromS();
  if (!id) return false;
  const adm = getAdmin() || {};
  const m = adm.apiEnabled || {};
  if (Object.prototype.hasOwnProperty.call(m, id)) return !!m[id];
  return false;
}

export function toggleApiEnabled(id?: string): { ok: boolean; on?: boolean } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
syncAdminFromS();
  const next = !apiIsEnabled(id);
  const adm = getAdmin() || {};
setAdminSlice({ apiEnabled: Object.assign({}, adm.apiEnabled || {}, { [(id as string)]: next }) });
persistNow();
auditEntry('API ' + id + (next ? ' activada' : ' desactivada') + ' para equipo');
toastDirect(id + (next ? ' · Activada' : ' · Desactivada'));
  try {
renderAdminApiKeysDirect();
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
  return { ok: true, on: next };
}

function refreshApiKeysView(): void {
  try {
renderAdminApiKeysDirect();
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
}

export function setApiRolesData(id?: string, roles?: unknown): { ok: boolean } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  if (!id) return { ok: false };
syncAdminFromS();
  const adm = getAdmin() || {};
  const clean = (Array.isArray(roles) ? roles : []).map((r) => String(r || '').toLowerCase()).filter((r) => !!r);
setAdminSlice({ apiRoles: Object.assign({}, adm.apiRoles || {}, { [id]: clean }) });
persistNow();
auditEntry('API ' + id + ' roles: ' + (clean.length ? clean.join(',') : 'todos'));
toastDirect(id + ' · acceso actualizado');
refreshApiKeysView();
  return { ok: true };
}

export function setApiUserData(id?: string, uid?: string, allow?: unknown): { ok: boolean } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  if (!id || !uid) return { ok: false };
syncAdminFromS();
  const adm = getAdmin() || {};
  const cur = Object.assign({}, (adm.apiUsers || {})[id] || {});
  if (allow === null || allow === undefined) delete cur[uid];
  else cur[uid] = allow === true || String(allow) === 'true';
setAdminSlice({ apiUsers: Object.assign({}, adm.apiUsers || {}, { [id]: cur }) });
persistNow();
auditEntry('API ' + id + ' usuario ' + uid + ': ' + (allow === null || allow === undefined ? 'sin override' : (cur[uid] ? 'permitido' : 'bloqueado')));
toastDirect(id + ' · acceso actualizado');
refreshApiKeysView();
  return { ok: true };
}

export function setLeadLimitData(kind?: string, key?: string, maxPerCycle?: unknown): { ok: boolean } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  if ((kind !== 'role' && kind !== 'user') || !key) return { ok: false };
syncAdminFromS();
  const adm = getAdmin() || {};
  const lim = Object.assign({}, (adm as { limits?: Record<string, unknown> }).limits || {}) as { leadRoles?: Record<string, { maxPerCycle?: number }>; leadUsers?: Record<string, { maxPerCycle?: number }> };
  const slot = kind === 'role' ? 'leadRoles' : 'leadUsers';
  const cur = Object.assign({}, (lim as Record<string, Record<string, { maxPerCycle?: number }>>)[slot] || {});
  const raw = String(maxPerCycle ?? '').trim();
  if (!raw) delete cur[String(key).toLowerCase()];
  else cur[String(key).toLowerCase()] = { maxPerCycle: clampNum(parseInt(raw, 10) || 20, 1, 100) };
  (lim as Record<string, unknown>)[slot] = cur;
setAdminSlice({ limits: lim });
persistNow();
auditEntry('Límite leads ' + kind + ' ' + key + ': ' + (raw ? raw + '/ciclo' : 'hereda'));
toastDirect('Límite actualizado');
  return { ok: true };
}

export function admUid(): string {
  const me = currentIdentity();
  return me.id || 'local';
}

export function admStoreData(scope?: string) {
syncAiKeysFromS();
syncConnFromS();
syncAdminFromS();
  const adm = getAdmin() || {};
  if (!adm.userKeys) setAdminSlice({ userKeys: {} });
  if (scope === 'user') {
    const uid = admUid();
    const cur = getAdmin().userKeys || {};
    if (!cur[uid]) setAdminSlice({ userKeys: Object.assign({}, cur, { [uid]: {} }) });

    return (getAdmin().userKeys || {})[uid] || {};
  }
  const keys= getAiKeys() || {};
  return keys;
}

export function admRemoved(scope?: string, id?: string): boolean {
  const adm = (() => { syncAdminFromS(); return getAdmin() || {}; })();
  return !!((adm).apiRemoved && (adm).apiRemoved[scope + ':' + id]);
}

export function admResolve(scope?: string, id?: string): string {
  const store = admStoreData(scope) || {};
  const sid = id as string;
  let v = store[sid] || '';
  const removed = admRemoved(scope, id);
syncConnFromS();
syncAiKeysFromS();
  const conn = getConn() || {};
  const keys= getAiKeys() || {};
  if (!v && !removed && scope === 'global') v = String(conn[sid] || '');
  if (!v && !removed && scope === 'user' && id === 'gemini') v = (admStoreData('user').google || keys.google) || '';
  if (!v && !removed && id === 'gemini') v = conn.google || '';
  if (!v && !removed && id === 'places') v = (scope === 'global' ? conn.places || conn.googlePlaces : '') || '';
  return v || '';
}

export function saveKeyData(scope?: string, id?: string, key?: string): { ok: boolean; warn?: string } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  const k = String(key || '').trim();
  if (!k) {
toastDirect('Introduce la clave', 'warn');
    return { ok: false, warn: 'Introduce la clave' };
  }
  
  if (supabaseReadyDirect() && isServerProviderDirect(id)) {
toastDirect('Modo servidor: usa el botón Servidor (la clave no se guarda en este navegador)', 'warn');
    return { ok: false, warn: 'Modo servidor' };
  }
  
  if (scope === 'global' && supabaseReadyDirect() && !isServerProviderDirect(id)) {
    try {
      void teamKeySetDirect(id as string, k).then((tr) => {
        if (tr.ok) toastDirect('Equipo actualizado: vale en todos los navegadores', 'ok');
        else toastDirect('Equipo no actualizado (' + (tr.error || 'error') + '): queda solo local', 'err');
      });
    } catch (e) {
safeCatchDirect(e, 'admin');
    }
  }
syncAdminFromS();
  if (scope === 'user') {
    const adm = getAdmin() || {};
    const uid = admUid();
    const cur = (adm).userKeys || {};
setAdminSlice({ userKeys: Object.assign({}, cur, { [uid]: Object.assign({}, cur[uid] || {}, { [id as string]: k }) }) });
  } else {
setAiKeySlice(id as string, k);
  }
  const adm = getAdmin() || {};
  if ((adm).apiRemoved) {
    const cp = Object.assign({}, (adm).apiRemoved);
    delete cp[scope + ':' + id];
setAdminSlice({ apiRemoved: cp });
  }
  if (scope === 'global') setConnSlice({ [(id as string)]: k });
persistKeysNow();
persistNow();
auditEntry('API key ' + id + ' guardada (' + (scope === 'user' ? 'usuario' : 'global') + ')');
toastDirect('Clave ' + id + ' guardada');
  try {
    if (scope === 'global') syncApiGateUIDirect(id);
  } catch (e) {
safeCatchDirect(e, 'admin');
  }
  return { ok: true };
}

export function disconnectKeyData(scope?: string, id?: string, confirmed?: boolean): { ok: boolean } {
  if (!isAdminOk()) {
toastDirect('Solo admin', 'warn');
    return { ok: false };
  }
  if (!confirmed) {
    try {
      if (typeof confirm === 'function' && !confirm('¿Desconectar «' + id + '» (' + (scope === 'user' ? 'usuario' : 'global') + ') y borrar su clave en este navegador?')) {
        return { ok: false };
      }
    } catch (e) {
safeCatchDirect(e, 'admin');
    }
  }
  if (scope === 'user') {
syncAdminFromS();
    const adm = getAdmin() || {};
    const uid = admUid();
    const cur = (adm).userKeys || {};
    const uk = Object.assign({}, cur[uid] || {});
    delete uk[id as string];
setAdminSlice({ userKeys: Object.assign({}, cur, { [uid]: uk }) });
  } else {
syncAiKeysFromS();
    const keys= getAiKeys() || {};
    const cp = Object.assign({}, keys);
    delete cp[id as string];
setAiKeysSlice(cp);
  }
syncAdminFromS();
syncAiKeysFromS();
  if (scope === 'global') {
    try {
deleteConnKey(id as string);
    } catch (e) {
safeCatchDirect(e, 'admin');
    }
  }
  if (id === 'gemini') {
    const adm = getAdmin() || {};
setAdminSlice({ apiRemoved: Object.assign({}, (adm).apiRemoved || {}, { [scope + ':' + id]: true }) });
  }
persistKeysNow();
persistNow();
auditEntry('API key ' + id + ' eliminada (' + (scope === 'user' ? 'usuario' : 'global') + ')');
toastDirect('Clave ' + id + ' eliminada');

try {
  if (scope === 'global' && supabaseReadyDirect() && hasServerKeyDirect(id as string)) {
toastDirect('Sigue la clave del equipo (Servidor); quítala en Claves de equipo si quieres cortar el acceso', 'warn');
  }
} catch (e) {
safeCatchDirect(e, 'admin');
}
  return { ok: true };
}

export interface AdminKeysForm {
agencyName?: string;
notes?: string;
maxLeads?: string;
maxCycle?: string;
allowExport?: boolean;
allowImport?: boolean;
}

export function saveKeysData(f?: AdminKeysForm): { ok: boolean } {
  if (!isAdminOk()) return { ok: false };
  const form = f || {};
syncAdminFromS();
syncConnFromS();
syncAiKeysFromS();
  const adm = getAdmin() || {};
setAdminSlice({ agencyName: form.agencyName || 'MiaLike' });
  
setAdminSlice({
globalKeys: { notes: form.notes || '' } });
  const limits = Object.assign({}, (adm).limits || {});
limits.maxLeads = clampNum(parseInt(form.maxLeads || '', 10) || 2000, 50, 50000);
limits.maxPerCycle = clampNum(parseInt(form.maxCycle || '', 10) || 20, 1, 100);
limits.allowExport = form.allowExport === true;
limits.allowImport = form.allowImport === true;
setAdminSlice({ limits });
auditEntry('Guardó notas y límites de la agencia');
persistKeysNow();
persistNow();
toastDirect('Configuración de administración guardada');
  return { ok: true };
}

export function exportPayload() {
syncAdminFromS();
  const adm = getAdmin() || {};
  const gk = (adm).globalKeys || {};
  return {
version: 1,
type: 'mialike-admin',
agency: (adm).agencyName,
features: (adm).features,
catalog: (adm).catalog,
limits: (adm).limits,
globalKeys: {
googlePlaces: !!gk.googlePlaces,
qwen: !!gk.qwen,
openai: !!gk.openai,
anthropic: !!gk.anthropic },
users: usersList().map((u) => ({
id: u.id, name: u.name, email: u.email, role: u.role, active: u.active })) };
}

export function toggleFeatureData(key?: string, on?: boolean): { ok: boolean } {
  if (!isAdminOk()) return { ok: false };
  const adm = (() => { syncAdminFromS(); return getAdmin() || {}; })();
setAdminSlice({ features: Object.assign({}, (adm).features || {}, { [key as string]: !!on }) });
auditEntry((on ? 'Activado' : 'Desactivado') + ' módulo ' + key);
persistNow();
  return { ok: true };
}

export function toggleCatalogData(id?: string, on?: boolean): { ok: boolean } {
  if (!isAdminOk()) return { ok: false };
syncAdminFromS();
  const adm = getAdmin() || {};
  const catalog = Object.assign({}, (adm).catalog || {});
catalog[(id as string)] = !!on;
setAdminSlice({ catalog });
auditEntry((on ? 'Servicio ON' : 'Servicio OFF') + ' ' + id);
persistNow();
  return { ok: true };
}
