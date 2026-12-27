import { resolveAct } from '../../lib/events';
import { bizById as _bizById } from '../intel/domain';
import type { BizItem } from '../../store/slices/biz';
import { consensusOf } from '../../lib/iascore';
import { telHref, waRowLink } from './wa';
import { trackContact } from './contact-log';
import { openMailCompose } from './mail-send';
import { BizThumb } from '../captura/bizthumb';
import { PhoneKind } from '../sistema/phonekind';
import { UiIcon } from '../sistema/ui-icons';

export function FlagCc({ cc }: { cc?: string | null }): React.JSX.Element {
  return <span className="flag">{cc || '?'}</span>;
}

function fichaBizOf(b: KanItem): BizItem | null {
  if (b.locked) {
    return {
      id: b.id, name: b.name, sector: b.sector, city: b.city, country: b.country,
      phone: b.phone, reviews: b.reviews ?? null, rating: b.rating ?? null,
      source: b.source || undefined,
    };
  }
  return b.id ? _bizById(b.id) : null;
}

export function PipeFilt({ filter, myTasks, onFilter, userOpts }: { filter: string; myTasks: number; onFilter?: (f: string) => void; userOpts?: { id: string; label: string }[] }): React.JSX.Element {
  
  return (
    <>
<button type="button" className={'btn btn-mini' + (filter === 'all' ? ' on' : '')} data-arg="all" onClick={onFilter ? () => onFilter('all') : undefined}>
Todos
      </button>
<button type="button" className={'btn btn-mini' + (filter === 'mine' ? ' on' : '')} data-arg="mine" onClick={onFilter ? () => onFilter('mine') : undefined}>
Mis leads
      </button>
<button type="button" className={'btn btn-mini' + (filter === 'foundMe' ? ' on' : '')} data-arg="foundMe" onClick={onFilter ? () => onFilter('foundMe') : undefined}>
Encontrados por mí
      </button>
<button type="button" className={'btn btn-mini' + (filter === 'noOwner' ? ' on' : '')} data-arg="noOwner" onClick={onFilter ? () => onFilter('noOwner') : undefined}>
Sin dueño
      </button>
{userOpts && userOpts.length ? (
<select className="input kan-owner-sel" data-change-act="pipeOwnerFilterUser" data-change-value="1" aria-label="Encontrado por usuario" defaultValue={filter.startsWith('svr:') ? filter.slice(4) : ''} key={'pfu-' + filter}>
<option value="">Encontrado por…</option>
          {userOpts.map((x) => (
            <option key={x.id} value={x.id}>
{x.label}
</option>
          ))}
</select>
      ) : null}
{myTasks ? (
        <span className="pipe-task-badge" title="Tareas abiertas asignadas a ti">
{myTasks} tareas
        </span>
      ) : null}
</>
  );
}

export interface ApprovalRow {
id: string | undefined;
biz: string | undefined;
by: string | undefined;
from: string | undefined;
to: string | undefined;
}

export interface TaskRow {
id: string | undefined;
title: string | undefined;
who: string | undefined;
due: string | undefined;
fromName: string | undefined;
notes: string | undefined;
canDelete: boolean;
bizId?: string;
}

export interface PipeSideData {
apprMode: 'mgr' | 'mine';
approvals: ApprovalRow[];
approvalsEmpty: string;
canForm: boolean;
assignees: { id: string | undefined; label: string | undefined }[];
bizOpts: { id: string | undefined; label: string | undefined }[];
tasks: TaskRow[];
}

export function PipeSide({ d }: { d: PipeSideData }): React.JSX.Element {
  return (
    <>
<div className="card card-pad pipe-side-card">
<div className="card-title">Aprobaciones pipeline</div>
{d.approvals.length ? (
          <>
{d.approvals.map((r) =>
d.apprMode === 'mgr' ? (
                <div key={r.id} className="pipe-req card-pad">
<b>{r.biz}</b>
<div className="dim small">{r.by}{' · ' + r.from + ' → ' + r.to}</div>
<div className="u-frow6-mt8">
<button type="button" className="btn btn-mini btn-primary" data-act="approvePipeMove" data-arg={r.id}>
Aprobar
                    </button>
<button type="button" className="btn btn-mini" data-act="rejectPipeMove" data-arg={r.id}>
Rechazar
                    </button>
</div>
</div>
              ) : (
                <div key={r.id} className="pipe-req card-pad">
<b>{r.biz}</b>
<div className="dim small">Pendiente: {r.to}</div>
</div>
              ),
            )}
</>
        ) : (
          <p className="dim small">{d.approvalsEmpty}</p>
        )}
</div>
<div className="card card-pad pipe-side-card">
<div className="card-title">Tareas</div>
{d.canForm ? (
          <div className="pipe-task-form">
<input className="input" id="taskTitle" placeholder="Título de la tarea" />
<select className="input" id="taskAssignee" aria-label="Comercial asignado">
<option value="">Comercial…</option>
{d.assignees.map((x) => (
                <option key={x.id} value={x.id}>
{x.label}
</option>
              ))}
</select>
<select className="input" id="taskBiz" aria-label="Lead asociado (opcional)">
<option value="">Lead (opcional)</option>
{d.bizOpts.map((b) => (
                <option key={b.id} value={b.id}>
{b.label}
</option>
              ))}
</select>
<input className="input" id="taskDue" type="date" aria-label="Fecha límite" />
<input className="input" id="taskNotes" placeholder="Notas" />
<button type="button" className="btn btn-primary btn-mini" data-act="assignTask">
Asignar tarea
            </button>
</div>
        ) : null}
{d.tasks.length ? (
          <>
{d.tasks.map((t) => (
              <div key={t.id} className="pipe-task card-pad place-card-trigger" onClick={(e) => { if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return; if (!t.bizId) return; const biz = _bizById(t.bizId); if (biz) { const f = resolveAct('openPlaceCard'); if (typeof f === 'function') f(biz); } }}>
<b>{t.title}</b>
<div className="dim small">{t.who}{t.due ? ' · ' + t.due : ''}{t.fromName ? ' · de ' + t.fromName : ''}</div>
{t.notes ? <div className="small">{t.notes}</div> : null}
<div className="u-frow6-mt6w">
<button type="button" className="btn btn-mini" data-act="completeTask" data-arg={t.id}>
Completar
                  </button>
{t.canDelete ? (
                    <button type="button" className="btn btn-mini" data-act="deleteTask" data-arg={t.id}>
Eliminar
                    </button>
                  ) : null}
{t.bizId ? (
                    <button type="button" className="btn btn-mini" onClick={() => { const biz = _bizById(t.bizId); if (biz) { const f = resolveAct('openPlaceCard'); if (typeof f === 'function') f(biz); } }} aria-label={'Abrir ficha de la empresa de ' + t.title}>
Ficha
                    </button>
                  ) : null}
</div>
</div>
            ))}
</>
        ) : (
          <p className="dim small">Sin tareas abiertas</p>
        )}
</div>
</>
  );
}

export interface KanOwnerCtl {
users: { id: string; label: string }[];
cur: string;
bizId: string;
}

export interface KanItem {
id: string | undefined;
name: string | undefined;
sector: string | undefined;
city: string | undefined;
country: string | undefined;
meta: string;
pend: boolean;
pendStage: string | undefined;
ownerName: string | null;
ownerCtl: KanOwnerCtl | null;

foundByName?: string;

locked?: boolean;

phone?: string;
email?: string;
cc?: string;
source?: string;

reviews?: number | null;

rating?: number | null;
score?: unknown;
scoreSource?: unknown;
}

export interface KanCol {
stage: string;
label: string;
total: number;
items: KanItem[];
hasMore: boolean;
moreN: number;
}

export function Kanban({ cols }: { cols: KanCol[] }): React.JSX.Element {
  return (
    <>
{cols.map((st) => (
        <div key={st.stage} className="kan-col" data-stage={st.stage}>
<div className="kan-head">
<b>{st.label}</b>
<span className="kan-count">{st.total}</span>
</div>
<div className="kan-body" data-stage={st.stage}>
{st.items.length ? (
              <>
{st.items.map((b) => {
                  
                  const nm = String(b.name || 'el negocio');
                  const srcK = String(b.source || '');
                  const srcLabel = srcK === 'google' ? 'Google' : srcK === 'osm' ? 'OSM' : srcK;
                  const mailSafe = b.email ? String(b.email).replace(/[\s<>"']/g, '') : '';
                  const wa = waRowLink(b.phone, b.cc || b.country || null, nm);
                  const ia = consensusOf(b);
                  
                  const abreFicha = (): void => {
                    if (!b.id) return;
                    const biz = fichaBizOf(b);
                    if (!biz) return;
                    const f = resolveAct('openPlaceCard');
                    if (typeof f === 'function') f(biz);
                  };
                  return (
                  <div key={b.id} className={'kan-card' + (b.pend ? ' kan-pending' : '') + (b.locked ? ' kan-srv' : '')} draggable={b.locked ? 'false' : 'true'} data-id={b.id} title={b.locked ? 'Del equipo (solo lectura)' : undefined} onClick={(e) => { if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return; abreFicha(); }}>
<div className="kan-top">
<button type="button" className="kan-name" onClick={abreFicha} aria-label={'Abrir ficha de ' + nm}>
<BizThumb biz={b.id ? _bizById(b.id) : null} className="biz-thumb--kan" />
<b>{b.name}</b>
</button>
{ia ? <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span> : b.rating ? <span className="kan-rate" title="Rating real medido">{b.rating} ★</span> : null}
</div>
<div className="kan-sub">{b.sector || ''}{' · ' + (b.city || '') + ' '}<FlagCc cc={b.country} />{srcLabel ? <> · <span className={'ct-src ct-src-' + srcK}>{srcLabel}</span></> : null}</div>
{}
<div className="kan-ct" aria-label={'Acciones de ' + nm}>
<div className="ct-rail" role="group" aria-label={'Canales de contacto de ' + nm}>
{b.phone ? (
<a className="kan-ct-item kan-ct-tel" href={telHref(b.phone)} aria-label={'Llamar a ' + nm} title={b.phone} onClick={() => trackContact(b, 'tel')}>
<UiIcon name="phone" size={12} /><span className="kan-tel-nums">{b.phone}</span><PhoneKind phone={b.phone} cc={b.cc || b.country || null} className="pk-in" />
                        </a>
                      ) : null}
                      {wa ? (
<a className="kan-ct-item kan-ct-wa" href={wa} target="_blank" rel="noopener noreferrer" title="WhatsApp (el número es un móvil real en su país; no verificado en la app)" aria-label={'WhatsApp a ' + nm} onClick={() => trackContact(b, 'whatsapp')}>
<UiIcon name="wa" size={12} />WhatsApp
                        </a>
                      ) : null}
{mailSafe ? (
                        <a className="kan-ct-item" href={'mailto:' + mailSafe} aria-label={'Escribir a ' + nm} onClick={(e) => { e.preventDefault(); openMailCompose(b, 'fila'); }}>
<UiIcon name="mail" size={12} /><span className="kan-ct-mail">{mailSafe}</span>
                        </a>
                      ) : null}
</div>
<button type="button" className="ct-ghost" onClick={abreFicha} aria-label={'Abrir ficha de ' + nm} title="Abrir ficha">
<UiIcon name="info" size={13} />
</button>
</div>
{}
{b.meta && b.meta !== 'N/D' && !b.locked ? (
<div className="kan-meta">{'MRR ' + b.meta + '/mes'}</div>
) : null}
{}
{b.ownerName ? (
                      <div className="kan-owner">Responsable: {b.ownerName}</div>
                    ) : b.ownerCtl ? null : (
                      <div className="kan-owner dim">Sin dueño</div>
                    )}
{b.foundByName ? (
                      <div className="kan-owner dim" title="Quien encontró el lead (fuente: found_by del pool del equipo)">
Encontrado por {b.foundByName}
                      </div>
                    ) : null}
{b.ownerCtl ? (
                      <div className="kan-owner-assign">
<select className="input kan-owner-sel" data-change-act="assignBizOwner" data-arg={b.ownerCtl.bizId} draggable="false" defaultValue={b.ownerCtl.cur} key={'ow-' + b.id + '-' + b.ownerCtl.cur}>
<option value="">— Sin dueño —</option>
{b.ownerCtl.users.map((x) => (
                            <option key={x.id} value={x.id}>
{x.label}
</option>
                          ))}
</select>
</div>
                    ) : null}
{b.pend ? <div className="kan-pending-tag">Pendiente: {b.pendStage}</div> : null}
</div>
                  );
                })}
{st.hasMore ? (
                  <button type="button" className="btn btn-mini kan-more u-m8-wfull16" data-act="showMorePipeline" data-arg={st.stage}>
Mostrar {st.moreN} más
                  </button>
                ) : null}
</>
            ) : (
              <p className="dim small u-pad8-dim">Vacío</p>
            )}
</div>
</div>
      ))}
</>
  );
}
