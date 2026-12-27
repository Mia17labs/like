import type { MouseEvent as ReactMouseEvent } from 'react';
import { useEffect, useState } from 'react';
import { useView } from '../../store/slices/view';

import { usePipeFilter } from '../../store/slices/sysstate';

import { usePipeShown } from '../../store/slices/misc';
import { useBiz } from '../../store/slices/biz';
import { addUserSlice, getUsers as getUsersList, patchUserSlice, useUsers } from '../../store/slices/users';
import { getAuth } from '../../store/slices/auth';
import { useTasks } from '../../store/slices/tasks';
import { loadTeamTasks, startTeamTasksFeed, useTeamTasks } from '../../lib/team-tasks';
import { leadKeyOf, leadStageOf, loadTeamLeads, overlayLead, startTeamLeadsFeed, useTeamLeads } from '../../lib/team-leads';
import { teamRoster } from '../../lib/ai-team';
import { supabaseReady } from '../../lib/supabase';
import { usePipeApprovals } from '../../store/slices/pipeApprovals';
import { STAGES, stageLabel } from '../sistema/stages';
import { canManageTeamUser } from '../sistema/auth';
import { potMRR } from '../intel/suggest';
import { eur } from '../../lib/dom';
import { PipeFilt, PipeSide, Kanban, type PipeSideData, type KanOwnerCtl } from './comercial';
import { LeadClean } from '../intel/leadclean';

import { setPipeFilter } from './comercial';
import { callHelpToggle } from '../sistema/help';

function setPipeFilterVia(f: string): void {
setPipeFilter(f);
}

let rosterLoaded = false;

export function PipelineView(): React.JSX.Element {
  const view = useView();
  const pipeFilter = usePipeFilter();
  
  const [sidePlegado, setSidePlegado] = useState(true);
  const pipeShown = usePipeShown() || {};
  const biz = useBiz();
  const users = useUsers();
  const tasks = useTasks();
  const srvTasks = useTeamTasks();
  
  const srvLeads = useTeamLeads();
  const approvals = usePipeApprovals();
  const me = users.find((x) => x && x.id === getAuth().userId && x.active !== false) || null;
  const uid = me ? String(me.id || '') : '';
  const canMgr = canManageTeamUser(me);
  
  useEffect(() => {
    let stop: (() => void) | null = null;
    let stopLeads: (() => void) | null = null;
    try {
      if (!supabaseReady()) return undefined;
      void loadTeamTasks();
      try {
        stop = startTeamTasksFeed();
      } catch { /* noop */ }
      
      try {
        void loadTeamLeads();
        stopLeads = startTeamLeadsFeed();
      } catch { /* noop */ }
      if (canMgr && !rosterLoaded) {
        rosterLoaded = true;
        void teamRoster().then((r) => {
          if (!r.ok || !r.users) return;
          for (const u of r.users) {
            try {
              const has = (getUsersList() || []).some((x) => x && String(x.id) === String(u.id));
              if (has) {
                const patch: { name?: string; role: string; active: boolean } = { role: u.role, active: u.active };
                if (u.display) patch.name = u.display;
                patchUserSlice(String(u.id), patch);
              } else addUserSlice({ id: String(u.id), name: u.display || String(u.id), role: u.role, active: u.active });
            } catch { /* noop */ }
          }
        });
      }
    } catch { /* noop */ }
    return () => {
      try {
        if (stop) stop();
      } catch { /* noop */ }
      try {
        if (stopLeads) stopLeads();
      } catch { /* noop */ }
    };
  }, [canMgr]);
  
  const foundMap = new Map<string, string>();
  try {
    for (const t of srvLeads) if (t && t.key) foundMap.set(String(t.key), String(t.foundBy || ''));
  } catch { /* noop */ }
  
  const ownerOf = (b: typeof biz[number]): string => {
    try {
      const ov = overlayLead(b);
      if (ov && ov.ownerId) return String(ov.ownerId);
    } catch { /* noop */ }
    return String(b.ownerId || '');
  };
  const mineOn = pipeFilter === 'mine' && !!uid;
  const foundUid = pipeFilter.startsWith('svr:') ? pipeFilter.slice(4) : pipeFilter === 'foundMe' ? uid : '';
  const noOwnerOn = pipeFilter === 'noOwner';
  const bizList = mineOn
    ? biz.filter((b) => ownerOf(b) === uid)
    : foundUid
    ? biz.filter((b) => (foundMap.get(leadKeyOf(b) || '') || '') === foundUid)
    : noOwnerOn
    ? biz.filter((b) => !ownerOf(b))
    : biz.slice();
  
  let srvOnly: typeof biz = [];
  try {
    const localKeys = new Set(biz.map((b) => { try { return leadKeyOf(b); } catch { return ''; } }));
    srvOnly = srvLeads
      .filter((t) => t && t.key && !localKeys.has(t.key) && t.snap && t.snap.name)
      .filter((t) => (mineOn
        ? String(t.ownerId || '') === uid
        : foundUid
        ? String(t.foundBy || '') === foundUid
        : noOwnerOn
        ? !String(t.ownerId || '')
        : true))
      .map((t) => ({ id: 'srv:' + t.key, name: t.snap.name, sector: t.snap.sector, city: t.snap.city, country: t.snap.country, phone: t.snap.phone, reviews: t.snap.reviews, source: t.snap.source, ownerId: t.ownerId, ownerName: t.ownerName, stage: t.stage || 'nuevo' }));
  } catch { /* noop */ }
  const kanBiz = bizList.concat(srvOnly);
  const pending = approvals.filter((r) => r.status === 'pending');
  const myTasks = tasks.filter((t) => t.status !== 'done' && String(t.toUserId || '') === uid).length + srvTasks.filter((t) => String(t.toUserId || '') === uid).length;
  const total = kanBiz.length;
  
  const foundName = foundUid ? (users.find((x) => String(x.id) === foundUid) || null) : null;
  const filterSub = mineOn
    ? 'mis leads'
    : pipeFilter === 'foundMe'
    ? 'encontrados por mí'
    : noOwnerOn
    ? 'sin dueño'
    : foundUid
    ? 'encontrados por ' + ((foundName && (foundName.name || foundName.email)) || 'usuario')
    : 'toda la cartera';
  const apprRows = (canMgr ? pending.slice(0, 12) : pending.filter((r) => String(r.by) === uid || String(r.byName) === (me && me.name))).map((r) => ({
id: r.id, biz: r.bizName || (canMgr ? r.bizId : ''), by: r.byName || r.by,
from: stageLabel(r.fromStage), to: stageLabel(r.toStage),
  }));
  const assigneeRows = users.filter((x) => x && x.active && (x.role === 'comercial' || x.role === 'agent' || x.role === 'jefe' || x.role === 'jefe_comercial')).map((x) => ({ id: x.id, label: x.name || x.email || x.id }));
  const taskRows = tasks.filter((t) => {
    if (t.status === 'done') return false;
    if (canMgr) return true;
    return String(t.toUserId) === uid;
  }).slice(0, 15).map((t) => {
    const who = users.find((x) => String(x.id) === String(t.toUserId));
    return { id: t.id, title: t.title, who: who ? who.name || who.email : t.toUserId, due: t.due, fromName: t.fromName, notes: t.notes, canDelete: canMgr, bizId: t.bizId };
  }).concat(srvTasks.filter((t) => {
    if (canMgr) return true;
    return String(t.toUserId) === uid;
  }).slice(0, 15).map((t) => {
    const who = users.find((x) => String(x.id) === String(t.toUserId));
    return { id: t.id, title: t.title, who: (who ? who.name || who.email : t.toUserId) + ' · equipo', due: t.due, fromName: t.fromName, notes: t.notes, canDelete: canMgr, bizId: t.bizId };
  }));
  const shownMap: Record<string, number> = {};
  try {
Object.assign(shownMap, pipeShown);
  } catch {
    /* noop */
  }
  const KAN_LIMIT = 40;
  const pipeSideData: PipeSideData = {
apprMode: canMgr ? 'mgr' : 'mine',
approvals: apprRows,
approvalsEmpty: canMgr ? 'Sin solicitudes pendientes' : 'Tus cambios de etapa requieren OK de admin/jefe',
canForm: canMgr, assignees: assigneeRows,
bizOpts: biz.slice(0, 80).map((b) => ({ id: b.id, label: b.name || b.id })),
tasks: taskRows,
  };
  const cols = STAGES.map((st: [string, string]) => {
    const allItems = kanBiz.filter((b) => (leadStageOf(b) || b.stage || 'nuevo') === st[0]);
    
    let ordered = allItems;
    if (foundUid) {
      try {
        ordered = allItems.slice().sort((p, q) => {
          const pn = String(p.ownerName || '').toLowerCase() || 'zzzz';
          const qn = String(q.ownerName || '').toLowerCase() || 'zzzz';
          if (pn !== qn) return pn < qn ? -1 : 1;
          return (Number(q.updated || q.ts || 0) || 0) - (Number(p.updated || p.ts || 0) || 0);
        });
      } catch { ordered = allItems; }
    }
    const shown = shownMap[st[0]] || KAN_LIMIT;
    return {
stage: st[0], label: st[1], total: allItems.length,
items: ordered.slice(0, shown).map((b) => {
        const locked = String(b.id || '').indexOf('srv:') === 0;
        const pendObj = locked ? undefined : approvals.find((r) => r.status === 'pending' && String(r.bizId) === String(b.id));
        const pend = !!pendObj;
        const ou = users.find((x) => String(x.id) === String(b.ownerId));
        
        let ovName = '';
        try {
          const ov = overlayLead(b);
          if (ov) ovName = ov.ownerName || '';
        } catch { /* noop */ }
        const on = ou ? ou.name || ou.email || '' : b.ownerName || ovName;
        
        let foundByName = '';
        try {
          const key = locked ? String(b.id || '').slice(4) : leadKeyOf(b);
          const fb = (key ? foundMap.get(key) : '') || '';
          if (fb) {
            const fu = users.find((x) => String(x.id) === fb);
            if (fu) foundByName = String(fu.name || fu.email || '');
          }
        } catch { /* noop */ }
        let ctl: KanOwnerCtl | null = null;
        if (canMgr && !locked) {
ctl = {
users: users.filter((x) => x.active !== false && (x.role === 'comercial' || x.role === 'agent' || x.role === 'jefe' || x.role === 'admin')).map((x) => ({ id: x.id ?? '', label: x.name || x.email || x.id || '' })),
cur: String(b.ownerId || ''), bizId: b.id as string,
          };
        }
        if (canMgr && !locked) {
ctl = {
users: users.filter((x) => x.active !== false && (x.role === 'comercial' || x.role === 'agent' || x.role === 'jefe' || x.role === 'admin')).map((x) => ({ id: x.id ?? '', label: x.name || x.email || x.id || '' })),
cur: String(b.ownerId || ''), bizId: b.id as string,
          };
        }
        return {
id: b.id, name: b.name, sector: b.sector, city: b.city, country: b.country,

phone: b.phone ? String(b.phone) : undefined, email: b.email ? String(b.email) : undefined,
cc: b.cc ? String(b.cc) : undefined, source: b.source ? String(b.source) : undefined,

reviews: b.reviews ?? null,

rating: b.rating ?? null, score: b.score, scoreSource: b.scoreSource,
meta: locked ? 'equipo' : eur(potMRR(b)), pend, pendStage: pendObj ? stageLabel(pendObj.toStage) : '',
ownerName: (on || '') + (locked ? ' · equipo' : '') || null, ownerCtl: ctl, locked,
foundByName: foundByName || undefined,
        };
      }),
hasMore: ordered.length > shown, moreN: ordered.length - shown,
    };
  });
  return (
    <section className={view === 'pipeline' ? 'view active' : 'view'} id="view-pipeline">
<div className="view-head">
<h2>
Pipeline{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e: ReactMouseEvent<HTMLButtonElement>) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="pipeline"
data-help-key="pipeline"
aria-label="Ayuda: Pipeline"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Arrastra una tarjeta de columna a otra para cambiarla de etapa. Cada tarjeta muestra su contacto, su dueño y su MRR potencial.
</p>
{}
<div className="ops-kpis" id="pipeKpis">
<div className="pkpi">
<span className="pkpi-label">Leads</span>
<b id="pipeKpiLeads">{total}</b>
<em>{filterSub}</em>
</div>
<div className="pkpi">
<span className="pkpi-label">Mov. pendientes</span>
<b id="pipeKpiPending">{pending.length}</b>
<em>cambios de etapa sin aprobar</em>
</div>
<div className="pkpi">
<span className="pkpi-label">Tareas mías</span>
<b id="pipeKpiTasks">{myTasks}</b>
<em>asignadas a ti</em>
</div>
<div className="pkpi">
<span className="pkpi-label">Del equipo</span>
<b id="pipeKpiTeam">{srvOnly.length}</b>
<em>del pool compartido (solo lectura)</em>
</div>
</div>
</div>
<div className="crm-toolbar card card-pad u-mb12">
<div className="crm-toolbar-row">
<span id="pipeFilterRow" className="pipe-filter-row"><PipeFilt filter={pipeFilter} myTasks={myTasks} onFilter={(f) => setPipeFilterVia(f)} userOpts={canMgr ? users.filter((x) => x && x.active !== false).map((x) => ({ id: String(x.id ?? ''), label: String(x.name || x.email || x.id || '') })) : undefined} /></span>
<button type="button" className="btn btn-mini" aria-expanded={!sidePlegado} aria-controls="pipeSidePanels" onClick={() => setSidePlegado(!sidePlegado)} aria-label={sidePlegado ? 'Mostrar panel de aprobaciones y tareas del pipeline' : 'Plegar panel de aprobaciones y tareas del pipeline'}>
  {sidePlegado ? 'Aprobaciones ▸' : 'Plegar panel ◂'}
</button>
<LeadClean />
<button type="button" className="btn btn-mini" data-act="showView" data-arg="clientes">
Abrir clientes
          </button>
<button type="button" className="btn btn-mini" data-act="showView" data-arg="radar">
Capturar leads
          </button>
</div>
</div>
<div className={'pipe-layout' + (sidePlegado ? ' is-side-plegado' : '')}>
<div className="kan-wrap" tabIndex={0} role="region" aria-label="Pipeline de oportunidades">
<div className="kanban" id="kanban"><Kanban cols={cols} /></div>
</div>
<aside className="pipe-side" id="pipeSidePanels" hidden={sidePlegado}><PipeSide d={pipeSideData} /></aside>
</div>
</section>
  );
}
