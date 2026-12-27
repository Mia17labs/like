import { renderNavUser as renderNavUserDue } from './misc';
import { useEffect, useRef } from 'react';
import { getGateUi, setGateUiSlice, useGateUi, type GatePhase } from '../../store/slices/gateUi';

const PHASE_TEXT: Record<GatePhase, string> = {
  idle: '',
  session: 'Restaurando tu sesión…',
  data: 'Descargando tus datos del servidor…',
  ready: 'Todo listo',
};
export function LoginGateView(): React.JSX.Element {

  const loginErr = useLoginErr();

  const gate = useGateUi();
  const phase = gate.phase;
  const localMode = !supabaseReady() && !!(import.meta.env.VITE_E2E_LOCAL || import.meta.env.DEV);
  const userRef = useRef<HTMLInputElement>(null);
useEffect(() => {
    try {
      const n = document.getElementById('loginGate');
      if (n) n.classList.toggle('hidden', gate.loginHidden);

      if (n && !gate.loginHidden && !n.contains(document.activeElement)) userRef.current?.focus();
    } catch {
      /* noop */
    }
  }, [gate.loginHidden]);
  return (
    <>

{}
<main className="login-card">
<div className="login-brand login-brand-solo">
<div className="login-logo"><img src="assets/branding/favicon.png?v=7" alt="MiaLike" width="64" height="64" /></div>
</div>
<h1 className="login-welcome">Bienvenido a MiaLike</h1>
<p className="login-sub">Conecta tu cuenta para empezar a usar MiaLike</p>
<div className="prop-field">
<label id="loginUserLabel" htmlFor="loginUser">Usuario</label>
<input ref={userRef} type="text" id="loginUser" className="input" placeholder="tu@email.com" autoComplete="username" value={gate.user} onChange={(e) => setGateUiSlice({ user: e.currentTarget.value })} />
</div>
<div className="prop-field">
<label id="loginPassLabel" htmlFor="loginPass">Contraseña</label>
<input type="password" id="loginPass" className="input" placeholder="••••••••" autoComplete="current-password" value={gate.pass} onChange={(e) => setGateUiSlice({ pass: e.currentTarget.value })} />
</div>
<div id="loginErr" className={'login-err' + (loginErr ? ' show' : '')} hidden={!loginErr}>{loginErr}</div>
<div id="loginProgress" className={'login-progress lp-' + phase} hidden={phase === 'idle'}>
<div className="login-progress-bar"><i></i></div>
<div className="dim small" id="loginProgressText">{PHASE_TEXT[phase]}</div>
</div>
<div id="loginRestoring" className="dim small" hidden={!gate.restoring}>Restaurando sesión… puedes escribir igualmente.</div>
<button type="button" className="btn btn-primary login-btn" id="loginBtn" data-act="doLogin">Iniciar sesión</button>
{localMode ? <div className="dim small" id="loginLocalHint">Modo local (sin servidor): entra con <b>admin</b> / <b>admin</b></div> : null}
</main>
<div className="login-rights" role="contentinfo">© 2026 MiaLike Agency · Todos los derechos reservados</div>

</>
  );
}

import { loginCore, logoutCore } from './auth-run';
import { loginSupabase, logoutSupabase, type SbLoginResult } from './auth-sb';
import { refreshSelfRoleData } from '../../lib/ai-team';
import { clearSesCaducada } from '../../lib/ai-edge';
import { toast as toastDirect } from '../../lib/dom';
import { wipeSupabaseLocal } from '../../lib/supabase-sync';
import { stopAllFeeds } from '../../lib/feed-registry';
import { supabaseReady } from '../../lib/supabase';

import { applyWorkModeNav, updateWorkModeBtn } from './topbarview';

import { showHubGate, syncHubMeta } from './hubgateview';
import { setBodyFlag } from '../../store/slices/bodyFlags';
import { setAppInert } from '../../lib/app-inert';

import { setLoginErrSlice, useLoginErr } from '../../store/slices/loginUi';
export function showLoginGate(show: boolean) {

setGateUiSlice({ loginHidden: !show });
setBodyFlag('locked', !!show);
setAppInert('login', !!show);
}

export function enterAfterLogin(): void {

setBodyFlag('locked', false);
  
  try { clearSesCaducada(); } catch { /* noop */ }
  
  try {
    void refreshSelfRoleData().then((r) => {
      if (r && r.ok && r.changed) {
        try {
          toastDirect('Tu rol cambió a ' + String(r.role || ''), 'ok');
        } catch { /* noop */ }
      }
    });
  } catch { /* noop */ }
    try {
showLoginGate(false);
    }
    catch (e) {
safeCatch(e, "auth");
    }
    try {
        if (typeof showHubGate === 'function')
showHubGate(true);
    }
    catch (e) {
safeCatch(e, "auth");
    }
    try {
        try {
            if (typeof syncHubMeta === 'function')
syncHubMeta();
        }
        catch (eHM) {
safeCatch(eHM, "auth");
        }
    }
    catch (e) {
safeCatch(e, "auth");
    }
    try {
        if (typeof applyWorkModeNav === 'function')
applyWorkModeNav();
        if (typeof updateWorkModeBtn === 'function')
updateWorkModeBtn();
    }
    catch (e) {
safeCatch(e, "auth");
    }
    try {

        { renderNavUserDue(); }
    }
    catch (e) {
safeCatch(e, "auth");
    }
}
export async function doLogin() {
    try {

        const u = (getGateUi().user || '').trim();
        const p = getGateUi().pass || '';
        const showErr = function (msg: string) {

setLoginErrSlice(msg);
        };
        const clearErr = function () {
setLoginErrSlice('');
        };
        if (!u || !p) {
showErr('Introduce usuario y contraseña.');
            return;
        }

        if (supabaseReady()) {
            
            const btn = (() => {
              try {
                return document.getElementById('loginBtn') as HTMLButtonElement | null;
              } catch {
                return null;
              }
            })();
            const btnLabel = btn ? btn.textContent : '';
            try {
              if (btn) {
                btn.disabled = true;
                btn.textContent = 'Conectando…';
              }
            } catch { /* noop */ }
            let sr: SbLoginResult;
            try {
              sr = await loginSupabase(u, p, (s) => {
                try {
                  if (btn) btn.textContent = s;
                } catch { /* noop */ }
              });
            } finally {
              try {
                if (btn) {
                  btn.disabled = false;
                  btn.textContent = btnLabel;
                }
              } catch { /* noop */ }
            }
            if (!sr.ok) {
                if (sr.error === 'empty')
showErr('Introduce usuario y contraseña.');
                else if (sr.error === 'noready')
showErr('Perfil no accesible (RLS/tabla). Revisa SQL profiles y reintenta.');
                else if (sr.error === 'unconfirmed')
showErr('Cuenta sin confirmar: revisa tu email o confírmala en Supabase → Authentication → Users.');
                else if (sr.error === 'timeout')
showErr('El servidor no responde (timeout). Revisa tu conexión y reintenta.');
                else if (sr.error === 'rate')
showErr('Demasiados intentos: el servidor pide esperar unos minutos. Reintenta en un rato.');
                else if (sr.error === 'closed')
showErr('Registro cerrado: solo el administrador crea cuentas. Pide una invitación al admin.');
                else
showErr('Usuario o contraseña incorrectos.');
                return;
            }
            
clearErr();
enterAfterLogin();
            return;
        }

        if (!supabaseReady() && !(import.meta.env.VITE_E2E_LOCAL || import.meta.env.DEV)) {
            showErr('Servidor no configurado en este build (falta el env del despliegue). Recarga; si sigue, avisa al admin.');
            return;
        }
        const r = loginCore(u, p);
        if (!r.ok) {
            if (r.error === 'empty')
showErr('Introduce usuario y contraseña.');
            else if (r.error === 'noready')
showErr('Estado no listo. Recarga.');
            else
showErr('Usuario o contraseña incorrectos.');
            return;
        }
clearErr();
enterAfterLogin();

    }
    catch (err: unknown) {

        if (typeof safeCatch === 'function')
safeCatch(err, 'auth');
alert('Login error: ' + String(((err as { message?: unknown } | null | undefined)?.message) || err));
    }
}

let _loggingOut = false;

export async function doLogout(): Promise<void> {
  
  if (_loggingOut) return;
  _loggingOut = true;
  try { clearSesCaducada(); } catch { /* noop */ }
  try {
logoutCore();
  } catch (e) {
safeCatch(e, "auth");
  }
  try {
stopAllFeeds();
  } catch { /* noop */ }
  let signedOut = false;
  try {
    signedOut = await logoutSupabase();
  } catch { signedOut = false; }
  try {
wipeSupabaseLocal();
  } catch { /* noop */ }
  if (!signedOut) {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (/^sb-.*-auth-token(-code-verifier)?$/.test(k)) keys.push(k);
      }
      for (const k of keys) localStorage.removeItem(k);
    } catch { /* noop */ }
  }
  try {
showLoginGate(true);
  } catch (e) {
safeCatch(e, "auth");
  }
  try {
    if (typeof showHubGate === 'function')
showHubGate(false);
  } catch (e) {
safeCatch(e, "auth");
  }
  try {
setGateUiSlice({ pass: '' });
  } catch (e) {
safeCatch(e, "auth");
  }
  _loggingOut = false;
}

import { registerAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';
registerAct('showLoginGate', (...a: unknown[]) => { showLoginGate(typeof a[0] === 'boolean' ? a[0] : false); });
registerAct('doLogin', () => { void doLogin(); });
registerAct('doLogout', () => { void doLogout(); });
