import { setAppInert } from '../../lib/app-inert';
import { useEffect } from 'react';
import { UiIcon } from './ui-icons';
import { setGateUiSlice, useGateUi } from '../../store/slices/gateUi';

function enterHubMode(mode: string): void {

  try {
enterHub(mode);
  } catch {
    /* noop */
  }
}

function closeHubChat(): void {

  try {
closeHubChatPick();
  } catch {
    /* noop */
  }
}

function callLogout(): void {

  try {
miaHarness()?.doLogout?.();
  } catch {
    /* noop */
  }
}

export function HubGateView(): React.JSX.Element {

  const hm = useHubMeta();

  const hubHidden = useGateUi().hubHidden;
useEffect(() => {
    try {
      const n = document.getElementById('hubGate');
      if (n) n.classList.toggle('hidden', hubHidden);
    } catch {
      /* noop */
    }
  }, [hubHidden]);
  const pickOpen = useBodyFlag('hub-chat-pick-open');
  const avatarSrc = /^(data:image\/|assets\/avatars\/)/i.test(hm.avatar) ? hm.avatar : null;
  return (
    <>

<div className="hub-bg" aria-hidden="true"></div>
<div className="hub-inner">
<header className="hub-header hub-header-solo">
<div className="hub-brand">
<div className="hub-logo"><img src="assets/branding/mialike.svg" alt="MiaLike" width="276" height="56" /></div>
</div>
<div className="hub-meta">
<button type="button" className="hub-profile" id="hubAdminBtn" data-act="changeAdminAvatar" title="Cambiar imagen de perfil" aria-label="Cambiar imagen de perfil" aria-expanded={hm.pickerOpen} aria-controls="avatarPicker">
  {avatarSrc ? <img id="hubAdminImg" src={avatarSrc} alt="" width="26" height="26" /> : <UiIcon name="user" size={19} />}
</button>
<div className="avatar-picker" id="avatarPicker" hidden={!hm.pickerOpen}>
{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                const src = 'assets/avatars/pfp-' + String(n).padStart(2, '0') + '.svg';
                return (
                  <button key={n} type="button" className={'avatar-pick' + (hm.avatar === src ? ' is-on' : '')} aria-pressed={hm.avatar === src} data-act="pickAvatarPreset" data-arg={src} title={'Avatar ' + n + (hm.avatar === src ? ' (actual)' : '')} aria-label={'Elegir avatar ' + n}>
<img src={src} alt="" width="36" height="36" />
</button>
                );
              })}
</div>
<button type="button" className={'hub-session-toggle ' + (hm.on ? 'on' : 'off')} id="hubSessionToggle" onClick={() => callLogout()} title={hm.on ? 'Cerrar sesión' : 'Sesión cerrada'} aria-label={`${hm.name} · ${hm.on ? 'Cerrar sesión' : 'Sesión cerrada'}`} hidden={!hm.show}>
  <span className="hst-state">{hm.name || 'Cuenta'}</span>
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5" />
  </svg>
</button>
</div>
</header>

<div className="hub-shell hub-shell-live">
  <div id="hubChatPick" className="hub-chat-pick" hidden={!pickOpen}>
    <div className="hub-chat-pick-inner">
      <div className="hub-chat-pick-bar">
        <button type="button" className="btn btn-mini hub-chat-back" onClick={() => closeHubChat()}>← Hub</button>
        <div className="hub-chat-pick-titles">
          <b>AI Chat</b>
        </div>
      </div>
      <div className="hub-grid hub-grid-chat-pick">
        <button type="button" className="hub-card hub-card-chat hub-card-chat-normal" data-hub="chat-normal" data-arg="chat-normal" onClick={() => enterHubMode("chat-normal")}>
          <img className="hub-card-icon" src="assets/icons/line/chip.svg" alt="" width="56" height="56" loading="lazy" />
          <div className="hub-card-body">
            <b>Chat IA</b>
            <span>Chat general, multi-modelo</span>
          </div>
        </button>
        <button type="button" className="hub-card hub-card-chat hub-card-chat-agency" data-hub="chat-agency" data-arg="chat-agency" onClick={() => enterHubMode("chat-agency")}>
          <img className="hub-card-icon" src="assets/icons/line/robot.svg" alt="" width="56" height="56" loading="lazy" />
          <div className="hub-card-body">
            <b>MiaLike Chat</b>
            <span>Modo agencia con skills, packs y CRM</span>
          </div>
        </button>
      </div>
    </div>
  </div>
  <div id="hubMainSections" hidden={pickOpen}>
    <section className="hub-section">
      <div className="hub-grid hub-grid-core hub-home-grid">
        <button type="button" className="hub-card hub-card-mkt" data-hub="marketing" data-arg="marketing" onClick={() => enterHubMode("marketing")}>
          <img className="hub-card-icon" src="assets/icons/line/megaphone.svg" alt="" width="56" height="56" loading="lazy" />
          <div className="hub-card-body">
            <b>Marketing panel</b>
            <span className="hub-card-desc">Detecta negocios reales, prioriza oportunidades y ciérralas.</span>
          </div>
        </button>
        <button type="button" className="hub-card hub-card-chat" data-hub="chat" data-arg="chat" onClick={() => enterHubMode("chat")}>
          <img className="hub-card-icon" src="assets/icons/line/eye.svg" alt="" width="56" height="56" loading="lazy" />
          <div className="hub-card-body">
            <b>AI Chat</b>
            <span className="hub-card-desc">Dos modos de chat con tus modelos, skills y contexto del CRM.</span>
          </div>
        </button>
        <button type="button" className="hub-card hub-card-smm" data-hub="smm" data-arg="smm" onClick={() => enterHubMode("smm")}>
          <img className="hub-card-icon" src="assets/icons/line/bubbleheart.svg" alt="" width="56" height="56" loading="lazy" />
          <div className="hub-card-body">
            <b>SMM Panel</b>
            <span className="hub-card-desc">Catálogo SMM con margen por servicio y pedidos por proveedor.</span>
          </div>
        </button>
      </div>
    </section>
  </div>
</div>

<footer className="hub-foot">
<span>© 2026 MiaLike Agency</span>
<span className="hub-foot-sep">·</span>
<span>Todos los derechos reservados</span>
</footer>
</div>

</>
  );
}

import { setBodyFlag, useBodyFlag } from '../../store/slices/bodyFlags';
import { setHubModeSlice, syncHubModeFromS } from '../../store/slices/hubMode';
import { getView, setViewSlice } from '../../store/slices/view';

import { getAuth, syncAuthFromS } from '../../store/slices/auth';
import { patchUserSlice } from '../../store/slices/users';import type { AuthState } from '../../store/slices/auth';

function hubSnap(): { au: AuthState; ad: AdminState; vw: string } {
    let au: AuthState = {} as AuthState, ad: AdminState = {}, vw = '';
    try { syncAuthFromS(); au = getAuth() || {}; } catch { /* noop */ }
    try { syncAdminFromS(); ad = getAdmin() || {}; } catch { /* noop */ }
    try { vw = getView(); } catch { /* noop */ }
    return { au, ad, vw };
}

import { syncTermFromS, setTermSlice } from '../../store/slices/term';
import { getAdmin, syncAdminFromS, setAdminSlice } from '../../store/slices/admin';
import type { AdminState } from '../../store/slices/admin';
import { currentUser } from './auth-run';
import { showView, applyHubNav } from './hub-run';

import { miaHarness } from '../../core/harness';

import { resolveAct } from '../../lib/events';
function renderTerm(): void {
  try {

    const f = resolveAct('renderTerm');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}

function renderPanel(): void {
  try {

    const f = resolveAct('renderPanel');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}

function renderTopbar(): void {
  try {

    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}

import { setHubMetaSlice, getHubMeta, useHubMeta } from '../../store/slices/hubMeta';
import { renderSMM } from '../genera/smmview';
export function openHubChatPick() {
    try {

setBodyFlag('hub-chat-pick-open', true);
    }
    catch (e) {
safeCatch(e, "hub");
    }
}
export function closeHubChatPick() {
    try {
setBodyFlag('hub-chat-pick-open', false);
    }
    catch (e) {
safeCatch(e, "hub");
    }
}
export function syncHubMeta() {
    const u = typeof currentUser === 'function' ? currentUser() : null;
    const name = (u && (u.name || u.email)) || 'Usuario';
    const hb = hubSnap();
    const on = !(hb.au && hb.au.loggedIn === false);
    const avatar = (u && u.avatar) || (hb.ad && hb.ad.avatar) || '';

setHubMetaSlice({ show: on, on, name, avatar });
}
export function showHubGate(show: boolean) {

setGateUiSlice({ hubHidden: !show });
    if (show) {
        try {
syncHubMeta();
        }
        catch (eM) {
safeCatch(eM, "hub");
        }
    }
setBodyFlag('hub-open', !!show);
setAppInert('hub', !!show);
}
export function enterHub(mode?: string) {

    try {
setBodyFlag('locked', false);
setBodyFlag('mpick-open', false);
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "hub");
    }
showHubGate(false);
setHubModeSlice(mode || 'marketing');
        try {
persistDebounced();
        }
    catch (e) {
safeCatch(e, "hub");
    }
applyHubNav();
    if (mode === 'chat') {
showHubGate(true);
openHubChatPick();
        return;
    }
    if (mode === 'chat-normal' || mode === 'chat-agency') {

syncHubModeFromS();
syncTermFromS();
setTermSlice({ mode: (mode === 'chat-normal') ? 'normal' : 'agency' });
            try {
persistDebounced();
            }
        catch (e) {
safeCatch(e, "hub");
        }
closeHubChatPick();
showHubGate(false);
showView('term');
        try {
renderTerm();
        }
        catch (e) {
safeCatch(e, "hub");
        }
        return;
    }
    if (mode === 'marketing') {
showView('panel');
        try {
            if (typeof renderPanel === 'function')
renderPanel();
        }
        catch {
            try {

                { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
            }
            catch (x) {
safeCatch(x, "hub");
            }
        }
        return;
    }
    if (mode === 'smm') {
showView('smm');
        try {
renderSMM();
        }
        catch (e) {
safeCatch(e, "hub");
        }
        return;
    }
    if (mode === 'blockchain') {
toast('Blockchain · demo stub (not available in clean)', 'warn');
showHubGate(true);
        return;
    }
showView('panel');
}
export function openHub() {

setBodyFlag('chat-mode', false);
  
  try {
    void refreshSelfRoleData().then((r) => {
      if (r && r.ok && r.changed) {
        try {
          toast('Tu rol cambió a ' + String(r.role || ''), 'ok');
        } catch { /* noop */ }
      }
    });
  } catch { /* noop */ }

    try {
        const hbVw = hubSnap().vw;
        if (hbVw === 'term' || hbVw === 'guia') {
setViewSlice('connect');

        }
    }
    catch (e) {
safeCatch(e, "hub");
    }
showHubGate(true);
    try {
closeHubChatPick();
    }
    catch (e) {
safeCatch(e, "hub");
    }
    try {
renderTopbar();

        { const f = resolveAct('renderNavUser'); if (typeof f === 'function') f(); }
applyHubNav();
    }
    catch (e) {
safeCatch(e, "hub");
    }
}

const AVATAR_PRESET_RE = /^assets\/avatars\/pfp-(0[1-9]|10)\.svg$/;
function applyAdminAvatar(src: string): void {
    try {
syncAdminFromS();
setAdminSlice({ avatar: src });
        const u = typeof currentUser === 'function' ? currentUser() : null;
        if (u)
u.avatar = src;
persistDebounced();

setHubMetaSlice({ avatar: src });
toast('Avatar actualizado', 'ok');
    }
    catch (err) {
safeCatch(err, 'hub:avatar');
    }
}
export function changeAdminAvatar() {

    const cur = getHubMeta();
setHubMetaSlice({ pickerOpen: !cur.pickerOpen });
}
export function pickAvatarPreset(src?: unknown) {
    const s = String(src || '');

    if (!AVATAR_PRESET_RE.test(s)) {
toast('Avatar no válido', 'warn');
        return;
    }
applyAdminAvatar(s);
setHubMetaSlice({ pickerOpen: false });
    
    try {
        void setAvatarData(s).then(function (r) {
            if (r && r.ok) {
                const uid = String((getAuth() || {}).userId || '');
                if (uid) {
                    try { patchUserSlice(uid, { avatar: s }); } catch { /* noop */ }
                }
            }
        });
    } catch (err) {
        safeCatch(err, 'hub:avatarSrv');
    }
}

publishHarness({ enterHub });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast } from '../../lib/dom';
import { refreshSelfRoleData, setAvatarData } from '../../lib/ai-team';

import { persistDebounced } from '../../lib/persist';
registerAct('openHub', () => { openHub(); });

registerAct('changeAdminAvatar', () => { changeAdminAvatar(); });
registerAct('pickAvatarPreset', (...a: unknown[]) => { pickAvatarPreset(a[0]); });
