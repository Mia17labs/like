import './core/state';

import { recalc } from './domains/intel/domain';

import './domains/sistema/toolsmeta';
import { loadCities } from './core/cities';
import './lib/jobs';

import { resolveAct } from './lib/events';

import { publishHarness } from './core/harness';

import { showView } from './domains/sistema/hub-run';

import { ensureUserWorkModes, effectiveWorkMode } from './domains/sistema/auth-run';

import './domains/sistema/ops';
import './domains/genera/chatengine';

import { bindModelPickersOnce } from './domains/genera/mpick-bind';
import { syncPuterModels, syncOpenRouterModels } from './domains/genera/mpick-models';

import { weekEnsure } from './domains/sistema/agenda';

import { showHubGate } from './domains/sistema/hubgateview';

import { showLoginGate, doLogin, enterAfterLogin } from './domains/sistema/logingateview';

import { applyAutoInterval, applyTopbarCompact, applyWorkModeNav, updateWorkModeBtn } from './domains/sistema/topbarview';

import { closeZoneDd } from './domains/captura/zonefan';

import { cityCloseCasc } from './domains/captura/city-parts';

import { initMap, getMapObj } from './domains/captura/mapviews';

import { wonClients as _wonClients } from './domains/sistema/misc';

import { bindEvents, fillWaBizFormBoot } from './boot-events';

import { buildStaticSelectors } from './domains/sistema/team';

import { syncUiFromS } from './store/slices/ui';

import { syncCustomCitiesFromS } from './store/slices/commerce';

import { setWorkModeSlice } from './store/slices/workMode';

import { getAuth, setAuthSlice, syncAuthFromS } from './store/slices/auth';

import { getGateUi, setGateUiSlice } from './store/slices/gateUi';

import { lastEmail, restoreSupabaseSession, watchSupabaseSession } from './domains/sistema/auth-sb';

import { syncRadarFromS } from './store/slices/radar';

import { syncAppsFromS } from './store/slices/appstate';

import { getAuto, setAutoSlice, syncAutoFromS } from './store/slices/auto';

import { syncAllSlicesFromS } from './store/slices/index';

import { getAiKeys, syncAiKeysFromS } from './store/slices/aiKeys';
import { getConn, syncConnFromS } from './store/slices/conn';

import { safeCatch } from './lib/utils';

import { toast, $ } from './lib/dom';

import { load, persist } from './lib/persist';

import { supabaseReady } from './lib/supabase';

import { ensureLocalAdmin } from './lib/local-seed';

import { getUsers, setUsersSlice, syncUsersFromS } from './store/slices/users';

import { fixA11yFormLabels } from './boot-a11y';

interface BootBoundEl extends HTMLElement { _bound?: number; _boundEnter?: number }

import { S as state, snapState, patchState, AppState } from './core/state';

AppState.init(state);

publishHarness({ snapState, patchState });

try {
syncAllSlicesFromS();
}
catch (e) {
    if (typeof safeCatch === 'function')
safeCatch(e, 'boot:sync-seed');
}

try {
  if (!getGateUi().user || !getGateUi().pass) {
    const patch: { user?: string; pass?: string } = {};
    if (!getGateUi().user) {
      const last = lastEmail();
      if (last) patch.user = last;
    }
    
    if (patch.user !== undefined) setGateUiSlice(patch);
  }
} catch (e) {
  if (typeof safeCatch === 'function')
safeCatch(e, 'boot:lastemail');
}
try {
  
  void restoreSupabaseSession().then(
    (restored) => {
      try {
        setGateUiSlice({ restoring: false, phase: 'idle' });
      } catch { /* noop */ }
      if (!restored) return;
      try {
        enterAfterLogin();
      } catch { /* noop */ }
    },
    () => {
      try {
        setGateUiSlice({ restoring: false, phase: 'idle' });
      } catch { /* noop */ }
    },
  );
} catch (e) {
  if (typeof safeCatch === 'function')
safeCatch(e, 'boot:restore');
}
try {
  watchSupabaseSession(() => {
    try {
      const f = resolveAct('doLogout');
      if (typeof f === 'function') (f as () => void)();
    } catch { /* noop */ }
  });
} catch (e) {
  if (typeof safeCatch === 'function')
safeCatch(e, 'boot:watch');
}

;

;

document.addEventListener('click', function (e: Event) {
    try {

        const t = e.target && (e.target as Element).closest ? (e.target as Element) : null;

        if (!t || !t.isConnected)
            return;
        if (t && (t.closest('.lang-dd') || t.closest('.zone-dd') || t.closest('.zone-fan') || t.closest('#loginGate')))
            return;

        try {
            if (typeof closeZoneDd === 'function')
closeZoneDd();
        }
        catch (eC) {
safeCatch(eC, "main");
        }
    }
    catch (err) {
safeCatch(err, "main");
    }
});

document.addEventListener('click', function (e: Event) {

    const t2 = e && e.target && typeof (e.target as Element).closest === 'function' ? (e.target as Element) : null;
    if (!t2) return;
    if (!t2.closest('.city-pick') && !t2.closest('.city-casc') && !t2.closest('.city-act')) {

        try {
cityCloseCasc();
        }
        catch (err) {
            if (typeof safeCatch === 'function')
safeCatch(err, 'boot');
        }
    }
    if (!t2.closest('.zone-dd') && !t2.closest('.zone-fan')) {
        try {
closeZoneDd();
        }
        catch (err) {
safeCatch(err, "main");
        }
    }
});

document.addEventListener('wheel', function (e: WheelEvent) {
    const raw = e.target as Element | null;
    const t = raw && raw.closest ? raw.closest('#appSidebar nav,.seg.panel-seg') : null;
    if (!t)
        return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX))
        return;
    const max = t.scrollWidth - t.clientWidth;
    const can = (e.deltaY > 0 && t.scrollLeft < max - 1) || (e.deltaY < 0 && t.scrollLeft > 1);
    if (!can)
        return;
e.preventDefault();
t.scrollLeft += e.deltaY;
}, { passive: false });

import { renderAll } from './boot-init';

let __appInited = false;
function init() {
    if (__appInited)
        return;
__appInited = true;
load();
    try {
        /* Modo local (sin .env): sembrar admin/admin si no hay ningún usuario con
         * contraseña, y persistir con secretos SOLO en local para que sobreviva al
         * reload. Con Supabase (producción) esto no se ejecuta nunca. */
        if (!supabaseReady()) {
            const r = ensureLocalAdmin(getUsers());
            if (r.changed) {
                setUsersSlice(r.users);
                try { syncUsersFromS(); } catch { /* noop */ }
                try { persist(true); } catch { /* noop */ }
            }
        }
    }
    catch (e) {
safeCatch(e, "boot:local-seed");
}
    try {

        void loadCities(syncCustomCitiesFromS());
    }
    catch (_e) {
safeCatch(_e, "main");
    }

syncUiFromS();
    try {
applyTopbarCompact();
    }
    catch (e) {
safeCatch(e, "main");
    }
ensureUserWorkModes();
setWorkModeSlice(effectiveWorkMode());
weekEnsure();
    try {
applyWorkModeNav();
updateWorkModeBtn();
    }
    catch (e) {
safeCatch(e, "main");
    }

    try {
fillWaBizFormBoot();
    }
    catch (e) {
safeCatch(e, "main");
    }
syncAppsFromS();

syncAuthFromS();
recalc();
buildStaticSelectors();
bindEvents();

bindModelPickersOnce();
    try {
setTimeout(function () {
            try {

                if (!getMapObj() && typeof initMap === 'function')
initMap();
            }
            catch (eM) {
safeCatch(eM, 'main');
            }
        }, 800);
    }
    catch (e) {
safeCatch(e, "main");
    }
    try {

syncRadarFromS();
    }
    catch (e) {
safeCatch(e, 'main');
    }

    try {
renderAll();
    }
    catch (eRA) {
safeCatch(eRA, 'main');
    }

    try {
showView('connect');
    }
    catch (eSV) {
safeCatch(eSV, 'main');
    }

    if (state.auto?.on)
applyAutoInterval();
document.addEventListener('visibilitychange', function () {
        try {
            if (document.visibilityState === 'hidden') {

syncAutoFromS();
                const at0 = getAuto();
                if (at0 && at0.timer) {
clearInterval(at0.timer);
setAutoSlice({ timer: null });
                }

            }
            else {

syncAutoFromS();
                const at1 = getAuto();
                if (at1 && at1.on && !at1.timer)
                    try {
applyAutoInterval();
                    }
                    catch (eV) {
safeCatch(eV, 'main');
                    }
            }
        }
        catch (eV2) {
safeCatch(eV2, 'main');
        }
    });
    try {
fixA11yFormLabels();
    }
    catch (e) {
safeCatch(e, "main");
    }

setTimeout(function () {
        try {
fixA11yFormLabels();
        }
        catch (e) {
safeCatch(e, "main");
        }
    }, 800);

    (function () {
        let tries = 0;
        function trySyncModels() {
tries++;
            let ready = false;
            try {

                const f = resolveAct('puterReady');
ready = typeof f === 'function' ? !!f() : false;
            }
            catch (e) {
safeCatch(e, 'main');
            }
            if (ready) {
                try {
                    void syncPuterModels(true);
                }
                catch (e) {
safeCatch(e, "main");
                }
                try {

syncAiKeysFromS();
syncConnFromS();
                    const ak = getAiKeys() || {};
                    const cn = getConn() || {};
                    if ((ak.openrouter) || (cn.openrouter)) {

                        void syncOpenRouterModels(true);
                    }
                }
                catch (e) {
safeCatch(e, "main");
                }
                return;
            }
            if (tries < 8)
setTimeout(trySyncModels, 300);
        }
setTimeout(trySyncModels, 250);
    })();
    try {

        if (state.auth)
setAuthSlice({ ...getAuth(), loggedIn: false });
showLoginGate(true);
showHubGate(false);
        const lp: BootBoundEl | null = $('#loginPass') as BootBoundEl | null;
        if (lp && !lp._boundEnter) {
lp._boundEnter = 1;
lp.addEventListener('keydown', function (e: KeyboardEvent) {
                if (e.key === 'Enter')
                    void doLogin();
            });
        }
        const lu: BootBoundEl | null = $('#loginUser') as BootBoundEl | null;
        if (lu && !lu._boundEnter) {
lu._boundEnter = 1;
lu.addEventListener('keydown', function (e: KeyboardEvent) {
                if (e.key === 'Enter')
                    void doLogin();
            });
        }
    }
    catch (e) {
safeCatch(e, "main");
    }
    if (location.protocol === 'file:') {
setTimeout(function () { toast('Abres la app como file://. Google Places, IA y EmailJS funcionan mejor sirviendo por http://localhost (p. ej. npx serve).', 'warn'); }, 800);
    }
}

if (document.readyState === 'loading')
document.addEventListener('DOMContentLoaded', init);
else

setTimeout(init, 0);

(function bindLoginUI() {
    function ready(fn: () => void) {
        if (document.readyState !== 'loading')
fn();
        else
document.addEventListener('DOMContentLoaded', fn);
    }
ready(function () {

        const btn: BootBoundEl | null = document.getElementById('loginBtn');
        if (btn && !btn._bound) {
btn._bound = 1;
btn.addEventListener('click', function (e: Event) { e.preventDefault(); void doLogin(); });
        }
        const lp: BootBoundEl | null = document.getElementById('loginPass');
        if (lp && !lp._boundEnter) {
lp._boundEnter = 1;
lp.addEventListener('keydown', function (e: KeyboardEvent) {
                if (e.key === 'Enter') {
e.preventDefault();
                    void doLogin();
                }
            });
        }
        const lu: BootBoundEl | null = document.getElementById('loginUser');
        if (lu && !lu._boundEnter) {
lu._boundEnter = 1;
lu.addEventListener('keydown', function (e: KeyboardEvent) {
                if (e.key === 'Enter') {
e.preventDefault();
                    void doLogin();
                }
            });
        }
    });
})();

export {};
