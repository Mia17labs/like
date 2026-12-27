import type { ActName } from '../../lib/actNames';
import { useEffect, useState } from 'react';
import { getView, useView } from '../../store/slices/view';

import { useAdmin, getAdmin } from '../../store/slices/admin';

import type { AdminState } from '../../store/slices/admin';
import { useUsers } from '../../store/slices/users';
import { useAuth, getAuth } from '../../store/slices/auth';
import type { AuthState } from '../../store/slices/auth';
import { useBugReports } from '../../store/slices/bugReports';
import { isAdminUser } from './auth';
import { ApiKeysBox, ToggleGroups, CatalogGroups, AuditLog, BackendBadge, LeadLimitsBox } from './admin';
import { loadAuditServer, type AuditEntryLike } from '../../lib/audit-log';
import { supabaseReady } from '../../lib/supabase';
import type { ApiGroup, ToggleGroup, CatalogGroup } from './admin';
import { admMasked } from './admkeys';
import { TeamKeysCard } from './admin-teamkeys';
import { FEATURE_META, isAdmin as isAdminDirect, ensureAdminCatalog } from './auth-run';
import { SERVICES } from '../comercial/svcatalog';
import { eur, $ } from '../../lib/dom';
import { getAiKeys, syncAiKeysFromS, useAiKeys } from '../../store/slices/aiKeys';
import type { AiKeys } from '../../store/slices/aiKeys';
import { syncAdminFromS } from '../../store/slices/admin';
import { syncAuthFromS } from '../../store/slices/auth';
import { getConn, syncConnFromS, useConn } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';

interface _AdmDraft { agencyName?: string; notes?: string; maxLeads?: number | string; maxCycle?: number | string; maxPerCycle?: number | string; allowExport?: boolean; allowImport?: boolean }
interface _AuditEntry { ts?: number; by?: string; role?: string; userId?: string; cat?: string; msg?: string }

function admSnap() {
    let ai: AiKeys = {}, conn: Conn = {}, adm: AdminState = {};
    let au: AuthState;
    try { syncAiKeysFromS(); ai = getAiKeys() || {}; } catch { /* noop */ }
    try { syncConnFromS(); conn = getConn() || {}; } catch { /* noop */ }
    try { syncAdminFromS(); adm = getAdmin() || {}; } catch { /* noop */ }
    try { syncAuthFromS(); au = getAuth(); } catch { au = { loggedIn: false, userId: null }; }
    return { ai, conn, adm, au };
}

import { callHelpToggle } from './help';

const CAT_LABELS: Record<string, string> = { ai: 'Motores IA', media: 'Media · imagen y voz', geo: 'Datos de negocio', enrich: 'Enriquecimiento', commerce: 'Comercio', comms: 'Comunicación' };

function resolveVal(scope: string, id: string): string {
  const { ai, conn, adm, au } = admSnap();
  const uid: string = (au && au.userId) || 'local';
  const userKeys = (adm.userKeys && adm.userKeys[uid]) || {};
  const store = scope === 'user' ? userKeys : ai;
  let v: string = store[id] || '';
  const removed: boolean = !!(adm.apiRemoved && adm.apiRemoved[scope + ':' + id]);

  if (!v && !removed && scope === 'global') v = String(conn[id] || '');
  if (!v && !removed && scope === 'user' && id === 'gemini') v = (userKeys.google || ai.google) || '';
  if (!v && !removed && id === 'gemini') v = conn.google || '';
  if (!v && !removed && id === 'places') v = (scope === 'global' ? conn.places || conn.googlePlaces : '') || '';
  return v || '';
}

function groupsFor(scope: string): ApiGroup[] {
  const { adm } = admSnap();
  const groups: ApiGroup[] = [];
Object.keys(CAT_LABELS).forEach((cat: string) => {
    const items = ADMIN_API_PROVIDERS.filter((p) => p.cat === cat);
    if (!items.length) return;
groups.push({
head: CAT_LABELS[cat],
cards: items.map((p) => {
        const val = resolveVal(scope, p.id);
        return { id: p.id, label: p.label, ph: p.ph, toggleOnly: p.toggleOnly, val: val, shown: admMasked(val), on: !!((adm.apiEnabled || {})[p.id]) };
      }),
    });
  });
  return groups;
}

function callAdmin(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export function AdminView(): React.JSX.Element {
  const view = useView();
  const users = useUsers();
useAdmin();
useAiKeys();
useConn();
  const me = users.find((x) => x && x.id === getAuth().userId && x.active !== false) || null;
  const admin = isAdminUser(me);
  const adm = useAdmin();
  const auth = useAuth();
  const bugs = useBugReports();

  const [draft, setDraft] = useState<_AdmDraft | null>(null);
useEffect(() => {
    if (view === 'admin' && admin) {
      const a = getAdmin();
setDraft({
agencyName: a.agencyName || '', notes: (a.globalKeys || {}).notes || '',
maxLeads: (a.limits || {}).maxLeads || 2000, maxPerCycle: (a.limits || {}).maxPerCycle || 20,
allowExport: (a.limits || {}).allowExport !== false, allowImport: (a.limits || {}).allowImport !== false,
      });
    }
  }, [view, admin]);
  const d = draft || {
agencyName: '', notes: '',
maxLeads: 2000, maxPerCycle: 20, allowExport: true, allowImport: true,
  };
  const FEATURE_GROUPS: Array<[string, string[]]> = [
    ['Inteligencia', ['radar', 'scanners', 'mapa', 'score', 'analisis', 'term', 'ia', 'datos']],
    ['Producción', ['webs', 'webbook', 'shops', 'smm', 'taller', 'entrega']],
    ['Ventas & CRM', ['panel', 'agenda', 'pipeline', 'propuestas', 'campanas', 'clientes']],
    ['Automatización', ['bots', 'auto', 'servicio', 'servicios', 'smspool']],
    ['Organización', ['users', 'admin', 'blockchain']],
  ];
  const meta: Record<string, string> = {};
FEATURE_META.forEach((f: [string, string]) => {
meta[f[0]] = f[1];
  });
  const features: Record<string, unknown> = ((admin && adm.features) || {});
  const tgroups: ToggleGroup[] = FEATURE_GROUPS.map((grp) => ({
head: grp[0],
items: grp[1].filter((key: string) => meta[key]).map((key: string) => ({ key: key, label: meta[key], on: features[key] !== false, act: 'toggleFeatureFromEl' })),
  }));
  const grouped = new Set(FEATURE_GROUPS.flatMap((g) => g[1]));
  const rest = FEATURE_META.filter((f: [string, string]) => !grouped.has(f[0]));
  if (rest.length) tgroups.push({ head: 'Otros', items: rest.map((f: [string, string]) => ({ key: f[0], label: f[1], on: features[f[0]] !== false, act: 'toggleFeatureFromEl' })) });
  const CAT_ORDER: Array<[string, string]> = [['One-shot', 'One-shot · ganchos rápidos'], ['Web', 'Web'], ['Ads', 'Ads · captación'], ['Recurrente', 'Recurrente · MRR'], ['SMM', 'SMM'], ['Extra', 'Extra']];
  const byCat: Record<string, Array<(string | number | null)[] & { id: string; name: string; setup: number; mrr: number; score: number }>> = {};
SERVICES.forEach((s) => {
    const c = s.category || s[2] || 'Extra';
    (byCat[c] = byCat[c] || []).push(s);
  });
Object.keys(byCat).forEach((c: string) => {
byCat[c].sort((a, b) => ((b.score ?? b[5] ?? 0) as number) - ((a.score ?? a[5] ?? 0) as number));
  });
  const catalog = ((admin && adm.catalog) || {});
  const catGroups: CatalogGroup[] = CAT_ORDER.filter((pair) => (byCat[pair[0]] || []).length).map((pair) => ({
head: pair[1], count: (byCat[pair[0]] || []).length,
items: (byCat[pair[0]] || []).map((sv) => ({ id: sv.id, name: sv.name, price: eur(sv.setup) + (sv.mrr ? ' + ' + eur(sv.mrr) + '/mes' : ''), on: catalog[sv.id] !== false })),
  }));
  const [auditUser, setAuditUser] = useState('');
  const [auditCat, setAuditCat] = useState('');
  
  const [srvAudit, setSrvAudit] = useState<AuditEntryLike[] | null>(null);
  let sbAudit = false;
  try {
sbAudit = !!admin && supabaseReady();
  } catch {
sbAudit = false;
  }
useEffect(() => {
    if (!sbAudit) return;
    let alive = true;
    void loadAuditServer(300).then((rows) => {
      if (alive) setSrvAudit(rows);
    });
    return () => { alive = false; };
  }, [sbAudit, view]);
  const auditAll: _AuditEntry[] = admin ? ((sbAudit && srvAudit ? srvAudit : adm.audit) || []) as _AuditEntry[] : [];
  const auditRows = auditAll.filter((a) => {
    if (auditUser && String(a.by || '') !== auditUser && String(a.userId || '') !== auditUser) return false;
    if (auditCat && String(a.cat || '') !== auditCat) return false;
    return true;
  }).slice(0, 80);
  const auditUsers: string[] = Array.from(new Set(auditAll.map((a) => a.by).filter(Boolean))).sort() as string[];
  const auditScopeSuffix = sbAudit ? '' : ' local';
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section className={view === 'admin' ? 'view active' : 'view'} id="view-admin">
<div className="view-head">
<h2>
Admin panel{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="admin"
data-help-key="admin"
aria-label="Ayuda: Admin panel"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Control central de módulos, catálogo de servicios y notas de la agencia. Estructura lista para API backend.</p>
</div>
<div className="u-row-mb14c">
<span id="admBackendBadge"><BackendBadge ready={!!(auth && (auth).backendReady)} /></span>
<button type="button" className="btn btn-primary" data-act="saveAdminKeys">
Guardar configuración
        </button>
<button type="button" className="btn btn-mini" onClick={() => callAdmin('exportAdminConfig')}>
Exportar config admin
        </button>
</div>
<div className="admin-mosaic">
<div className="card card-pad">
<div className="card-title">Agencia</div>
<div className="prop-field">
<label htmlFor="admAgencyName">Nombre comercial</label>
<input type="text" id="admAgencyName" className="input" placeholder="MiaLike" aria-label="MiaLike" value={d.agencyName} onChange={(e) => setDraft({ ...d, agencyName: (e.target as HTMLInputElement).value })} />
</div>
<div className="grid g2">
<div className="prop-field u-m0">
<label htmlFor="admMaxLeads">Máx. leads cartera</label>
<input type="number" id="admMaxLeads" className="input" min="50" max="50000" value={d.maxLeads} onChange={(e) => setDraft({ ...d, maxLeads: (e.target as HTMLInputElement).value })} />
</div>
<div className="prop-field u-m0">
<label htmlFor="admMaxCycle">Máx. por ciclo auto</label>
<input type="number" id="admMaxCycle" className="input" min="1" max="100" value={d.maxPerCycle} onChange={(e) => setDraft({ ...d, maxPerCycle: (e.target as HTMLInputElement).value })} />
</div>
</div>
<div className="u-frow16-mt10w">
<label className="adm-toggle">
<input type="checkbox" id="admAllowExport" checked={d.allowExport} onChange={(e) => setDraft({ ...d, allowExport: (e.target as HTMLInputElement).checked })} /> Permitir exportar backup
            </label>
<label className="adm-toggle">
<input type="checkbox" id="admAllowImport" checked={d.allowImport} onChange={(e) => setDraft({ ...d, allowImport: (e.target as HTMLInputElement).checked })} /> Permitir importar backup
            </label>
</div>
<div className="u-mt10"><LeadLimitsBox /></div>
</div>
{admin ? <TeamKeysCard /> : null}
<div className="card card-pad mosaic-wide">
<div className="card-title">Notas de claves (agencia)</div>
<div className="card-sub">Notas internas sobre claves (restricciones, proyecto GCP, etc.). No guardan claves: usa Servidor o Connections.</div>
<div className="prop-field">
<label htmlFor="admKeysNotes">Notas internas</label>
<textarea
id="admKeysNotes"
className="input"
rows={2}
placeholder="Restricciones de clave, proyecto GCP, etc."
aria-label="Restricciones de clave, proyecto GCP, etc."
value={d.notes}
onChange={(e) => setDraft({ ...d, notes: (e.target as HTMLTextAreaElement).value })}
            ></textarea>
</div>
</div>
<div className="card card-pad mosaic-wide">
<div className="card-title">Módulos visibles</div>
<div className="card-sub">Apaga lo que no quieras que use el equipo.</div>
<div id="admFeatures"><ToggleGroups groups={tgroups} /></div>
</div>
<div className="card card-pad mosaic-wide">
<div className="card-title">Catálogo de servicios vendibles</div>
<div className="card-sub">Los desactivados no aparecen en Services ni en packs de agentes.</div>
<div id="admCatalog"><CatalogGroups groups={catGroups} /></div>
</div>
<div className="card card-pad mosaic-wide">
<div className="card-title">Auditoría{auditScopeSuffix}</div>
<div className="card-sub">
{sbAudit ? 'Actividad del equipo en servidor (compartida) · máx. 300 eventos.' : 'Actividad de todos los usuarios en este navegador (tú + equipo simulado) · máx. 300 eventos.'}
          </div>
<div id="admAudit"><AuditLog a={{ users: auditUsers, filterUser: auditUser, filterCat: auditCat, shown: auditRows.length, total: auditAll.length, rows: auditRows }} onUser={setAuditUser} onCat={setAuditCat} /></div>
</div>
<div className="card card-pad mosaic-wide">
<div className="card-title">
Bugs reportados <span id="bugInboxCount" className="dim">{bugs.length ? '(' + bugs.length + ')' : ''}</span>
</div>
<div className="card-sub">
Buzón de bugs del equipo en este navegador · sin backend cada navegador guarda el suyo · máx. 200 informes.
          </div>
<div className="u-row-mb10">
<button type="button" className="btn btn-mini" onClick={() => callAdmin('exportBugReports')}>
Exportar bugreport.md
            </button>
<button type="button" className="btn btn-mini btn-danger" onClick={() => callAdmin('clearBugReports')}>
Vaciar buzón
            </button>
</div>
<div id="bugInboxBody">
{!admin ? null : !bugs.length ? (
              <p className="empty"><b>Buzón vacío</b>Los bugs reportados por el equipo aparecen aquí. Nota local: sin backend, cada navegador guarda su propio buzón.</p>
            ) : (
bugs.slice().reverse().map((r, i: number) => (
                <div key={i} className="up-row">
<div className="up-main">
<b>{(r.user || '—') + ' · ' + (r.view || '—')}</b>
<span>{r.at + ' — ' + r.text}</span>
</div>
</div>
              ))
            )}
</div>
</div>
<div className="card card-pad mosaic-wide">
<div className="card-title">API keys (global / por usuario)</div>
<div className="card-sub">
Todas las APIs de Connections con su mismo flujo. Global = equipo (fallback si el agente no tiene clave
            propia); por usuario = override del usuario con sesión activa. Activado/Desactivado es el general;
            en cada tarjeta eliges además roles y excepciones por usuario.
          </div>
<div className="adm-api-block-head">Global (equipo)</div>
<div id="admApiKeys_global">
{admin ? (
              <ApiKeysBox scope="global" groups={groupsFor('global')} openId={openId} onToggle={(id) => setOpenId((o) => (o === id ? null : id))} />
            ) : (
              <p className="empty">Solo admin</p>
            )}
</div>
<div className="adm-api-block-head u-mt20">Por usuario activo</div>
<div id="admApiKeys_user">
{admin ? (
              <ApiKeysBox scope="user" groups={groupsFor('user')} openId={openId} onToggle={(id) => setOpenId((o) => (o === id ? null : id))} />
            ) : null}
</div>
</div>
</div>
<div id="adminBody">{admin ? null : <p className="empty">Acceso restringido al administrador.</p>}</div>
</section>
  );
}

import { auditEntry, logAppActivity, setUserWorkMode as setUserWorkModeRun, addUserData, setUserRoleData, toggleUserActiveData, removeUserData, switchUserTo, apiIsEnabled, toggleApiEnabled, admUid as admUidRun, admStoreData, admRemoved, admResolve, disconnectKeyData, saveKeysData, exportPayload, toggleCatalogData } from './admin-run';

import { resolveAct } from '../../lib/events';
function renderServices(...a: unknown[]): void {
  try {

    const f = resolveAct('renderServices');
    if (typeof f === 'function') f(...a);
  } catch { /* sin comercial: noop */ }
}

function isAdmin(): boolean {
  try {
    return !!isAdminDirect();
  } catch { /* */ }
  return false;
}
export function adminAudit(msg?: unknown, cat?: string) {
auditEntry(msg, cat);
}

export function logActivity(msg?: unknown, cat?: string) {
logAppActivity(msg, cat);
}

export function setUserWorkMode(userId?: string, mode?: string) {
setUserWorkModeRun(userId, mode);
}

export function addUser() {
    const name = (($('#newUserName') as HTMLInputElement | null)?.value) || '';
    const email = (($('#newUserEmail') as HTMLInputElement | null)?.value) || '';
    const role = (($('#newUserRole') as HTMLInputElement | null)?.value) || 'comercial';
    const phone = (($('#newUserPhone') as HTMLInputElement | null)?.value) || '';
    const zone = (($('#newUserZone') as HTMLInputElement | null)?.value) || 'ALL';
    const r = addUserData({ name: name, email: email, role: role, phone: phone, zone: zone });
    if (!r.ok)
        return;
    if (($('#newUserName') as HTMLInputElement | null))
        (($('#newUserName') as HTMLInputElement).value = '');
    if (($('#newUserEmail') as HTMLInputElement | null))
        (($('#newUserEmail') as HTMLInputElement).value = '');
    if (($('#newUserPhone') as HTMLInputElement | null))
        (($('#newUserPhone') as HTMLInputElement).value = '');

    { const f = resolveAct('renderUsers'); if (typeof f === 'function') f(); }
}

export function setUserRole(id?: unknown, role?: unknown) {
setUserRoleData(id as string, role as string);
}
export function toggleUserActive(id?: unknown) {
toggleUserActiveData(id as string);
}
export function removeUser(id?: unknown) {
removeUserData(id as string);
}
export function switchUser(id?: unknown) {
switchUserTo(id as string);
}

export const ADMIN_API_PROVIDERS = [
    { id: 'openrouter', label: 'OpenRouter', ph: 'sk-or-v1-…', cat: 'ai' },
    { id: 'orcarouter', label: 'OrcaRouter', ph: 'sk-orca-…', cat: 'ai' },
    { id: 'puter', label: 'Puter', ph: '— (toggle en Connections)', cat: 'ai', toggleOnly: true },
    { id: 'google', label: 'Google Gemini / AI', ph: 'AIzaSy…', cat: 'ai' },
    { id: 'gemini', label: 'Google Gemini (alias)', ph: 'AIza…', cat: 'ai' },
    { id: 'anthropic', label: 'Anthropic', ph: 'sk-ant-…', cat: 'ai' },
    { id: 'openai', label: 'OpenAI', ph: 'sk-…', cat: 'ai' },
    { id: 'xai', label: 'xAI', ph: 'xai-…', cat: 'ai' },
    { id: 'mistral', label: 'Mistral', ph: '…', cat: 'ai' },
    { id: 'cohere', label: 'Cohere', ph: '…', cat: 'ai' },
    { id: 'qwen', label: 'Qwen / DashScope', ph: 'sk-…', cat: 'ai' },
    { id: 'custom', label: 'Router custom (OpenAI-comp.)', ph: 'sk-…', cat: 'ai' },
    { id: 'deepseek', label: 'DeepSeek', ph: 'sk-…', cat: 'ai' },
    { id: 'meta', label: 'Meta / Llama', ph: '…', cat: 'ai' },
    { id: 'perplexity', label: 'Perplexity', ph: 'pplx-…', cat: 'ai' },
    { id: 'together', label: 'Together', ph: '…', cat: 'ai' },
    { id: 'bedrock', label: 'AWS Bedrock', ph: 'AWS keys en Connections', cat: 'ai', toggleOnly: true },
    { id: 'huggingface', label: 'Hugging Face', ph: 'hf_…', cat: 'media' },
    { id: 'stability', label: 'Stability AI', ph: 'sk-…', cat: 'media' },
    { id: 'fal', label: 'fal.ai', ph: '…', cat: 'media' },
    { id: 'elevenlabs', label: 'ElevenLabs', ph: '…', cat: 'media' },
    { id: 'pollinations', label: 'Pollinations', ph: '— (toggle)', cat: 'media', toggleOnly: true },
    { id: 'places', label: 'Google Places', ph: 'AIza…', cat: 'geo' },
    { id: 'foursquare', label: 'Foursquare', ph: '…', cat: 'geo' },
    { id: 'yelp', label: 'Yelp', ph: '…', cat: 'geo' },
    { id: 'tripadvisor', label: 'Tripadvisor', ph: '…', cat: 'geo' },
    { id: 'azuremaps', label: 'Azure Maps', ph: '…', cat: 'geo' },
    { id: 'iplogger', label: 'IPLogger', ph: '…', cat: 'geo' },
    { id: 'brandfetch', label: 'Brandfetch', ph: '…', cat: 'enrich' },
    { id: 'hunter', label: 'Hunter.io', ph: '…', cat: 'enrich' },
    { id: 'apollo', label: 'Apollo.io', ph: '…', cat: 'enrich' },
    { id: 'clearbit', label: 'Clearbit', ph: '…', cat: 'enrich' },
    { id: 'anymail', label: 'Anymail finder', ph: '…', cat: 'enrich' },
    { id: 'builtwith', label: 'BuiltWith', ph: '…', cat: 'enrich' },
    { id: 'wappalyzer', label: 'Wappalyzer', ph: '…', cat: 'enrich' },
    { id: 'openmart', label: 'Openmart', ph: '…', cat: 'enrich' },
    { id: 'outscraper', label: 'Outscraper', ph: '…', cat: 'enrich' },
    { id: 'shopify', label: 'Shopify', ph: 'token (Connections)', cat: 'commerce', toggleOnly: true },
    { id: 'woo', label: 'WooCommerce', ph: 'key (Connections)', cat: 'commerce', toggleOnly: true },
    { id: 'emailjs', label: 'EmailJS', ph: '…', cat: 'comms' },
    { id: 'voice', label: 'Voice / TTS', ph: '— (Eleven/OpenAI TTS)', cat: 'media', toggleOnly: true }
];

export function adminApiIsEnabled(id?: string) {
    return apiIsEnabled(id);
}
export function adminToggleApiEnabled(id?: unknown) {
toggleApiEnabled(id as string);
renderAdminApiKeys();
}

export function admUid() {
    return admUidRun();
}
export function admStore(scope?: string) {
    return admStoreData(scope);
}

export function admRemovedKey(scope?: string, id?: string) {
    return admRemoved(scope, id);
}
export function admResolveVal(scope?: string, id?: string) {
    return admResolve(scope, id);
}

export function renderAdminApiKeys() {
    /* */
}

registerAct('renderAdminApiKeys', () => { renderAdminApiKeys(); });

export function admDisconnectKey(scope?: unknown, id?: unknown) {
    const r = disconnectKeyData(scope as string, id as string);
    if (!r.ok)
        return;
renderAdminApiKeys();
}
export function renderAdminBase() {

ensureAdminCatalog();
}

export function saveAdminKeys() {
    const ex = ($('#admAllowExport') as HTMLInputElement | null);
    const im = ($('#admAllowImport') as HTMLInputElement | null);
    const r = saveKeysData({
agencyName: (($('#admAgencyName') as HTMLInputElement | null)?.value) || 'MiaLike',
notes: (($('#admKeysNotes') as HTMLInputElement | null)?.value) || '',
maxLeads: (($('#admMaxLeads') as HTMLInputElement | null)?.value),
maxCycle: (($('#admMaxCycle') as HTMLInputElement | null)?.value),
allowExport: ex ? !!ex.checked : false,
allowImport: im ? !!im.checked : false,
    });
    if (!r.ok)
        return;
renderAdmin();
}

export function exportAdminConfig() {
    if (!isAdmin())
        return;
    const payload = exportPayload();
    downloadBlob('mialike-admin-config.json', [JSON.stringify(payload, null, 2)], 'application/json');
    try {
        if (typeof logActivity === 'function')
logActivity('Export config admin', 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "admin");
    }
toast('Config admin exportada (sin secretos en claro de más)');
}

export function toggleCatalogService(id?: unknown, on?: unknown) {
    const r = toggleCatalogData(id as string, on as boolean);
    if (!r.ok)
        return;
renderAdmin();
    try {
        if (getView() === 'servicios')
renderServices();
    } catch { /* noop */ }
}
export function renderAdmin() {
renderAdminBase();
    try {
renderAdminApiKeys();
    }
    catch (eK) {
        if (typeof safeCatch === "function")
safeCatch(eK, "admin");
    }
}
export function toggleCatalogServiceFromEl(this: unknown) {
    const el = this as HTMLInputElement | null;
toggleCatalogService(el?.getAttribute('data-arg') || undefined, !!el?.checked);
}

publishHarness({ addUser, toggleUserActive, renderAdmin });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast, downloadBlob } from '../../lib/dom';
registerAct('addUser', addUser);
registerAct('setUserRole', setUserRole);

registerAct('setUserWorkMode', (...a: unknown[]) => { setUserWorkMode(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });
registerAct('toggleUserActive', toggleUserActive);
registerAct('removeUser', removeUser);
registerAct('switchUser', switchUser);

registerAct('admDisconnectKey', admDisconnectKey);
registerAct('adminToggleApiEnabled', adminToggleApiEnabled);
registerAct('toggleCatalogService', toggleCatalogService);
registerAct('toggleCatalogServiceFromEl', toggleCatalogServiceFromEl);
registerAct('saveAdminKeys', saveAdminKeys);
registerAct('exportAdminConfig', exportAdminConfig);

registerAct('logActivity', (...a: unknown[]) => {
logActivity(a[0], typeof a[1] === 'string' ? a[1] : undefined);
});
