import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { createPortal } from 'react-dom';
import { App } from './App';
import { ViewErrorBoundary } from './domains/sistema/errorboundary';
import { SidebarView } from './domains/sistema/sidebarview';
import { TopbarView } from './domains/sistema/topbarview';
import { HubGateView } from './domains/sistema/hubgateview';
import { LoginGateView } from './domains/sistema/logingateview';
import {
WebPreviewModal, BugReportModal, WchatFullModal, ConnJumpTop,
WebChatAppleModal, ProtoAppleModal, SidebarReopenBtn,
} from './domains/sistema/modalsview';

import { safeCatch } from './lib/utils';

function ShellPortal({ id, view, children }: { id: string; view: string; children: React.ReactNode }): React.JSX.Element | null {
  const target = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (!target) return null;
  return createPortal(
    <ViewErrorBoundary view={view}>{children}</ViewErrorBoundary>,
target,
  );
}

function Shell(): React.JSX.Element {
  return (
    <>
<App />
<ShellPortal id="appSidebar" view="sidebar">
<SidebarView />
</ShellPortal>
<ShellPortal id="appTopbar" view="topbar">
<TopbarView />
</ShellPortal>
<ShellPortal id="hubGate" view="shell-hubGate">
<HubGateView />
</ShellPortal>
<ShellPortal id="loginGate" view="shell-loginGate">
<LoginGateView />
</ShellPortal>
<ShellPortal id="webPreviewModal" view="shell-webPreviewModal">
<WebPreviewModal />
</ShellPortal>
<ShellPortal id="bugReportModal" view="shell-bugReportModal">
<BugReportModal />
</ShellPortal>
<ShellPortal id="wchatFullModal" view="shell-wchatFullModal">
<WchatFullModal />
</ShellPortal>
<ShellPortal id="connJumpTopBtn" view="shell-connJumpTopBtn">
<ConnJumpTop />
</ShellPortal>
<ShellPortal id="webChatAppleModal" view="shell-webChatAppleModal">
<WebChatAppleModal />
</ShellPortal>
<ShellPortal id="protoAppleModal" view="shell-protoAppleModal">
<ProtoAppleModal />
</ShellPortal>
<ShellPortal id="btnSidebarReopen" view="shell-btnSidebarReopen">
<SidebarReopenBtn />
</ShellPortal>
</>
  );
}

const el = document.getElementById('root');
if (el) {

  const root = createRoot(el);
flushSync(() => {
root.render(
      <React.StrictMode>
<Shell />
</React.StrictMode>,
    );
  });
}

let pendingLogin = false;
document.addEventListener('click', (e) => {
  const t = e.target as Element | null;
  const btn = t && typeof (t as HTMLElement).closest === 'function'
? (t as HTMLElement).closest('#loginBtn') as unknown as { _bound?: number } | null
: null;
  if (!btn || btn._bound || typeof (window as unknown as { doLogin?: unknown }).doLogin === 'function') return;
e.preventDefault();
pendingLogin = true;
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const t = e.target as Element | null;
  const inp = t && typeof (t as HTMLElement).closest === 'function'
? (t as HTMLElement).closest('#loginUser,#loginPass')
: null;
  if (!inp || typeof (window as unknown as { doLogin?: unknown }).doLogin === 'function') return;
e.preventDefault();
pendingLogin = true;
});

let legacyOk = false;
for (let attempt = 0; attempt < 2 && !legacyOk; attempt++) {
  try {
    await import('./boot');
legacyOk = true;
  } catch {
    if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
    else {
      const errBox = document.createElement('div');
errBox.id = 'bootError';
errBox.setAttribute('role', 'alert');

errBox.textContent = 'No se pudo cargar la app (fallo de red). Recarga la página.';
document.body.prepend(errBox);
    }
  }
}

try {
  const h = (window as unknown as { __miaHarness?: { doLogin?: () => unknown; snapState?: () => { auth?: { loggedIn?: boolean } } | null } }).__miaHarness;
  const logged = !!h?.snapState?.()?.auth?.loggedIn;
  if (pendingLogin && !logged && typeof h?.doLogin === 'function') h.doLogin();
} catch {
  /* noop */
}

try {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const doReg = () => {

navigator.serviceWorker.register('./sw.js').catch((e) => { safeCatch(e, 'sw'); });
    };
    if (document.readyState === 'complete') doReg();
    else window.addEventListener('load', doReg);
  }
} catch {
  /* noop */
}
