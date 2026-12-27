import { getPreview, setPreviewSlice, syncPreviewFromS } from '../../store/slices/misc';

import { esc, copyText } from '../../lib/dom';
import type { PreviewState } from '../../store/slices/misc';

import { getChatArtData } from './term-run';

import { wc } from './webs-run';

import { openWchatFull } from './websview';

import { logActivity } from '../sistema/adminview';

function previewState(): PreviewState {
    try { syncPreviewFromS(); } catch { /* noop */ }
    try { return (getPreview() || {}) as PreviewState; } catch { return {}; }
}

import { setBodyFlag } from '../../store/slices/bodyFlags';

export type PreviewBodyState =
  | { kind: 'iframe'; html: string; noRef: boolean }
  | { kind: 'pre'; plain: string };

export function PreviewBody({ state }: { state: PreviewBodyState }): React.JSX.Element {
  if (state.kind === 'pre') {
    return (
      <>
<pre className="preview-pre">{state.plain}</pre>
</>
    );
  }
  if (state.noRef) {
    return (
      <>
<iframe className="preview-iframe" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={state.html} title="Preview" />
</>
    );
  }
  return (
    <>
<iframe className="preview-iframe" sandbox="allow-scripts" srcDoc={state.html} />
</>
  );
}

export function openArtifactPreview(id: string) {
    const code = getChatArtData(id);
    if (!code) {
toast('Sin artefacto', 'warn');
        return;
    }
wc().lastHtml = code;
openWchatFull();
}
export interface PreviewOpts {
title?: string;
html?: string;
plain?: string;
mode?: string;
downloadName?: string;
}
export function openPreview(opts: PreviewOpts) {
opts = opts || {};
setPreviewSlice({
title: opts.title || 'Previsualización',
html: opts.html || '',
plain: opts.plain || '',
mode: opts.mode || '',
downloadName: opts.downloadName || 'mialike-preview.html'
    });

setBodyFlag('preview-open', true);
}
export function closePreview() {

setPreviewSlice(undefined as unknown as PreviewState);
setBodyFlag('preview-open', false);
}
export function previewCopy() {
    const pv = previewState();
    const t = ((pv.plain || pv.html)) || '';
    if (!t) {
toast('Nada que copiar', 'warn');
        return;
    }
    const plain = pv.plain || String(t).replace(/<[^>]+>/g, ' ');
        copyText(plain).then(function () {
toast('Copiado');
            }, function (e: unknown) {
safeCatch(e, 'preview:clip');
            });
}
export function previewDownload() {
    const pv = previewState();
    const html = (pv.html) || '';
    const plain = (pv.plain) || '';
    let page = html;
    if (!page)
page = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview</title></head><body><pre>' + esc(plain) + '</pre></body></html>';
    else if (page.indexOf('<html') < 0)
page = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;line-height:1.5}</style></head><body>' + page + '</body></html>';
    downloadBlob((pv.downloadName) || 'mialike-preview.html', [page], 'text/html');
    try {

logActivity('Descarga preview · ' + ((pv.downloadName) || 'mialike-preview.html'), 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "preview");
    }
toast('Descargado');
}
export function previewExportPDF() {
    const pv = previewState();
    const html = (pv.html) || '';
    const plain = (pv.plain) || '';
    if (!html && !plain) {
toast('Nada que exportar', 'warn');
        return;
    }
    let page = html;
    if (!page)
page = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>PDF</title></head><body><pre>' + esc(plain) + '</pre></body></html>';
    else if (page.indexOf('<html') < 0)
page = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>PDF</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:24px auto;padding:16px;line-height:1.5}@page{margin:14mm}</style></head><body>' + page + '</body></html>';
    if (typeof printHtmlBlob === 'function') {
printHtmlBlob(page, { delay: 350, features: 'noopener,width=900,height=700' });
    }
    else {
toast('Visor de impresión no disponible', 'warn');
    }
}

export {};

publishHarness({ openPreview });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch, printHtmlBlob } from '../../lib/utils';

import { toast, downloadBlob } from '../../lib/dom';

registerAct('openArtifactPreview', (a) => openArtifactPreview(String(a)));

registerAct('closePreview', () => { closePreview(); });
registerAct('previewCopy', () => { previewCopy(); });
registerAct('previewDownload', () => { previewDownload(); });
registerAct('previewExportPDF', () => { previewExportPDF(); });
