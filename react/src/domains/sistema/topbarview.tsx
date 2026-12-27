import { toggleBgJobsPanel, bindJobsOutsideOnce } from '../../lib/jobs';
import { ClockDigits, DateChips } from './clock';
import { navViewBack, navViewFwd, showView, applyHubNav } from './hub-run';

import { isAdmin, effectiveWorkMode, currentUser } from './auth-run';

import { useJobsView } from '../../store/slices/misc';
import { useWorkMode } from '../../store/slices/workMode';
import { useUsers as useUsersLive } from '../../store/slices/users';
import { useAuth as useAuthLive } from '../../store/slices/auth';
import { useUi as useUiLive } from '../../store/slices/ui';

import { useJobsUi } from '../../store/slices/jobsUi';
import { useEffect } from 'react';
import { useBodyFlag } from '../../store/slices/bodyFlags';
import { SES_CADUCADA_FLAG } from '../../lib/ai-edge';

import { useViewHist, useViewHistIdx } from '../../store/slices/misc';
import { JobsPanel, type JobRow, renderUsers } from './misc';
function jobsState(v: unknown): JobRow[] | null {
  if (!v || typeof v !== 'object') return null;
  const rows = (v as { rows?: unknown }).rows;
  if (!Array.isArray(rows)) return null;
  return rows.filter((r): r is JobRow => !!r && typeof r === 'object');
}
export function TopbarView(): React.JSX.Element {

  const uiLive = useUiLive();
useWorkMode();
useUsersLive();
useAuthLive();
  const adminLive = isAdmin();
  const sellLive = effectiveWorkMode() === 'sell';

  const jobs = jobsState(useJobsView());

  
  const sesCaducada = useBodyFlag(SES_CADUCADA_FLAG);

  const hist = useViewHist() || [];
  const idx = useViewHistIdx() || 0;
  const backOff = idx <= 0;
  const fwdOff = idx >= hist.length - 1 || hist.length === 0;

  const jobsUi = useJobsUi();

useEffect(() => {
    try {
bindJobsOutsideOnce();
    } catch {
      /* noop */
    }
  }, []);
useEffect(() => {
    try {
      const panel = document.getElementById('bgJobsPanel') as HTMLElement | null;
      const root = document.getElementById('bgJobsRoot') as HTMLElement | null;
      const chip = document.getElementById('bgJobsChip') as HTMLElement | null;
      if (!panel) return;
      if (jobsUi.open) {
        if (panel.parentNode !== document.body) document.body.appendChild(panel);
panel.hidden = false;
panel.removeAttribute('hidden');
        if (root) root.classList.add('is-open');
        if (chip) chip.setAttribute('aria-expanded', 'true');
        try {
          const anchor = chip || root;
          if (anchor) {
            const r = anchor.getBoundingClientRect();
panel.style.position = 'fixed';
panel.style.zIndex = '200000';
panel.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 340)) + 'px';
panel.style.top = (r.bottom + 8) + 'px';
panel.style.right = 'auto';
panel.style.width = 'min(340px, 92vw)';
panel.style.maxHeight = 'min(360px, 55vh)';
panel.style.overflow = 'auto';
          }
        } catch {
          /* noop */
        }
      } else {
panel.hidden = true;
panel.setAttribute('hidden', '');
        if (root) root.classList.remove('is-open');
        if (chip) chip.setAttribute('aria-expanded', 'false');
      }
    } catch {
      /* noop */
    }
  }, [jobsUi.open]);
  return (
    <>

<div className="ses-banner" hidden={!sesCaducada} role="status">
<span>Sesión caducada: vuelve a entrar con tu cuenta.</span>
<button type="button" className="btn btn-mini btn-primary" data-act="doLogout">Volver a entrar</button>
</div>
<div className="topbar-left">
<div className="topbar-clock fx-clock" id="fxClock" aria-live="polite">
<div className="fx-clock-core">
<div className="fx-clock-date">
<span className="fx-clock-live"><i></i>LIVE</span>
<DateChips />
</div>
<div className="fx-clock-digits" id="topTimeChip" aria-label="Hora">
<ClockDigits />
</div>
<div className="fx-clock-meta">
<div id="bgJobsRoot" className="bg-jobs-root bg-jobs-topbar bg-jobs-in-clock mia-jobs">
<button type="button" id="bgJobsChip" className="mia-jobs-chip" onClick={() => toggleBgJobsPanel()} title="Tareas en curso" aria-haspopup="true" aria-expanded={jobsUi.open ? 'true' : 'false'}>
<span className="mia-jobs-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 6h16M4 12h10M4 18h14"/></svg></span>
<span className="bg-jobs-label mia-jobs-label">{jobsUi.label}</span>
</button>
<div id="bgJobsPanel" className="mia-jobs-panel bg-jobs-panel" hidden role="dialog" aria-label="Tareas en curso">{jobs ? <JobsPanel rows={jobs} /> : null}</div>
</div>
</div>
</div>
</div>
<div className="nav-hist" title="Historial de vistas">
<button type="button" className="btn btn-mini" id="btnNavBack" onClick={() => navViewBack()} disabled={backOff} title="Atrás" aria-label="Vista anterior">←</button>
<button type="button" className="btn btn-mini" id="btnNavFwd" onClick={() => navViewFwd()} disabled={fwdOff} title="Adelante" aria-label="Vista siguiente">→</button>
</div>
<button type="button" className="btn btn-mini topbar-toggle" id="btnTopbarToggle" onClick={() => toggleTopbarCompact()} title={uiLive.topbarCompact ? 'Expandir barra' : 'Compactar barra'} aria-label="Compactar o expandir barra">{uiLive.topbarCompact ? '▸' : '▾'}</button>
</div>

<div className="topbar-center" aria-hidden="true"><img src="assets/branding/mialike.svg" alt="MiaLike" width="100" height="20" loading="eager" decoding="async" /></div>
<div className="topbar-right">
<div className="topbar-actions">
<button type="button" className="btn btn-mini" id="btnWorkMode" onClick={() => toggleWorkMode()} hidden={!adminLive} title={adminLive ? 'Solo el admin puede cambiar el modo de la sesión o asignarlo en Usuarios' : 'Reservado al administrador'}>{sellLive ? 'Modo completo' : 'Solo vender'}</button>
<button type="button" className="btn btn-mini" id="btnBugReport" aria-label="Reportar un bug" data-act="openBugReport" title="Reportar un bug: se guarda en el buzón de bugs (Admin)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x="6" y="7" width="12" height="14" rx="6"/><path d="M9 7 7 3m8 4 2-4M6 11 3 8m15 3 3-3M6 14H2m16 0h4M6 17l-3 3m15-3 3 3m-9-6v6"/></svg><span>Reportar bug</span></button>
<button type="button" className="btn btn-mini topbar-refresh" id="btnRefresh" title="Actualizar vista" aria-label="Actualizar vista">⟳</button>
<button type="button" className="btn btn-mini btn-primary" id="btnTopConnect" data-act="showView" data-arg="connect" title="Conexiones: API keys y servicios"><svg className="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg> <span>Conectar</span></button>
</div>
</div>

</>
  );
}

import { getUi, setUiSlice } from '../../store/slices/ui';
import type { UiState } from '../../store/slices/ui';
import { setBodyFlag } from '../../store/slices/bodyFlags';
import { setWorkModeSlice } from '../../store/slices/workMode';
import { getUsers, patchUserSlice, syncUsersFromS } from '../../store/slices/users';
import type { UserItem } from '../../store/slices/users';
import { getView } from '../../store/slices/view';

function topSnap(): { vw: string; us: UserItem[]; au: AutoState; ui: UiState } {
    let vw = '', us: UserItem[] = [], au: AutoState = {}, ui: UiState = { topbarCompact: true, lang: 'es' };
    try { vw = getView(); } catch { /* noop */ }
    try { syncUsersFromS(); us = getUsers() || []; } catch { /* noop */ }
    try { syncAutoFromS(); au = getAuto() || {}; } catch { /* noop */ }
    try { ui = getUi() || {}; } catch { /* noop */ }
    return { vw, us, au, ui };
}

import { getAuto, setAutoSlice, syncAutoFromS } from '../../store/slices/auto';
import type { AutoState } from '../../store/slices/auto';

import { SELL_NAV } from './nav';

import { registerAct, resolveAct } from '../../lib/events';

import { toast } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('applyWorkModeNav', () => { applyWorkModeNav(); });
registerAct('updateWorkModeBtn', () => { updateWorkModeBtn(); });

registerAct('toggleWorkMode', () => { toggleWorkMode(); });

registerAct('setAllComercialesSell', (on?: unknown) => { setAllComercialesSell(typeof on === 'boolean' ? on : undefined); });

function runAutoCycle(manual: boolean): { ok: boolean } {
  try {

    const f = resolveAct('runAutoCycleData');
    if (f) return f(manual) as { ok: boolean };
  } catch { /* sin auto-run: noop */ }
  return { ok: false };
}
export function updateWorkModeBtn() {

setBodyFlag('sell-mode', effectiveWorkMode() === 'sell');
}
export function toggleWorkMode() {
    if (!isAdmin()) {
toast('Solo el administrador puede cambiar el modo. Tu modo lo asigna el admin en Usuarios.', 'warn');
updateWorkModeBtn();
        return;
    }
    const u = currentUser();
    const next = (effectiveWorkMode() === 'sell') ? 'full' : 'sell';

    if (u && u.id)
patchUserSlice(u.id, { workMode: next });
setWorkModeSlice(next);
persistDebounced();
applyWorkModeNav();
updateWorkModeBtn();
toast(next === 'sell' ? 'Tu sesión: Solo vender' : 'Tu sesión: modo completo');
    if (next === 'sell' && SELL_NAV.indexOf(topSnap().vw) < 0)
showView('agenda');
}
export function setAllComercialesSell(on?: boolean) {
    if (!isAdmin())
        return;
    (topSnap().us || []).forEach(function (u) {
        if (u.role === 'comercial' || u.role === 'agent')
patchUserSlice(u.id as string, { workMode: on ? 'sell' : 'full' });
    });
persistDebounced();
renderUsers();
toast(on ? 'Comerciales en Solo vender' : 'Comerciales en modo completo');
}
export function applyWorkModeNav() {
    const sell = effectiveWorkMode() === 'sell';
setWorkModeSlice(sell ? 'sell' : 'full');
setBodyFlag('sell-mode', sell);
applyHubNav();

}
export function applyAutoInterval() {
    const at = topSnap().au;
    if (at.timer)
clearInterval(at.timer);
    let iv = Number(at.interval);
    if (!iv || iv < 10000)
iv = 60000;
    if (iv > 300000)
iv = 300000;
setAutoSlice({ interval: iv, timer: setInterval(() => runAutoCycle(false), iv) });
}
export function toggleTopbarCompact() {
    const cur = getUi();
setUiSlice({ ...cur, topbarCompact: !cur.topbarCompact });
persistDebounced();
applyTopbarCompact();
}
export function applyTopbarCompact() {
    const on = !!topSnap().ui.topbarCompact;
setBodyFlag('topbar-compact', on);

}
