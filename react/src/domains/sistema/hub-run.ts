import { HUB_NAV } from './nav';
import { getHubMode, setHubModeSlice, syncHubModeFromS } from '../../store/slices/hubMode';
import { getView, setViewSlice } from '../../store/slices/view';

import { setCityPickSlice } from '../../store/slices/cityPick';
import {
getViewHist, getViewHistIdx, getViewHistSkip, setViewHistSlice, setViewHistIdxSlice,
setViewHistSkipSlice, syncViewHistFromS, syncViewHistIdxFromS } from '../../store/slices/misc';
import { setBodyFlag, toggleBodyFlag } from '../../store/slices/bodyFlags';
import { setChatReturnSlice } from '../../store/slices/misc';

import { toast as toastDirect, $ } from '../../lib/dom';
import { storeDel, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { featureOn as featureOnDirect, isAdmin as isAdminDirect } from './auth-run';

import { mountView, unmountView } from '../../core/viewmount';



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function hubMode(): string {
  try {
syncHubModeFromS();
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
  return getHubMode() || 'marketing';
}

export function currentHubNavData(): string[] {
  const mode = hubMode();
  const nav: Record<string, string[]> = HUB_NAV;
  return nav[mode] || nav.marketing;
}

export function applyHubNavData(): void {
  const mode = hubMode();
setBodyFlag('hub-mode-' + mode, true);
  ['marketing', 'chat', 'smm', 'blockchain'].forEach((m) => {
    if (m !== mode) setBodyFlag('hub-mode-' + m, false);
  });
}

export function navHistPushData(v?: string): void {
syncViewHistFromS();
  let skip = false;
  try {
skip = !!getViewHistSkip();
  } catch {
skip = false;
  }
  if (skip) {
    try {
setViewHistSkipSlice(false);
    } catch (e) {
safeCatchDirect(e, 'hub');
    }
    return;
  }
  try {
    if (getViewHist()[getViewHistIdx()] === v) return;
    const h = getViewHist().slice(0, getViewHistIdx() + 1);
h.push(v);
    if (h.length > 40) h.shift();
setViewHistSlice(h);
setViewHistIdxSlice(h.length - 1);
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
}

export function navViewBackData(): { moved: boolean; view?: string } {
syncViewHistFromS();
  if (getViewHistIdx() <= 0) return { moved: false };
  try {
setViewHistIdxSlice(getViewHistIdx() - 1);
setViewHistSkipSlice(true);
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
  return { moved: true, view: getViewHist()[getViewHistIdx()] as string | undefined };
}

export function navViewFwdData(): { moved: boolean; view?: string } {
syncViewHistFromS();
  if (getViewHistIdx() >= getViewHist().length - 1) return { moved: false };
  try {
setViewHistIdxSlice(getViewHistIdx() + 1);
setViewHistSkipSlice(true);
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
  return { moved: true, view: getViewHist()[getViewHistIdx()] as string | undefined };
}

export function toggleSidebarData(): boolean {
  return !!toggleBodyFlag('sidebar-collapsed');
}

export function resolveViewTarget(v: string): { view: string; hubMode: string; chatReturn?: string } {
  let view = v;
  const feat = (x: string): boolean => {
    try {
      return !!featureOnDirect(x);
    } catch (e) {
safeCatchDirect(e, 'hub');
      return true;
    }
  };
  if (!view) return { view: '', hubMode: hubMode() };
  if (!feat(view) && view !== 'guia' && view !== 'connect') {
toastDirect('Este módulo está desactivado o requiere rol admin', 'warn');
view = feat('panel') ? 'panel' : 'connect';
  }
  if ((view === 'admin' || view === 'users') && !isAdminDirect()) {
toastDirect('Solo el administrador puede entrar aquí', 'warn');
view = 'panel';
  }
  let mode = hubMode();
  const nav: Record<string, string[]> = HUB_NAV;
  const list = nav[mode] || nav.marketing;
  if (view !== 'guia' && view !== 'connect' && view !== 'term' && list.indexOf(view) < 0) {
    if ((nav.smm || []).indexOf(view) >= 0) mode = 'smm';
    else if ((nav.blockchain || []).indexOf(view) >= 0) mode = 'blockchain';
    else mode = 'marketing';
  }
  let chatReturn: string | undefined;
  try {

    const vw = getView();
    if (view === 'term' && vw && vw !== 'term') chatReturn = vw;
  } catch {
    /* noop */
  }
  return { view, hubMode: mode, chatReturn };
}

export function applyViewState(resolved: { view: string; hubMode: string; chatReturn?: string }): void {
  const cur = hubMode();
  if (resolved.hubMode !== cur) {
    try {
setHubModeSlice(resolved.hubMode);
    } catch (e) {
safeCatchDirect(e, 'hub');
    }
persistNow();
  }
  if (resolved.chatReturn) {
    try {
setChatReturnSlice(resolved.chatReturn);
    } catch (e) {
safeCatchDirect(e, 'hub');
    }
  }
  try {
setViewSlice(resolved.view);
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
  try {
navHistPushData(resolved.view);
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
  try {
setBodyFlag('chat-mode', resolved.view === 'term');
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
applyHubNavData();
  try {
setBodyFlag('view-connect-on', resolved.view === 'connect');
  } catch (e) {
safeCatchDirect(e, 'hub');
  }
}

function renderTopbar(): void {
  try {
    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}

import { resolveAct } from '../../lib/events';
function fillWaBizForm(...a: unknown[]): void {
  try {
    const f = resolveAct('fillWaBizForm');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}

function termBindSideOnce(...a: unknown[]): void {
  try {
    const f = resolveAct('termBindSideOnce');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}
function renderTermSide(...a: unknown[]): void {
  try {
    const f = resolveAct('renderTermSide');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}
import { recalc } from '../intel/domain';
import { initMap, renderMapMarkers, mountMapCityPicker, getMapObj } from '../captura/mapviews';
export function currentHubNav() {
    return currentHubNavData();
}
export function applyHubNav() {
applyHubNavData();
}
export function navHistState() {
syncViewHistFromS();
}
export function navHistPush(v?: string) {
navHistPushData(v);
navHistUpdateBtns();
}
export function navHistUpdateBtns() {
navHistState();

syncViewHistIdxFromS();
}
export function navViewBack() {
    const r = navViewBackData();
    if (!r.moved)
        return;
showView(r.view);
navHistUpdateBtns();
}
export function navViewFwd() {
    const r = navViewFwdData();
    if (!r.moved)
        return;
showView(r.view);
navHistUpdateBtns();
}
export function toggleSidebar() {
toggleSidebarData();

}
export function restoreSidebarPref() {
    try {

storeDel('mialike_sidebar');
setBodyFlag('sidebar-collapsed', false);

    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "hub");
    }
}
export function showView(v?: string) {
    if (!v)
        return;
    const r = resolveViewTarget(v);
    if (!r.view)
        return;
v = r.view;

    let prevView: string | null = null;
    try {
prevView = getView();
    }
    catch {
        /* noop */
    }

    let mountDone: Promise<boolean> | null = null;
    try {
mountDone = mountView(v);
    }
    catch (eM) {
        if (typeof safeCatch === "function")
safeCatch(eM, "hub:mount");
    }
applyViewState(r);
    try {
        if (prevView === 'datos' && v !== 'datos') {
            try {
                const ov = (($('#ovCity') as HTMLInputElement | null)?.value) ?? '';
                const gp = (($('#gpCity') as HTMLInputElement | null)?.value) ?? '';
                if (ov || gp) setCityPickSlice({ ov, gp });
            }
            catch {
                /* noop */
            }
unmountView('datos');
        }
    }
    catch (eU) {
        if (typeof safeCatch === "function")
safeCatch(eU, "hub:unmount");
    }
    const enteringChat = v === 'term';
    try {
navHistUpdateBtns();
    }
    catch (eH) {
        if (typeof safeCatch === "function")
safeCatch(eH, "hub");
    }

    try {
setBodyFlag('view-connect-on', v === 'connect');
    }
    catch (eJump) {
        if (typeof safeCatch === "function")
safeCatch(eJump, "hub");
    }
    const sc = $('#content');
    if (sc)
sc.scrollTop = 0;
    try {
        if (window.scrollTo)
window.scrollTo(0, 0);
        if (document.documentElement)
document.documentElement.scrollTop = 0;
        if (document.body)
document.body.scrollTop = 0;
    }
    catch (eSc) {
        if (typeof safeCatch === "function")
safeCatch(eSc, "hub");
    }
recalc();
renderTopbar();

    { const f = resolveAct('renderNavUser'); if (typeof f === 'function') f(); }

    { const f = resolveAct('renderCurrentView'); if (typeof f === 'function') f(); }
    if (v === 'mapa')
        (function (v0) {
setTimeout(function () {

            if ((getView() || '') !== v0)
                return;

            let triesInit = 0;
            const tryInitMap = function (): void {
                if ((getView() || '') !== v0)
                    return;
                try {
                    if (!getMapObj()) initMap();
                }
                catch (eInit) {
                    if (typeof safeCatch === 'function')
safeCatch(eInit, 'hub:initMap');
                }
                try {
                    if (!getMapObj() && triesInit < 80) {
triesInit++;
setTimeout(tryInitMap, 50);
                    }
                }
                catch (eI2) {
                    if (typeof safeCatch === 'function')
safeCatch(eI2, 'hub:initMap');
                }
            };
tryInitMap();
            function _fixMap() {
                if ((getView() || '') !== v0)
                    return;
                try {
                    const mo = getMapObj();
                    if (mo && mo.invalidateSize) mo.invalidateSize(true);
                }
                catch (eInv) {
                    if (typeof safeCatch === "function")
safeCatch(eInv, "hub");
                }
                try {
renderMapMarkers();
                }
                catch (eRm) {
                    if (typeof safeCatch === 'function')
safeCatch(eRm, 'hub:mapMarkers');
                }
            }
_fixMap();
setTimeout(_fixMap, 120);
setTimeout(_fixMap, 400);
            try {

                let tries = 0;
                const tryMountPicker = function (): void {
                    if ((getView() || '') !== v0)
                        return;
                    try {
                        if (!document.getElementById('mapCityPickerMount') && tries < 80) {
tries++;
setTimeout(tryMountPicker, 50);
                            return;
                        }
mountMapCityPicker();
                    }
                    catch (eM) {
                        if (typeof safeCatch === 'function')
safeCatch(eM, 'hub:picker');
                    }
                };
tryMountPicker();
            }
            catch (e) {
                if (typeof safeCatch === 'function')
safeCatch(e, 'hub');
            }
        }, 60);
        })(v);
    if (v === 'connect') {
        try {
fillWaBizForm();
        }
        catch (e) {
safeCatch(e, "hub");
        }

    }
    if (enteringChat) {
        (function (v0) {
setTimeout(function () {

            if ((getView() || '') !== v0)
                return;
            try {
termBindSideOnce();
renderTermSide();
            }
            catch (e) {
safeCatch(e, "hub");
            }
            const inp = $('#termInput') as HTMLTextAreaElement | null;
            if (inp)
                try {
inp.focus();
                }
            catch (e) {
safeCatch(e, "hub");
            }
        }, 80);
        })(v);
    }
    if (mountDone) {
        void mountDone.then((ok) => {
            try {
                if (ok && (getView() || '') === v)
                    { const f = resolveAct('renderCurrentView'); if (typeof f === 'function') f(); }
            }
            catch (eR) {
                if (typeof safeCatch === "function")
safeCatch(eR, "hub:mount");
            }
        });
    }
}

import { registerAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';
registerAct('toggleSidebar', () => { toggleSidebar(); });
