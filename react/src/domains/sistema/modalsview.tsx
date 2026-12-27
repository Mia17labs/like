import type { ActName } from '../../lib/actNames';
import { useEffect, useRef } from 'react';
import { useBodyFlag } from '../../store/slices/bodyFlags';

import { closePreview, previewCopy, previewDownload, previewExportPDF, PreviewBody, type PreviewBodyState } from '../genera/preview';
import { usePreview } from '../../store/slices/misc';

import { dynStyles } from '../../lib/dom';

import { useWebPreviewView } from '../../store/slices/misc';
import { WebDnaView, type ProtosState, type WebDna } from '../genera/genera';
function webPreviewState(v: unknown): { dna: WebDna; protos: ProtosState } | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as { dna?: unknown; protos?: unknown };
  if (!s.dna || typeof s.dna !== 'object' || !s.protos || typeof s.protos !== 'object') return null;
  const p = s.protos as Partial<ProtosState>;
  if (typeof p.kind !== 'string') return null;
  return { dna: s.dna as WebDna, protos: s.protos as ProtosState };
}
function WebPreviewModalBody(): React.JSX.Element {
  const st = webPreviewState(useWebPreviewView());
  if (!st) return <></>;
  return <WebDnaView dna={st.dna} protos={st.protos} />;
}

function PreviewModalBody(): React.JSX.Element {
  const pv = usePreview();
  const html = String((pv && pv.html) || '');
  const plain = String((pv && pv.plain) || '');
  const mode = String((pv && pv.mode) || '');
  let state: PreviewBodyState;
  if (mode === 'iframe' && html) state = { kind: 'iframe', html, noRef: false };
  else if (html) state = { kind: 'iframe', html, noRef: true };
  else state = { kind: 'pre', plain };
  return <PreviewBody state={state} />;
}

import { webChatMaximize, webChatMinimize, webChatMaximizeClose } from '../genera/websview';

import { toggleSidebar } from './hub-run';
function callPreview(name: ActName, ...args: unknown[]): void {
  try {
    const fns: Record<string, (...a: unknown[]) => unknown> = { closePreview, previewCopy, previewDownload, previewExportPDF };
    const f = fns[name];
    if (typeof f === 'function') { f(...args); return; }

    const gf = resolveAct(name);
    if (typeof gf === 'function') gf(...args);
  } catch {
    /* noop */
  }
}
export function PreviewModal(): React.JSX.Element {

  const pv = usePreview();
  const open = pv != null;
  return (
    <div id="previewModal" className="preview-modal" hidden={!open} aria-hidden={!open ? 'true' : 'false'}>

<div className="preview-backdrop" onClick={() => callPreview('closePreview')}></div>
<div className="preview-sheet">
<div className="preview-toolbar">
<b id="previewTitle">{(pv && pv.title) || 'Previsualización'}</b>
<div className="preview-toolbar-actions">
<button type="button" className="btn btn-mini" onClick={() => callPreview('previewCopy')}>Copiar</button>
<button type="button" className="btn btn-mini" onClick={() => callPreview('previewDownload')}>HTML</button>
<button type="button" className="btn btn-mini btn-primary" onClick={() => callPreview('previewExportPDF')}>PDF</button>
<button type="button" className="btn btn-mini" onClick={() => callPreview('closePreview')}>Cerrar</button>
</div>
</div>
<div className="preview-body" id="previewBody"><PreviewModalBody /></div>
</div>
</div>
  );
}

import { resolveAct } from '../../lib/events';
function callModal(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export function WebPreviewModal(): React.JSX.Element {
  const st = webPreviewState(useWebPreviewView());
  const ref = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    if (ref.current && st) {
      try {
dynStyles(ref.current);
      } catch {
        /* noop */
      }
    }
  }, [st]);
useEffect(() => {

    try {
      const n = document.getElementById('webPreviewModal') as HTMLElement | null;
      if (n) {
n.hidden = !st;
n.classList.toggle('open', !!st);
      }
    } catch {
      /* noop */
    }
  }, [st]);
  return (
    <>

<div className="wp-modal-inner">
<div className="wp-modal-head">
<b>Vista previa · Web generada</b>
<button type="button" className="btn btn-mini" onClick={() => callModal('closeWebPreview')}>Cerrar ✕</button>
</div>
<div id="webPreviewBody" ref={ref}><WebPreviewModalBody /></div>
</div>

</>
  );
}

import { useBugUi } from '../../store/slices/bugUi';
export function BugReportModal(): React.JSX.Element {
  const open = useBugUi().open;
  const taRef = useRef<HTMLTextAreaElement | null>(null);
useEffect(() => {

    try {
      const m = document.getElementById('bugReportModal');
      if (m) {
        (m as HTMLElement).hidden = !open;
m.classList.toggle('open', open);
      }
    } catch {
      /* noop */
    }
    if (open) {
      const t = setTimeout(function () {
        try {
taRef.current?.focus();
        } catch {
          /* noop */
        }
      }, 40);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);
  return (
    <>

<div className="wp-modal-inner u-maxw560" >
<div className="wp-modal-head">
<b>Reportar bug</b>
<button type="button" className="btn btn-mini" onClick={() => callModal('closeBugReport')}>Cerrar ✕</button>
</div>
<p className="dim small u-m0010" >Describe qué hiciste, qué esperabas y qué pasó. El informe se guarda automáticamente en el <b>buzón de bugs</b> (el admin puede exportar el histórico como <b>bugreport.md</b>).</p>
<div className="prop-field">
<label htmlFor="bugReportText">¿Qué ha pasado?</label>
<textarea id="bugReportText" ref={taRef} className="input" rows={5} placeholder="Pasos: 1) Abrí… 2) Pulsé… · Esperado: … · Real: …" aria-label="Descripción del bug"></textarea>
</div>
<div className="u-frow8-end">
<button type="button" className="btn btn-mini" onClick={() => callModal('closeBugReport')}>Cancelar</button>
<button type="button" className="btn btn-primary" onClick={() => callModal('sendBugReport')}>Enviar y descargar .md</button>
</div>
</div>

</>
  );
}

import { useWebsModal } from '../../store/slices/websModal';
export function WchatFullModal(): React.JSX.Element {
  const st = useWebsModal().wchat;
useEffect(() => {

    try {
      const m = document.getElementById('wchatFullModal');
      if (m) {
        if (st.open) m.classList.add('open');
        else m.classList.remove('open');
      }
    } catch {
      /* noop */
    }
  }, [st.open]);
  return (
    <>

<div className="wchat-full-inner">
<div className="wchat-full-head">
<div className="browser-dots"><i></i><i></i><i></i></div>
<span className="web-chat-preview-url">preview.mialike.com</span>
<button type="button" className="btn btn-mini" onClick={() => callModal('closeWchatFull')}>Cerrar ✕</button>
</div>
<iframe className="wchat-full-iframe" id="wchatFullIframe" sandbox="allow-scripts" srcDoc={st.html || undefined}></iframe>
</div>

</>
  );
}

export function ConnJumpTop(): React.JSX.Element {
  return (
    <button type="button" className="conn-jump-top" data-act="scrollConnTop" title="Subir" aria-label="Subir">↑</button>
  );
}

let __wchatHome: ParentNode | null = null;
let __wchatNext: ChildNode | null = null;
export function WebChatAppleModal(): React.JSX.Element {
  const st = useWebsModal().apple;
useEffect(() => {
    try {
      const modal = document.getElementById('webChatAppleModal') as HTMLElement | null;
      const body = document.getElementById('webChatAppleBody') as HTMLElement | null;
      const card = document.getElementById('webChatboxCard') as HTMLElement | null;
      if (!modal || !body || !card) return;
      if (st.open) {
        if (!__wchatHome) {

          const home = card.parentNode;
          if (!home) return;
__wchatHome = home;
__wchatNext = card.nextSibling;
        }
body.replaceChildren();
body.appendChild(card);
modal.hidden = false;
modal.setAttribute('aria-hidden', 'false');
document.body.style.overflow = 'hidden';
      } else {
modal.hidden = true;
modal.setAttribute('aria-hidden', 'true');
document.body.style.overflow = '';
        if (!st.min && __wchatHome) {

          if (__wchatNext && __wchatNext.parentNode === __wchatHome) {
__wchatHome.insertBefore(card, __wchatNext);
          } else {
__wchatHome.insertBefore(card, __wchatHome.firstChild);
          }
        }
      }
    } catch {
      /* noop */
    }
  }, [st.open, st.min]);
  return (
    <>

<div className="apple-win">
<div className="apple-win-titlebar">
<div className="apple-win-dots">
<button type="button" className="apple-dot close" onClick={() => callWebChatMax()} title="Cerrar" aria-label="Cerrar"></button>
<button type="button" className="apple-dot min" onClick={() => callWebChatMin()} title="Minimizar" aria-label="Minimizar"></button>
<button type="button" className="apple-dot max" onClick={() => callWebChatShow()} title="Maximizar" aria-label="Maximizar"></button>
</div>
<div className="apple-win-title">MiaLike · Web Chat</div>
<div className="apple-win-spacer"></div>
</div>
<div className="apple-win-body" id="webChatAppleBody"></div>
</div>

</>
  );
}

export function ProtoAppleModal(): React.JSX.Element {
  const st = useWebsModal().proto;
useEffect(() => {

    try {
      const m = document.getElementById('protoAppleModal') as HTMLElement | null;
      if (m) {
m.classList.toggle('proto-fs', st.fs);
        (m as HTMLElement).hidden = !st.open;
m.setAttribute('aria-hidden', st.open ? 'false' : 'true');
      }
    } catch {
      /* noop */
    }
  }, [st.open, st.fs]);
  return (
    <>

<div className="apple-win u-modal-big" >
<div className="apple-win-titlebar">
<div className="apple-win-dots">
<button type="button" className="apple-dot red" data-act="closeProtoApple" title="Cerrar" aria-label="Cerrar"></button>
<span className="apple-dot yellow"></span>
<span className="apple-dot green"></span>
</div>
<div className="apple-win-title" id="protoAppleTitle">{st.title}</div>
<div className="apple-win-spacer"></div>
</div>
<div className="apple-win-body u-pad0-hfull42" >
<iframe id="protoAppleFrame" className="web-chat-iframe u-frame-full-light" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={st.html || undefined}></iframe>
</div>
</div>

</>
  );
}

function callReopen(): void {

  try {
toggleSidebar();
  } catch {
    /* noop */
  }
}

function callWebChatMax(): void {
  try {
webChatMaximizeClose();
  } catch {
    /* noop */
  }
}

function callWebChatMin(): void {
  try {
webChatMinimize();
  } catch {
    /* noop */
  }
}

function callWebChatShow(): void {
  try {
webChatMaximize();
  } catch {
    /* noop */
  }
}
export function SidebarReopenBtn(): React.JSX.Element {
  const collapsed = useBodyFlag('sidebar-collapsed');
  return (
    <button type="button" className="sidebar-reopen" onClick={() => callReopen()} title="Expandir menú" aria-label="Expandir menú" hidden={!collapsed}><span className="sb-chev">›</span></button>
  );
}
