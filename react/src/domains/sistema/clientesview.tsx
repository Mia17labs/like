const HEADS = ['Negocio', 'Ubicación', 'Contacto', 'Reseñas', 'Ficha', 'Etapa', 'Origen', 'Equipo', 'Actualizado'];

import { LeadClean } from '../intel/leadclean';
import { useEffect, useState } from 'react';
import { useView } from '../../store/slices/view';

import { useBiz } from '../../store/slices/biz';
import { supabaseReady } from '../../lib/supabase';
import { leadKeyOf, loadTeamLeads, overlayLead, startTeamLeadsFeed, useTeamLeads } from '../../lib/team-leads';
import { ClientesBody } from './misc';
import type { BizItem } from '../../store/slices/biz';

import { useDossierView } from '../../store/slices/misc';
import { Dossier, type DossierBiz } from '../intel/intel';

import { CrmDetail, type CrmBiz } from '../comercial/comercial';

export function dossierContent(v: unknown): React.JSX.Element | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; b?: unknown };
  if (o.kind === 'crm') {
    const b = o.b;
    if (!b || typeof b !== 'object') return null;
    const r = b as Record<string, unknown>;
    if (typeof r.id !== 'string') return null;

    return <CrmDetail key={r.id} b={b as CrmBiz} />;
  }
  return <Dossier b={dossierBiz(v)} />;
}

function dossierBiz(v: unknown): DossierBiz | null {
  if (!v || typeof v !== 'object') return null;
  const b = (v as { b?: unknown }).b;
  return b && typeof b === 'object' ? (b as DossierBiz) : null;
}
import { callHelpToggle } from './help';
import { STAGES, stageIdxOf } from './stages';
import { UiIcon } from './ui-icons';

import { PipeFilt, setPipeFilter } from '../comercial/comercial';
import { useUsers, addUserSlice, patchUserSlice, getUsers } from '../../store/slices/users';
import { getAuth } from '../../store/slices/auth';
import { canManageTeamUser } from './auth';
import { usePipeFilter } from '../../store/slices/sysstate';
import { teamRoster } from '../../lib/ai-team';

import {
crmExportJSON,
crmExportCSV,
crmSelectAll,
crmDeleteSelected,
crmOpenDetail,
} from '../comercial/comercial';

function crmFilter(list: BizItem[], q: string, col: string, dir: 1 | -1, cc: string, minP: number): BizItem[] {
  const out = list.filter((b) => {
    if ((b.reviews || 0) < minP) return false;
    if (cc !== 'ALL' && b.country !== cc) return false;
    if (!q) return true;
    const hay: string = [b.name, b.city, b.sector, b.phone, b.email, b.website, b.country].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  });
  const loc = (x: string | undefined): string => String(x || '');
  out.sort((a, b) => {
    let cmp: number = 0;
    if (col === 'name') cmp = loc(a.name).localeCompare(loc(b.name));
    else if (col === 'city') cmp = loc(a.city).localeCompare(loc(b.city));
    else if (col === 'country') cmp = loc(a.country).localeCompare(loc(b.country));
    else if (col === 'updated') cmp = (b.updated || b.ts || 0) - (a.updated || a.ts || 0);
    else if (col === 'tel') cmp = (a.phone ? 1 : 0) - (b.phone ? 1 : 0);
    else if (col === 'stage') cmp = stageIdxOf(loc(a.stage)) - stageIdxOf(loc(b.stage));
    else if (col === 'source') cmp = loc(a.source).localeCompare(loc(b.source));
    else if (col === 'owner') cmp = loc(a.ownerName || a.ownerId).localeCompare(loc(b.ownerName || b.ownerId));
    else cmp = (b.reviews || 0) - (a.reviews || 0);
    return cmp * dir;
  });
  return out;
}

const HEAD_SORT: Record<string, string> = {
  Negocio: 'name',
  Ubicación: 'city',
  Contacto: 'tel',
  Reseñas: 'prob',
  Etapa: 'stage',
  Origen: 'source',
  Equipo: 'owner',
  Actualizado: 'updated',
};
const sortDefaultDir = (k: string): 'asc' | 'desc' => (k === 'prob' || k === 'updated' || k === 'tel' ? 'desc' : 'asc');

let clienteRosterLoaded = false;

export function ClientesView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();
  const [q, setQ] = useState('');
  const [sortCol, setSortCol] = useState('prob');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [cc, setCc] = useState('ALL');
  const [minP, setMinP] = useState('0');
  const [stage, setStage] = useState('ALL');

  function toggleSort(k: string): void {
    if (k === sortCol) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else {
      setSortCol(k);
      setSortDir(sortDefaultDir(k));
    }
  }

  const [, setTick] = useState(0);
useEffect(() => {
    const onBiz = () => setTick((t) => t + 1);
window.addEventListener('mialike:biz-changed', onBiz);
    return () => window.removeEventListener('mialike:biz-changed', onBiz);
  }, []);
  
  const srvLeads = useTeamLeads();
  
  const usersL = useUsers();
  const pipeFilter = usePipeFilter();
  const me = usersL.find((x) => x && x.id === getAuth().userId && x.active !== false) || null;
  const uid = me ? String(me.id || '') : '';
  const canMgr = canManageTeamUser(me);
  useEffect(() => {
    let stop: (() => void) | null = null;
    try {
      if (!supabaseReady()) return undefined;
      void loadTeamLeads();
      stop = startTeamLeadsFeed();
      if (canMgr && !clienteRosterLoaded) {
        clienteRosterLoaded = true;
        try {
          void teamRoster().then((r) => {
            if (!r.ok || !r.users) return;
            for (const u of r.users) {
              try {
                const has = (getUsers() || []).some((x) => x && String(x.id) === String(u.id));
                if (has) {
                  const patch: { name?: string; role: string; active: boolean } = { role: u.role, active: u.active };
                  if (u.display) patch.name = u.display;
                  patchUserSlice(String(u.id), patch);
                } else addUserSlice({ id: String(u.id), name: u.display || String(u.id), role: u.role, active: u.active });
              } catch { /* noop */ }
            }
          });
        } catch { /* noop */ }
      }
    } catch { /* noop */ }
    return () => {
      try {
        if (stop) stop();
      } catch { /* noop */ }
    };
  }, [canMgr]);
  const countries: string[] = Array.from(
    new Set(biz.filter((b) => b && b.country).map((b) => b.country as string)),
  ).sort() as string[];
  const foundMap = new Map<string, string>();
  try {
    for (const t of srvLeads) if (t && t.key) foundMap.set(String(t.key), String(t.foundBy || ''));
  } catch { /* noop */ }
  const ownerOf = (b: BizItem): string => {
    try {
      const ov = overlayLead(b);
      if (ov && ov.ownerId) return String(ov.ownerId);
    } catch { /* noop */ }
    return String(b.ownerId || '');
  };
  const mineOn = pipeFilter === 'mine' && !!uid;
  const foundUid = pipeFilter.startsWith('svr:') ? pipeFilter.slice(4) : pipeFilter === 'foundMe' ? uid : '';
  const noOwnerOn = pipeFilter === 'noOwner';
  const ownerPass = (b: BizItem): boolean => {
    if (mineOn) return ownerOf(b) === uid;
    if (foundUid) {
      let by = String(b.foundBy || '');
      try {
        if (!by) by = foundMap.get(leadKeyOf(b) || '') || '';
      } catch { /* noop */ }
      return by === foundUid;
    }
    if (noOwnerOn) return !ownerOf(b);
    return true;
  };
  
  let allBiz: BizItem[] = biz.slice();
  try {
    const localKeys = new Set(biz.map((b) => { try { return leadKeyOf(b); } catch { return ''; } }));
    allBiz = biz.slice().concat(srvLeads
      .filter((t) => t && t.key && !localKeys.has(t.key) && t.snap && t.snap.name)
      .map((t) => ({ id: 'srv:' + t.key, name: t.snap.name, sector: t.snap.sector, city: t.snap.city, country: t.snap.country, phone: t.snap.phone, reviews: t.snap.reviews, source: t.snap.source, ownerId: t.ownerId, ownerName: (t.ownerName || '') + ' · equipo', foundBy: String(t.foundBy || '') })));
  } catch { /* noop */ }
  const base = crmFilter(allBiz.filter(ownerPass), q.trim().toLowerCase(), sortCol, sortDir === 'asc' ? 1 : -1, cc, parseInt(minP, 10) || 0);
  
  const stageCount = (id: string): number => base.filter((b) => (b.stage || 'nuevo') === id).length;
  const list = stage === 'ALL' ? base : base.filter((b) => (b.stage || 'nuevo') === stage);
  const kpis = [
    { k: 'total', label: 'clientes', n: allBiz.length },
    { k: 'tel', label: 'con teléfono', n: allBiz.filter((b) => b.phone).length },
    { k: 'mail', label: 'con email', n: allBiz.filter((b) => b.email).length },
    { k: 'web', label: 'con web', n: allBiz.filter((b) => b.website || b.websiteUri).length },
  ];

  const dossierV = useDossierView();
  const rows = list.map((b) => {
    const upd = (b.updated as number | undefined) || (b.ts as number | undefined);
    let owner = String(b.ownerName || '');
    if (!owner) {
      try {
        const ov = overlayLead(b);
        if (ov) owner = ov.ownerName || '';
      } catch { /* noop */ }
    }
    return {
id: String(b.id || ''), name: String(b.name || ''), sector: String(b.sector || ''), city: String(b.city || ''), country: String(b.country || ''),
phone: String(b.phone || ''), email: String(b.email || ''), website: String(b.website || ''), reviews: (b.reviews as number | null | undefined) ?? null,
source: String(b.source || ''), owner, ud: upd ? new Date(upd).toLocaleDateString() : '—',
cc: String((b as { cc?: string }).cc || ''),
stage: String(b.stage || ''), rating: typeof b.rating === 'number' ? b.rating : null,
    };
  });
  return (
    <section className={view === 'clientes' ? 'view active' : 'view'} id="view-clientes">
<div className="view-head">
<h2>
Base de clientes{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="clientes"
data-help-key="clientes"
aria-label="Ayuda: Base de clientes"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Toda la cartera del Radar y los Scanners. Ordena, filtra, exporta/importa. Cada escaneo enriquece el mismo registro.</p>
</div>
<div className="cl-kpis">
{kpis.map((k) => (
            <div key={k.k} className={'cl-kpi cl-kpi--' + k.k}>
<b>{k.n}</b>
<span>{k.label}</span>
</div>
          ))}
</div>
<div className="crm-toolbar card card-pad cl-toolbar">
<div className="crm-toolbar-row cl-tools">
<label className="cl-search">
<UiIcon name="search" size={15} />
<input
type="search"
id="crmSearch"
placeholder="Buscar nombre, ciudad, teléfono, email, sector…"
aria-label="Buscar nombre, ciudad, teléfono, email, sector…"
value={q}
onChange={(e) => setQ(e.target.value)}
          />
</label>
<select id="crmSort" className="input" aria-label="Ordenar clientes" value={sortCol} onChange={(e) => { setSortCol(e.target.value); setSortDir(sortDefaultDir(e.target.value)); }}>
<option value="prob">Más reseñas</option>
<option value="name">Nombre A–Z</option>
<option value="city">Ciudad</option>
<option value="tel">Con teléfono</option>
<option value="stage">Etapa</option>
<option value="source">Origen</option>
<option value="owner">Dueño</option>
<option value="updated">Últimos actualizados</option>
<option value="country">País</option>
</select>
<select id="crmCountry" className="input" aria-label="Filtrar por país" value={cc} onChange={(e) => setCc(e.target.value)}>
<option value="ALL">Todos los países</option>
{countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
</select>
<select id="crmMinScore" className="input" aria-label="Mínimo de reseñas" value={minP} onChange={(e) => setMinP(e.target.value)}>
<option value="0">Todas las reseñas</option>
<option value="10">≥ 10 reseñas</option>
<option value="25">≥ 25 reseñas</option>
<option value="50">≥ 50 reseñas</option>
</select>
</div>
<div className="crm-toolbar-row cl-owner-row">
<PipeFilt
            filter={pipeFilter}
            myTasks={0}
            userOpts={canMgr ? usersL.filter((x) => x && x.active !== false).map((x) => ({ id: String(x.id ?? ''), label: String(x.name || x.email || x.id || '') })) : undefined}
            onFilter={(f) => setPipeFilter(f)}
          />
</div>
<div className="cl-stages" role="group" aria-label="Filtrar por etapa">
<button type="button" aria-pressed={stage === 'ALL'} onClick={() => setStage('ALL')}>Todas <b>{base.length}</b></button>
{STAGES.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={stage === id} onClick={() => setStage(stage === id ? 'ALL' : id)}>
{label} <b>{stageCount(id)}</b>
</button>
          ))}
</div>
<div className="crm-toolbar-row cl-actions">
<span className="dim small cl-status" id="crmStatus">
{list.length + ' / ' + biz.length + ' registros'}
</span>
<button type="button" className="btn btn-mini" onClick={() => crmSelectAll()}>
Elegir todos
          </button>
<button type="button" className="cl-delete" onClick={() => crmDeleteSelected()}>
  <UiIcon name="trash" size={16} /> Borrar elegidos
          </button>
<LeadClean />
<span className="cl-sep" aria-hidden="true"></span>
<label className="btn btn-mini u-cursor-ptr-m0">
Importar JSON
            <input type="file" id="crmImportFile" accept="application/json,.json" hidden data-change-act="crmImportJSON" data-change-event />
</label>
<button type="button" className="btn btn-mini" onClick={() => crmExportCSV()}>
Exportar CSV
          </button>
<button type="button" className="btn btn-mini btn-primary" onClick={() => crmExportJSON()}>
Exportar JSON
          </button>
</div>
</div>
<div className="card card-pad crm-table-wrap" tabIndex={0} role="region" aria-label="Tabla de clientes">
<table className="crm-table cl-table" id="crmTable">
<thead>
<tr>
<th><span className="sr-only">Seleccionar</span></th>
{HEADS.map((h) => {
                const k: string = HEAD_SORT[h];
                const on = !!k && sortCol === k;
                if (!k) return <th key={h}>{h}</th>;
                return (
                  <th key={h} aria-sort={on ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}>
                    <button type="button" className={'cl-th' + (on ? ' is-on' : '')} onClick={() => toggleSort(k)} aria-label={'Ordenar por ' + h.toLowerCase() + (on ? ', activo; pulsar para invertir' : '')} title={'Ordenar por ' + h.toLowerCase()}>
                      {h}{' '}
                      <span className="cl-th-dir" aria-hidden="true">{on ? (sortDir === 'asc' ? '↑' : '↓') : '⇅'}</span>
                    </button>
                  </th>
                );
              })}
<th><span className="sr-only">Acciones</span></th>
</tr>
</thead>
<tbody id="crmBody"><ClientesBody rows={rows} onOpen={(id) => crmOpenDetail(id)} /></tbody>
</table>
<p className="empty" id="crmEmpty" hidden={list.length > 0}>
Sin clientes aún. Lanza el Radar o busca, luego + Cartera.
        </p>
</div>
<div className="card card-pad u-mt14" id="crmDetail" hidden>{dossierContent(dossierV)}</div>
</section>
  );
}
