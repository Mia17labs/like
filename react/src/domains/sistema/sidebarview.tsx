import type { ActName } from '../../lib/actNames';
import { Fragment } from 'react';
import { VersionFoot } from './versionview';

import { useView } from '../../store/slices/view';
import { useBiz } from '../../store/slices/biz';
import { usePack } from '../../store/slices/pack';
import { useTasks } from '../../store/slices/tasks';
import { agendaGroups } from './agenda-run';
import { topbarBadges } from './panel-run';

import { useNavUserView } from '../../store/slices/misc';
import { UserChip, type ChipUser } from './misc';
function navUserState(v: unknown): ChipUser | null {
  if (!v || typeof v !== 'object') return null;
  const u = (v as { u?: unknown }).u as ChipUser | null;
  if (!u || typeof u !== 'object') return null;
  return u;
}
import { useHubMode } from '../../store/slices/hubMode';
import { useAdmin } from '../../store/slices/admin';
import { useAuth } from '../../store/slices/auth';
import { useUsers } from '../../store/slices/users';
import { useWorkMode } from '../../store/slices/workMode';
import { HUB_NAV, SELL_NAV } from './nav';
import { isAdminUser, canManageTeamUser, featureOnFor } from './auth';

import { exportFullState, exportStateNoSecrets, importFullState } from '../io/io';

import { resolveAct } from '../../lib/events';
function callShell(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

type NavItemDef = { v: string; icon: string; t: string; badge?: React.ReactNode };

function NavBadge({ id, n, className, title }: { id: string; n: number; className?: string; title?: string }): React.JSX.Element {
  return (
    <em id={id} className={className} title={title} hidden={!n}>{n ? String(n) : ''}</em>
  );
}
type NavSectionDef = { label: string; items: NavItemDef[] };

const ICON_PATH = 'assets/icons/line/';

const SECTIONS: NavSectionDef[] = [
  { label: 'System', items: [
    { v: 'connect', icon: ICON_PATH + 'connections.svg', t: 'Connections' },
    { v: 'ia', icon: ICON_PATH + 'chip.svg', t: 'AI models' },
    { v: 'tools', icon: ICON_PATH + 'wrench.svg', t: 'Herramientas' },
  ] },
  { label: 'Equipo', items: [
    { v: 'panel', icon: ICON_PATH + 'gauge.svg', t: 'Panel' },
    { v: 'agenda', icon: ICON_PATH + 'calendar.svg', t: 'Agenda' },
    { v: 'pipeline', icon: ICON_PATH + 'funnel.svg', t: 'Pipeline' },
  ] },
  { label: 'Intelligence', items: [
    { v: 'mapa', icon: ICON_PATH + 'briefcase.svg', t: 'Portfolio' },
    { v: 'score', icon: ICON_PATH + 'star.svg', t: 'Score' },
    { v: 'radar', icon: ICON_PATH + 'radar.svg', t: 'Radar' },
    { v: 'prospectos', icon: ICON_PATH + 'idcard.svg', t: 'Leads' },
    { v: 'propuestas', icon: ICON_PATH + 'doc.svg', t: 'Propuestas' },
    { v: 'term', icon: ICON_PATH + 'chat.svg', t: 'AI Chat' },
  ] },
  { label: 'Scanners & Análisis', items: [
    { v: 'scanners', icon: ICON_PATH + 'scan.svg', t: 'Scanners' },
    { v: 'analisis', icon: ICON_PATH + 'chart.svg', t: 'Analysis 360' },
  ] },
  { label: 'Production', items: [
    { v: 'datos', icon: ICON_PATH + 'database.svg', t: 'Data' },
    { v: 'webs', icon: ICON_PATH + 'globe.svg', t: 'Webs' },
    { v: 'webbook', icon: ICON_PATH + 'calcheck.svg', t: 'Booking web' },
    { v: 'shops', icon: ICON_PATH + 'store.svg', t: 'Stores' },
    { v: 'media', icon: ICON_PATH + 'photo.svg', t: 'Media' },
    { v: 'bots', icon: ICON_PATH + 'robot.svg', t: 'AI Bots' },
  ] },
  { label: 'Channels & SMM', items: [
    { v: 'smm', icon: ICON_PATH + 'bubbleheart.svg', t: 'SMM Panel' },
    { v: 'smspool', icon: ICON_PATH + 'megaphone.svg', t: 'SMS / SMSPool' },
  ] },
  { label: 'Sales', items: [
    { v: 'taller', icon: ICON_PATH + 'wrench.svg', t: 'Workshop' },
    { v: 'servicios', icon: ICON_PATH + 'listcheck.svg', t: 'Services' },
    { v: 'campanas', icon: ICON_PATH + 'target.svg', t: 'Campaigns' },
    { v: 'entrega', icon: ICON_PATH + 'box.svg', t: 'Delivery' },
  ] },
  { label: 'Auto pilot', items: [
    { v: 'auto', icon: ICON_PATH + 'bolt.svg', t: 'Auto' },
    { v: 'servicio', icon: ICON_PATH + 'usercheck.svg', t: 'Self-service' },
  ] },
  { label: 'Integrations', items: [
    { v: 'apps', icon: ICON_PATH + 'grid4.svg', t: 'Apps' },
    { v: 'osint', icon: ICON_PATH + 'eye.svg', t: 'Osint' },
  ] },
  { label: 'Organization', items: [
    { v: 'users', icon: ICON_PATH + 'people.svg', t: 'Usuarios' },
    { v: 'clientes', icon: ICON_PATH + 'idcard.svg', t: 'Clientes' },
    { v: 'admin', icon: ICON_PATH + 'shield.svg', t: 'Admin' },
  ] },
  { label: 'Help', items: [
    { v: 'guia', icon: ICON_PATH + 'book.svg', t: 'Guía' },
  ] },
  { label: 'Cuenta', items: [
    { v: 'cuenta', icon: ICON_PATH + 'usercheck.svg', t: 'Cuenta' },
  ] },
];

export function SidebarView(): React.JSX.Element {
  const view = useView();
  const hubMode = useHubMode();
  const admin = useAdmin();
  const auth = useAuth();
  const users = useUsers();
  const workMode = useWorkMode();

  const mode = hubMode || 'marketing';
  const HUBN: Record<string, string[]> = HUB_NAV;
  const list: string[] = HUBN[mode] || HUBN.marketing;
  const me = users.find((u) => u && String(u.id) === String(auth ? auth.userId : '') && u.active !== false) || null;
  const isAdm = isAdminUser(me);
  const canTeam = canManageTeamUser(me);
  const features = admin ? admin.features : undefined;
  const effWork = me && ((me).workMode === 'sell' || (me).workMode === 'full')
? (me).workMode
: (workMode === 'sell' ? 'sell' : 'full');
  const sell = effWork === 'sell';

  const navUser = navUserState(useNavUserView());

useBiz();
usePack();
useTasks();
  const agGroups = agendaGroups();
  const tBadges = topbarBadges();
  const nAgenda = agGroups.due.length + agGroups.prop.length;
  const navBadges: Record<string, React.ReactNode> = {
agenda: (<NavBadge id="agendaBadge" n={nAgenda} />),
pipeline: (<><NavBadge id="pipeBadge" n={tBadges.pipe} /><NavBadge id="taskBadge" className="nav-badge-task" title="Tareas abiertas" n={tBadges.tasks} /></>),
servicios: (<NavBadge id="packBadge" n={tBadges.pack} />),
mapa: (<NavBadge id="mapaBadge" n={tBadges.mapa} />),
  };
  const navShow = (key: string): boolean => {
    const allowed = featureOnFor(features, key, isAdm, canTeam) || key === 'guia' || key === 'connect';
    if (!allowed) return false;
    let show = list.indexOf(key) >= 0;
    if (sell && mode === 'marketing') show = ((SELL_NAV as string[]).indexOf(key) >= 0 || key === 'connect');
    return show;
  };
  return (
    <>

<button type="button" className="sidebar-toggle" id="btnSidebarToggle" onClick={() => callShell('toggleSidebar')} title="Contraer menú" aria-label="Contraer menú"><span className="sb-chev">‹</span></button>
<div className="brand brand-logo-only">
<img className="brand-logo" src="assets/branding/mialike.svg" alt="MiaLike" width="276" height="56" />
</div>
<nav>
<div className="nav-item" data-hub="1" onClick={() => callShell('openHub')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); callShell('openHub'); } }} role="button" tabIndex={0} title="Volver al hub" aria-label="Hub"><img className="nav-icon" src="assets/icons/line/hub.svg" alt="" width="20" height="20" loading="lazy" /><span className="nav-text">Hub</span></div>
{SECTIONS.map((sec) => {
          const vis = sec.items.map((it) => navShow(it.v));
          const anyVis = vis.some(Boolean);
          return (
            <Fragment key={sec.label}>
<div className={'nav-label' + (anyVis ? '' : ' nav-hub-hide')} hidden={anyVis ? undefined : true}>{sec.label}</div>
{sec.items.map((it, i) => (
                <div key={it.v} className={'nav-item' + (view === it.v ? ' active' : '') + (vis[i] ? '' : ' nav-hub-hide')} data-view={it.v} data-act="showView" data-arg={it.v} role="button" tabIndex={0} aria-label={it.t} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (e.currentTarget as HTMLElement).click(); } }} hidden={vis[i] ? undefined : true}><img className="nav-icon" src={it.icon} alt="" width="20" height="20" loading="lazy" /><span className="nav-text">{it.t}</span>{navBadges[it.v] ?? it.badge}</div>
              ))}
</Fragment>
          );
        })}
</nav>
<div className="side-foot">
<div id="navUserChip">{navUser ? <UserChip u={navUser} /> : null}</div>
<div className="side-foot-backup">
<button type="button" className="btn btn-mini" onClick={() => void exportFullState()} title="Backup completo (incluye API keys)">Backup</button>
<button type="button" className="btn btn-mini" onClick={() => exportStateNoSecrets()} title="Backup sin API keys ni secretos">Safe</button>
<button type="button" className="btn btn-mini" onClick={() => importFullState()} title="Restore from JSON">Restore</button>
</div>
<div className="side-foot-meta"><VersionFoot /></div>
</div>

</>
  );
}

import { toggleFeatureData } from './admin-run';
import { featureOn } from './auth-run';

import { renderAdmin } from './adminview';

export function toggleFeature(key: string, on: boolean) {
    const r = toggleFeatureData(key, on);
    if (!r.ok)
        return;
renderAdmin();
$$('.nav-item').forEach((n: Element) => {
        const el = n as HTMLElement;
        const k = el.dataset.view;
        const show = featureOn(k) || k === 'guia' || k === 'connect';

n.classList.toggle('nav-hub-hide', !show);
el.hidden = !(show);
    });
}
export function toggleFeatureFromEl(this: unknown) {
    const el = this as Element;
toggleFeature(el.getAttribute('data-arg') as string, !!(el as HTMLInputElement).checked);
}

export function initDockDrag() {
    try {
        const nav = document.querySelector('.sidebar > nav, #appSidebar > nav') as (HTMLElement & { _dockDragBound?: boolean; _dockDragging?: boolean }) | null;
        if (!nav || nav._dockDragBound)
            return;
nav._dockDragBound = true;
        let isDown = false, startX = 0, scrollLeft = 0, moved = 0;
nav.addEventListener('pointerdown', function (e: PointerEvent) {
            if (e.button !== 0)
                return;
            try {
                if (window.innerWidth > 860)
                    return;
                if (!window.matchMedia('(max-width:860px)').matches)
                    return;
                if (nav.scrollWidth <= nav.clientWidth + 2)
                    return;
            }
            catch (e) {
                if (typeof safeCatch === 'function')
safeCatch(e, 'hub:dock-measure', { forceLog: false });
            }
isDown = true;
moved = 0;
startX = e.clientX;
scrollLeft = nav.scrollLeft;
nav.style.cursor = 'grab';
        });
nav.addEventListener('pointermove', function (e: PointerEvent) {
            if (!isDown)
                return;
            try {
                if (window.innerWidth > 860) {
isDown = false;
                    return;
                }
            }
            catch (e) {
                if (typeof safeCatch === 'function')
safeCatch(e, 'hub:dock-move', { forceLog: false });
            }
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 2)
moved = Math.abs(dx);
            if (Math.abs(dx) < 3)
                return;

            if (!nav._dockDragging) {
nav._dockDragging = true;
nav.style.scrollSnapType = 'none';
nav.style.cursor = 'grabbing';
                try {
                    if (e.pointerType === 'mouse')
nav.setPointerCapture(e.pointerId);
                }
                catch (e) {
                    if (typeof safeCatch === 'function')
safeCatch(e, 'hub:dock-capture', { forceLog: false });
                }
            }
nav.scrollLeft = scrollLeft - dx;
            if (moved > 5)
e.preventDefault();
        });
        const endDrag = function (e: PointerEvent) {
            if (!isDown)
                return;
isDown = false;
            try {
nav.releasePointerCapture(e.pointerId);
            }
            catch (e) {
                if (typeof safeCatch === 'function')
safeCatch(e, 'hub:dock-release', { forceLog: false });
            }
nav._dockDragging = false;
nav.style.scrollSnapType = 'x mandatory';
nav.style.cursor = 'grab';
            if (moved > 5) {
                const t = e.target as Element | null;
                if (t && t.closest) {
                    const a = t.closest('a, button, [data-view], [data-act]');
                    if (a) {
                        const block = function (ev: Event) { ev.stopPropagation(); ev.preventDefault(); a.removeEventListener('click', block, true); };
a.addEventListener('click', block, true);
setTimeout(function () { a.removeEventListener('click', block, true); }, 80);
                    }
                }
            }
moved = 0;
        };
nav.addEventListener('pointerup', endDrag);
nav.addEventListener('pointercancel', function () { isDown = false; nav.style.scrollSnapType = 'x mandatory'; nav.style.cursor = 'grab'; moved = 0; });
    }
    catch (eD) {
        if (typeof safeCatch === 'function')
safeCatch(eD, 'hub:dock-drag');
    }
}

import { onPostMount } from '../../core/viewmount';
onPostMount(initDockDrag);

import { registerAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { $$ } from '../../lib/dom';

registerAct('toggleFeature', (a, b) => toggleFeature(a as string, b as boolean));
registerAct('toggleFeatureFromEl', toggleFeatureFromEl);
