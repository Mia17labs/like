import type { ActName } from '../../lib/actNames';
import { saveKeyData, setApiRolesData, setApiUserData, setLeadLimitData } from './admin-run';
import { Fragment, useEffect, useRef, useState, memo } from 'react';
import { BrandImg } from './icons';
import { UiIcon } from './ui-icons';
import { dateTimeEs } from './dates';
import { ROLES } from './auth-run';
import { useAdmin } from '../../store/slices/admin';
import { teamList, teamKeySet, teamKeyDel, teamErrText, type TeamUser } from '../../lib/ai-team';
import { toast as toastDirect } from '../../lib/dom';
import { supabaseReady } from '../../lib/supabase';
import { isServerProvider, hasServerKey } from '../../lib/ai-edge';
import { saveKeysOptIn } from '../../lib/persist';

function sbServerLocal(id?: string): boolean {
  try {
    return supabaseReady() && !isServerProvider(id);
  } catch {
    return false;
  }
}

import { resolveAct } from '../../lib/events';
function callAdm(name: ActName, ...args: unknown[]): void {
  try {
    const r = resolveAct(name);

    if (typeof r === 'function') (r as (...a: unknown[]) => void)(...args);
  } catch {
    /* noop */
  }
}

export interface ApiCardData {
id: string;
label: string;
ph: string;
toggleOnly?: boolean;
val: string;
shown: string;
on: boolean;
}

export interface ApiGroup {
head: string;
cards: ApiCardData[];
}

const TOGGLE_TITLE =
'Interruptor general. El detalle por rol/usuario está en Quién puede usarla';

const ApiToggle = memo(function ApiToggle({ id, on }: { id: string; on: boolean }): React.JSX.Element {
  return (
    <button
type="button"
className={'btn btn-mini' + (on ? '' : ' btn-danger') + (on ? ' u-conn-on' : '')}
data-arg={id}
onClick={() => callAdm('adminToggleApiEnabled', id)}
title={TOGGLE_TITLE}
    >
{on ? 'Activado' : 'Desactivado'}
</button>
  );
});

export function ApiCard({ scope, p, open, onToggle }: { scope: string; p: ApiCardData; open?: boolean; onToggle?: () => void }): React.JSX.Element {
  const suf = scope + '-' + p.id;
  const args = JSON.stringify([scope, p.id]);
  const isOpen = open === true;

  const keyRef = useRef<HTMLInputElement | null>(null);
useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      try {
        if (keyRef.current) keyRef.current.focus();
      } catch {
        /* noop */
      }
    }, 40);
    return () => clearTimeout(t);
  }, [isOpen]);
  return (
    <div className="card card-pad conn-card adm-conn-card" data-api={p.id}>
<div className="card-title">
<BrandImg brand={p.id} size={20} className="ai-logo" /> {p.label}{' '}
{p.val ? <span className="key-status ok">Conectada</span> : <span className="key-status no">Sin clave</span>}
</div>
{p.toggleOnly ? (
        <div className="adm-row">
<span className="dim u-fs12">Configura en Connections · aquí solo habilitación para equipo</span>
<ApiToggle id={p.id} on={p.on} />
</div>
      ) : (
        <>
<div className="adm-row">
<div className="api-gate" id={'admGate-' + suf} hidden={isOpen || !!p.val}>
<button type="button" className="btn btn-primary" data-args={args} onClick={onToggle}>
Connect
              </button>
<span id={'admStatus-' + suf}></span>
</div>
<div className="api-on" id={'admOn-' + suf} hidden={isOpen || !p.val}>
{p.shown ? <span className="dim mono small">{p.shown}</span> : null}
<button type="button" className="btn btn-danger btn-mini" data-args={args} onClick={() => callAdm('admDisconnectKey', scope, p.id)}>
Disconnect
              </button>
</div>
<ApiToggle id={p.id} on={p.on} />
</div>
<ApiAccessBox apiId={p.id} />
<div className="api-panel" id={'admPanel-' + suf} hidden={!isOpen}>
<div className="prop-field">
<label>API Key</label>
<input type="password" id={'admKey-' + suf} placeholder={p.ph} autoComplete="off" ref={keyRef} />
</div>
<div className="api-panel-actions">
{sbServerLocal(p.id) ? (
<label className="save-keys">
<input type="checkbox" defaultChecked={saveKeysOptIn()} data-change-act="toggleSaveKeysFromEl" /> Recordar en este navegador
</label>
            ) : null}
{scope === 'global' ? <ApiServerButtons apiId={p.id} getKey={() => (keyRef.current ? keyRef.current.value : '')} /> : null}
<button type="button" className="btn btn-primary" data-args={args} onClick={() => {

                const r = saveKeyData(scope, p.id, keyRef.current ? keyRef.current.value : '');
                if (r.ok) {
                  if (keyRef.current) keyRef.current.value = '';
                  if (onToggle) onToggle();
                }
              }}>
Guardar
              </button>
<button type="button" className="btn btn-mini" data-args={args} onClick={onToggle}>
Cancelar
              </button>
</div>
</div>
</>
      )}
</div>
  );
}

export interface ToggleItem {
key: string;
label: string;
on: boolean;
act: string;
}

export interface ToggleGroup {
head: string;
items: ToggleItem[];
}

const GROUP_ICON: Record<string, string> = { Inteligencia: 'spark', 'Producción': 'web', 'Ventas & CRM': 'chart', 'Automatización': 'refresh', 'Organización': 'user', Otros: 'grid' };

export function ToggleGroups({ groups }: { groups: ToggleGroup[] }): React.JSX.Element {
  return (
    <div className="mod-menu">
{groups.map((g, i) => {
        const on = g.items.filter((t) => t.on).length;
        return (
        <details key={g.head + i} className="mod-group">
<summary className="mod-sum">
<span className="mod-ico" aria-hidden="true"><UiIcon name={GROUP_ICON[g.head] || 'grid'} size={16} /></span>
<span className="mod-head">
<b>{g.head}</b>
<span>{on === g.items.length ? 'Todo activo' : on + ' de ' + g.items.length + ' activos'}</span>
</span>
<span className="mod-bar" aria-hidden="true"><span className={'mod-bar-in mod-pct-' + (g.items.length ? Math.round((on / g.items.length) * 10) * 10 : 0)}></span></span>
<span className="mod-chev" aria-hidden="true"><UiIcon name="chevron" size={16} /></span>
</summary>
<div className="mod-list">
{g.items.map((t) => (
              <label key={t.key} className={'adm-toggle mod-row' + (t.on ? ' on' : '')}>
<span className="mod-name">{t.label}</span>
<input type="checkbox" className="mod-switch" role="switch" defaultChecked={t.on} data-change-act={t.act} data-arg={t.key} aria-label={(t.on ? 'Desactivar ' : 'Activar ') + t.label} />
</label>
            ))}
</div>
</details>
        );
      })}
</div>
  );
}

export interface CatalogItem {
id: string;
name: string;
price: string;
on: boolean;
}

export interface CatalogGroup {
head: string;
count: number;
items: CatalogItem[];
}

const CAT_ICON: Record<string, string> = { 'One-shot': 'spark', Web: 'web', Ads: 'chart', Recurrente: 'refresh', SMM: 'hash', Extra: 'tag' };

export function CatalogGroups({ groups }: { groups: CatalogGroup[] }): React.JSX.Element {
  return (
    <div className="mod-menu">
{groups.map((g, i) => {
        const on = g.items.filter((t) => t.on).length;
        const total = g.items.length;
        return (
        <details key={g.head + i} className="mod-group">
<summary className="mod-sum">
<span className="mod-ico" aria-hidden="true"><UiIcon name={CAT_ICON[g.head.split(' ')[0]] || 'grid'} size={16} /></span>
<span className="mod-head">
<b>{g.head}</b>
<span>{on === total ? 'Todo activo · ' + g.count + ' servicios' : on + ' de ' + total + ' activos'}</span>
</span>
<span className="mod-bar" aria-hidden="true"><span className={'mod-bar-in mod-pct-' + (total ? Math.round((on / total) * 10) * 10 : 0)}></span></span>
<span className="mod-chev" aria-hidden="true"><UiIcon name="chevron" size={16} /></span>
</summary>
<div className="mod-list">
{g.items.map((t) => (
              <label key={t.id} className={'adm-toggle mod-row' + (t.on ? ' on' : '')}>
<span className="mod-name">{t.name}</span>
<span className="mod-price">{t.price}</span>
<input type="checkbox" className="mod-switch" role="switch" defaultChecked={t.on} data-change-act="toggleCatalogServiceFromEl" data-arg={t.id} aria-label={(t.on ? 'Desactivar ' : 'Activar ') + t.name} />
</label>
            ))}
</div>
</details>
        );
      })}
</div>
  );
}
export interface AuditEntry {
ts?: number | string;
cat?: string;
by?: string;
role?: string;
msg?: string;
}

export interface AuditData {
users: string[];
filterUser: string;
filterCat: string;
shown: number;
total: number;
rows: AuditEntry[];
}

const AUDIT_CATS = ['admin', 'auth', 'leads', 'pipeline', 'proposals', 'connect', 'data', 'team', 'webs', 'download', 'app'];

export function AuditRow({ e }: { e: AuditEntry }): React.JSX.Element {
  return (
    <>
<span className="mono dim">{dateTimeEs(e.ts as number | string)}</span> <span className="chip">{e.cat || 'app'}</span>{' '}
<b>{e.by}</b>
{e.role ? (
        <>
{' '}
<span className="dim">({e.role})</span>
</>
      ) : null}{' '}
· {e.msg}
</>
  );
}

export function AuditLog({ a, onUser, onCat }: { a: AuditData; onUser?: (v: string) => void; onCat?: (v: string) => void }): React.JSX.Element {
  return (
    <>
<div className="adm-audit-tools">
<select id="admAuditUser" className="input u-maxw160" aria-label="Filtrar auditoría por usuario" value={a.filterUser} onChange={onUser ? (e) => onUser((e.target as HTMLSelectElement).value) : undefined}>
<option value="">Todos los usuarios</option>
{a.users.map((n) => (
            <option key={n} value={n}>
{n}
</option>
          ))}
</select>
<select id="admAuditCat" className="input u-maxw140" aria-label="Filtrar auditoría por categoría" value={a.filterCat} onChange={onCat ? (e) => onCat((e.target as HTMLSelectElement).value) : undefined}>
<option value="">Todas las categorías</option>
{AUDIT_CATS.map((c) => (
            <option key={c} value={c}>
{c}
</option>
          ))}
</select>
<span className="dim small">
{a.shown} / {a.total} eventos
        </span>
</div>
{a.rows.length ? (
        <>
{a.rows.map((e, i) => (
            <div key={i} className="log-row">
<AuditRow e={e} />
</div>
          ))}
</>
      ) : (
        <p className="empty">Sin actividad todavía.</p>
      )}
</>
  );
}

export function BackendBadge({ ready }: { ready: boolean }): React.JSX.Element {
  if (!ready) return <></>;
  return <span className="key-status ok">Backend conectado</span>;
}

export function ApiServerButtons({ apiId, getKey }: { apiId: string; getKey: () => string }): React.JSX.Element | null {
  let sb = false;
  try {
sb = supabaseReady();
  } catch {
sb = false;
  }
  const [onSrv, setOnSrv] = useState(() => {
    try {
      return sb && hasServerKey(apiId);
    } catch {
      return false;
    }
  });
  const [busy, setBusy] = useState(false);
  if (!sb) return null;
  const push = () => {
    const k = String(getKey() || '').trim();
    if (k.length < 8) {
      toastDirect('Pega primero la clave en el campo', 'warn');
      return;
    }
setBusy(true);
    void teamKeySet(apiId, k).then((r) => {
setBusy(false);
      if (r.ok) {
setOnSrv(true);
toastDirect('Clave de equipo guardada (vale en todos los navegadores)', 'ok');
      } else toastDirect('No se guardó en equipo: ' + teamErrText(r.error), 'err');
    });
  };
  const drop = () => {
setBusy(true);
    void teamKeyDel(apiId).then((r) => {
setBusy(false);
      if (r.ok) {
setOnSrv(false);
toastDirect('Clave de equipo quitada', 'ok');
      } else toastDirect('No se quitó: ' + teamErrText(r.error), 'err');
    });
  };
  return (
    <>
{onSrv ? <span className="chip">En equipo</span> : null}
<button type="button" className="btn" disabled={busy} onClick={push}>
Servidor
      </button>
{onSrv ? (
        <button type="button" className="btn btn-mini btn-danger" disabled={busy} onClick={drop}>
Quitar equipo
        </button>
      ) : null}
</>
  );
}

export function ApiAccessBox({ apiId }: { apiId: string }): React.JSX.Element {
  const adm = useAdmin();
  const [usersOpen, setUsersOpen] = useState(false);
  const [roster, setRoster] = useState<TeamUser[] | null>(null);
  const [pick, setPick] = useState('');
  const roles = ((adm.apiRoles || {})[apiId] || []) as string[];
  const ov = ((adm.apiUsers || {})[apiId] || {}) as Record<string, boolean>;
  const ovIds = Object.keys(ov);
  const toggleRole = (r: string) => {
    const next = roles.indexOf(r) >= 0 ? roles.filter((x) => x !== r) : roles.concat([r]);
    setApiRolesData(apiId, next);
  };
  const openUsers = () => {
    setUsersOpen(true);
    if (roster !== null) return;
    void teamList().then((r) => {
      if (r.ok) setRoster(r.users || []);
      else setRoster([]);
    });
  };
  const grant = (allow: boolean) => {
    if (!pick) return;
    setApiUserData(apiId, pick, allow);
    setPick('');
  };
  const who = (uid: string): string => {
    const f = (roster || []).find((u) => u.id === uid);
    return f ? (f.display || f.email) : uid.slice(0, 8) + '…';
  };
  return (
    <div className="adm-access">
      <div className="dim small">Quién puede usarla{roles.length ? '' : ' · todos los roles'}</div>
      <div className="adm-access-roles">
        {Object.keys(ROLES).map((r) => (
          <label key={r} className="adm-access-check">
            <input
              type="checkbox"
              checked={roles.indexOf(r) >= 0}
              onChange={() => toggleRole(r)}
            />{' '}
            {ROLES[r].label}
          </label>
        ))}
      </div>
      {!usersOpen ? (
        <button type="button" className="btn btn-mini" onClick={openUsers}>
          Excepciones por usuario ({ovIds.length})
        </button>
      ) : (
        <div className="adm-access-users">
          <div className="adm-access-pick">
            <select
              className="input"
              aria-label={'Usuario para ' + apiId}
              value={pick}
              onChange={(e) => setPick((e.target as HTMLSelectElement).value)}
            >
              <option value="">Elegir usuario…</option>
              {(roster || []).map((u) => (
                <option key={u.id} value={u.id}>
                  {(u.display || u.email) + ' (' + u.role + ')'}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-mini" disabled={!pick} onClick={() => grant(true)}>
              Permitir
            </button>
            <button type="button" className="btn btn-mini btn-danger" disabled={!pick} onClick={() => grant(false)}>
              Bloquear
            </button>
          </div>
          {ovIds.length ? (
            <div className="adm-access-ov">
              {ovIds.map((uid) => (
                <span key={uid} className="chip">
                  {who(uid) + ' · ' + (ov[uid] ? 'permitido' : 'bloqueado')}{' '}
                  <button type="button" aria-label={'Quitar excepción de ' + uid} onClick={() => setApiUserData(apiId, uid, null)}>
                    ✕
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function LeadLimitsBox(): React.JSX.Element {
  const adm = useAdmin();
  const [usersOpen, setUsersOpen] = useState(false);
  const [roster, setRoster] = useState<TeamUser[] | null>(null);
  const [pick, setPick] = useState('');
  const [num, setNum] = useState('');
  const lim = (adm.limits || {}) as { maxPerCycle?: number; leadRoles?: Record<string, { maxPerCycle?: number }>; leadUsers?: Record<string, { maxPerCycle?: number }> };
  const byRole = lim.leadRoles || {};
  const byUser = lim.leadUsers || {};
  const ovIds = Object.keys(byUser);
  const openUsers = () => {
    setUsersOpen(true);
    if (roster !== null) return;
    void teamList().then((r) => {
      if (r.ok) setRoster(r.users || []);
      else setRoster([]);
    });
  };
  const who = (uid: string): string => {
    const f = (roster || []).find((u) => u.id === uid);
    return f ? (f.display || f.email) : uid.slice(0, 8) + '…';
  };
  return (
    <div className="adm-access">
      <div className="dim small">Tope por ciclo (vacío = global {lim.maxPerCycle || 20})</div>
      <div className="adm-access-roles">
        {Object.keys(ROLES).map((r) => (
          <label key={r} className="adm-access-check" title={ROLES[r].label}>
            {ROLES[r].label}
            <input
              type="number"
              className="input"
              min={1}
              max={100}
              placeholder="—"
              aria-label={'Tope ciclo ' + ROLES[r].label}
              defaultValue={byRole[r] && byRole[r].maxPerCycle != null ? String(byRole[r].maxPerCycle) : ''}
              onBlur={(e) => setLeadLimitData('role', r, (e.target as HTMLInputElement).value)}
            />
          </label>
        ))}
      </div>
      {!usersOpen ? (
        <button type="button" className="btn btn-mini" onClick={openUsers}>
          Tope por usuario ({ovIds.length})
        </button>
      ) : (
        <div className="adm-access-users">
          <div className="adm-access-pick">
            <select className="input" aria-label="Usuario para tope" value={pick} onChange={(e) => setPick((e.target as HTMLSelectElement).value)}>
              <option value="">Elegir usuario…</option>
              {(roster || []).map((u) => (
                <option key={u.id} value={u.id}>
                  {(u.display || u.email) + ' (' + u.role + ')'}
                </option>
              ))}
            </select>
            <input type="number" className="input" min={1} max={100} placeholder="/ciclo" aria-label="Tope por ciclo" value={num} onChange={(e) => setNum((e.target as HTMLInputElement).value)} />
            <button type="button" className="btn btn-mini" disabled={!pick || !num} onClick={() => { setLeadLimitData('user', pick, num); setPick(''); setNum(''); }}>
              Fijar
            </button>
          </div>
          {ovIds.length ? (
            <div className="adm-access-ov">
              {ovIds.map((uid) => (
                <span key={uid} className="chip">
                  {who(uid) + ' · ' + (byUser[uid] && byUser[uid].maxPerCycle != null ? byUser[uid].maxPerCycle + '/ciclo' : 'hereda')}{' '}
                  <button type="button" aria-label={'Quitar tope de ' + uid} onClick={() => setLeadLimitData('user', uid, '')}>
                    ✕
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function ApiKeysBox({ scope, groups, openId, onToggle }: { scope: string; groups: ApiGroup[]; openId?: string | null; onToggle?: (id: string) => void }): React.JSX.Element {
  return (
    <>
{groups.map((g, i) => (
        <Fragment key={i}>
<div className="adm-group-head">{g.head}</div>
<div className="adm-grid adm-grid-keys">
{g.cards.map((p) => (
              <ApiCard key={p.id} scope={scope} p={p} open={openId === scope + ':' + p.id} onToggle={onToggle ? () => onToggle(scope + ':' + p.id) : undefined} />
            ))}
</div>
</Fragment>
      ))}
</>
  );
}
