const ASPECTS = ['1:1', '16:9', '9:16', '4:3', '3:4'];
const COUNTS = ['1', '2', '3', '4'];

import type { ActName } from '../../lib/actNames';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { setMediaUiSlice, useMediaUi } from '../../store/slices/mediaUi';

import { useView } from '../../store/slices/view';

import { useMedia, setMediaSlice } from '../../store/slices/media';
import { MediaCatalog, MediaGallery, MediaMenu, type MediaMenuProv } from './genera';

import { expandConnSec } from '../sistema/connectview';
import type { AipRow } from '../../store/types';

import { safeMediaUrl } from './mediaurl';
import { callHelpToggle } from '../sistema/help';

import { isMediaModel, isImageModel, isVideoModel, cleanModelTitle } from './models';

import { isProviderReadyData as isProviderReady } from './ai-run';

import { AIP as AIP_CATALOG } from '../../core/catalog';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];

import { resolveAct } from '../../lib/events';
function callMedia(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function mediaReadyList(mode: string): AipRow[] {
  try {

    const isMedia = isMediaModel;
    const isVid = isVideoModel;
    const isImg = isImageModel;

    const ready = isProviderReady;
    return AIP.filter(function (p) {
      if (!isMedia(p)) return false;
      try {
        if (!ready(p[1])) return false;
      } catch {
        return false;
      }
      if (mode === 'video') return isVid(p);
      return isImg(p) || (!isVid(p) && !/tts|embed|lyria/i.test(String(p[0]) + String(p[3])));
    });
  } catch {
    return [];
  }
}

function mediaMenuKeys(list: AipRow[], cur: string): MediaMenuProv[] {
  const by: Record<string, AipRow[]> = {};
  (list || []).forEach((p) => {
    (by[p[1]] = by[p[1]] || []).push(p);
  });
  const order = ['pollinations', 'puter', 'google', 'openrouter', 'openai', 'xai', 'meta'];
  const keys = Object.keys(by).sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    return a.localeCompare(b);
  });
  const clean = (id: string) => {
    try {

      return cleanModelTitle(id);
    } catch {
      return id;
    }
  };
  const labelOf = (prov: string) => {
    try {
      return (BRAND_LABEL[prov]) || prov;
    } catch {
      return prov;
    }
  };
  return keys.map((prov, ci) => {
    const models = by[prov];
    return {
prov: prov,
label: labelOf(prov),
count: models.length,
hasCur: models.some((p) => p[0] === cur),
ci: ci,
models: models.map((p) => ({
id: p[0] as string,
title: clean((p[3] || p[0]) as string),
free: !!(p[7] === 'free' || /:free$/i.test(String(p[0])) || /gratis/i.test(String(p[3] || ''))),
selected: p[0] === cur,
      })),
    };
  });
}

import { BrandSvg } from '../sistema/icons';

function MediaFlyPortal({ keys }: { keys: MediaMenuProv[] }): React.JSX.Element | null {
  const open = useWin98Open('win98:mediaModelMenu');
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const prov = keys.find((k) => k.prov === open.prov) || null;
useEffect(() => {
    if (!prov) return;
    try {
      const a = document.querySelector('#mediaModelMenu .win98-item[data-prov="' + prov.prov + '"]');
      const n = nodeRef.current;
      if (a && n) termPlaceFlyout(n, a.getBoundingClientRect(), 130000);
    } catch {
      /* noop */
    }
  });
  if (!prov || typeof document === 'undefined') return null;
  return createPortal(
    <div ref={nodeRef} className="win98-flyout-portal">
<div className="win98-fly-head">
<BrandSvg name={prov.prov} /> <b>{prov.label}</b>
</div>
{prov.models.map((p) => (
        <button
key={p.id}
type="button"
className={'win98-model' + (p.selected ? ' selected' : '')}
data-model={p.id}
onMouseDown={(e) => {
e.preventDefault();
e.stopPropagation();
mediaPickModel(p.id);
          }}
        >
<span>{p.title}</span>
{p.free ? <em className="win98-free">FREE</em> : null}
</button>
      ))}
</div>,
document.body,
'win98:mediaModelMenu:L1',
  );
}

export function MediaView(): React.JSX.Element {
  const view = useView();
  const media = useMedia();
  const mode = media.mode || 'image';
  const menuList = mediaReadyList(mode);
  const menuCur = media.model || '';
  const menuKeys = mediaMenuKeys(menuList, menuCur);

  const mediaFlyOpen = useWin98Open('win98:mediaModelMenu');

useEffect(() => {
    if (menuCur && !menuList.some((p) => p[0] === menuCur)) {
setMediaSlice({ model: menuList[0] ? (menuList[0][0] as string) : '' });
    }
  });

useEffect(() => {
    if (!mediaFlyOpen.menu) return;
    const closer = function (e: MouseEvent) {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      if (t.closest('#mediaModelPick') || t.closest('.win98-flyout-portal') || t.closest('#mediaModelMenu')) return;
termCloseAllFlyouts();
setWin98MenuOpen('win98:mediaModelMenu', false);
    };
document.addEventListener('mousedown', closer);
    return function () { document.removeEventListener('mousedown', closer); };
  }, [mediaFlyOpen.menu]);
useEffect(() => {
    if (view === 'media' && typeof ensureMediaProviderModels === 'function') {
      try {
ensureMediaProviderModels();
      } catch {
        /* noop */
      }
    }
  }, [view]);
  const rows = mediaCatalogRows().map((r) => {
    let on = false;
    try {
on = !!mediaNeedReady(r.need);
    } catch {
on = false;
    }
    const need = r.need === 'pollinations' ? 'pollinations' : r.need === 'openrouter' ? 'openrouter-media' : r.need;

    return { id: r.id, need: need, name: r.name, kind: r.kind, on: on, brandKey: r.need === 'openrouter' ? 'openrouter' : r.need === 'huggingface' ? 'huggingface' : r.need };
  });
  const items = (media.items || []).map((it) => ({ kind: it.kind, url: it.url, safeUrl: safeMediaUrl(it.url || ''), model: it.model, prompt: it.prompt }));

useEffect(() => {
    if (view === 'media' && !media.busy) {
      const n = mediaModelsList(mode).length;
setMediaUiSlice({ status: n ? 'Modelos listos: ' + n : 'Conecta Puter, Gemini u OpenRouter en Conexiones' });
    }
  }, [view, media.busy, mode]);

  const mediaUi = useMediaUi();
  return (
    <section className={view === 'media' ? 'view active' : 'view'} id="view-media">
<div className="view-head">
<h2>
Fotos y vídeo IA{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="media"
data-help-key="media"
aria-label="Ayuda: Fotos y vídeo IA"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Modelos de imagen/vídeo según lo que tengas conectado: <b>Gemini</b>, <b>Puter</b>, <b>OpenRouter</b>… El
          chat de texto sigue en AI Chat.
        </p>
</div>
<div className="card card-pad media-catalog-card u-mb14">
<div className="card-title">Catálogo de proveedores media</div>
<p className="dim small u-m0010">Conecta en Connections y pulsa Detectar. Solo aparecen los listos para generar.</p>
<div id="mediaCatalogGrid" className="media-catalog-grid"><MediaCatalog rows={rows} /></div>
</div>
<div className="media-layout">
<div className="card card-pad media-compose">
<div className="media-tabs">
<button type="button" className={'media-tab' + (mode === 'image' ? ' on' : '')} data-media-mode="image" data-arg="image" onClick={() => { setMediaSlice({ mode: 'image' }); callMedia('renderMediaModelSel'); }}>
Fotos
            </button>
<button type="button" className={'media-tab' + (mode === 'video' ? ' on' : '')} data-media-mode="video" data-arg="video" onClick={() => { setMediaSlice({ mode: 'video' }); callMedia('renderMediaModelSel'); }}>
Vídeo
            </button>
</div>
<div className="prop-field cascade-field u-mt12">
<label>Modelo</label>
<div className="cascade-pick" id="mediaModelPick">
<button type="button" className="cascade-btn" id="mediaModelBtn" onClick={(e) => callMedia('mediaToggleModelMenu', e)}>
<MediaModelIcoHost />
<span className="cascade-btn-txt" id="mediaModelLabel">
{mediaUi.modelLabel || 'Elegir modelo…'}
</span>
<span className="cascade-btn-arrow">▾</span>
</button>
<div className={'cascade-menu' + (mediaFlyOpen.menu ? ' is-open' : '')} id="mediaModelMenu" hidden={!mediaFlyOpen.menu}>
<MediaMenu
keys={menuKeys}
mode={mode}
openProv={mediaFlyOpen.prov}
onProvEnter={(prov) => setWin98Open('win98:mediaModelMenu', { prov, fam: null })}
onProvClick={(prov, isOpen) => {
                    if (isOpen) termCloseAllFlyouts();
                    else setWin98Open('win98:mediaModelMenu', { prov, fam: null });
                  }}
onPickModel={(id) => mediaPickModel(id)}
                />
<MediaFlyPortal keys={menuKeys} />
</div>
</div>
{}
</div>
<div className="prop-field">
<label htmlFor="mediaPrompt">Prompt</label>
<textarea
id="mediaPrompt"
className="input"
rows={4}
placeholder="Ej: Foto profesional de una peluquería moderna en Valencia, luz natural, escaparate con logo MiaLike…"
aria-label="Ej: Foto profesional de una peluquería moderna en Valencia, luz natural, escaparate con logo MiaLike…"
            ></textarea>
</div>
<div id="mediaOptsImage" hidden={mode !== 'image'}>
<div className="chk-group u-mt10">
<span className="chk-group-label">Relación de aspecto</span>
<div className="chk-row">
{ASPECTS.map((a) => (
                  <label key={a} className="chk">
<input type="radio" name="mediaAspect" value={a} defaultChecked={a === '1:1'} />
<span>{a}</span>
</label>
                ))}
</div>
</div>
<div className="chk-group u-mt10">
<span className="chk-group-label">Nº de imágenes</span>
<div className="chk-row">
{COUNTS.map((c) => (
                  <label key={c} className="chk">
<input type="radio" name="mediaCount" value={c} defaultChecked={c === '1'} />
<span>{c}</span>
</label>
                ))}
</div>
</div>
</div>
<div className="guide-box u-mt12">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
<circle cx="12" cy="12" r="10" />
<path d="M12 16v-4M12 8h.01" />
</svg>
<span>
Solo proveedores <b>activados</b> en Connections. Pollinations es opt-in (sin API). Puter / Gemini /
              OpenRouter según login o key. Usa <b>Detectar modelos</b> tras conectar.
            </span>
</div>
<div className="u-frow10-mt14c">
<button type="button" className="btn btn-primary" id="mediaGenBtn" onClick={() => callMedia('mediaGenerate')} disabled={mediaUi.busy}>
Generar
            </button>
<button type="button" className="btn" onClick={() => callMedia('detectMediaModels')}>
Detectar modelos
            </button>
<button type="button" className="btn" onClick={() => callMedia('mediaClearGallery')}>
Vaciar galería
            </button>
<span id="mediaStatus" className="dim small">{mediaUi.status}</span>
</div>
</div>
<div className="card card-pad media-gallery-card">
<div className="card-title">
Galería <span className="chip" id="mediaGalCount">{items.length}</span>
</div>
<div id="mediaGallery" className="media-gallery"><MediaGallery items={items} /></div>
<div id="mediaEmpty" className="media-empty" hidden={items.length > 0}>
Aún no hay resultados. Escribe un prompt y pulsa Generar.
          </div>
</div>
</div>
</section>
  );
}

import { showIco } from '../sistema/misc';

import { useMediaIcoView } from '../../store/slices/misc';
import { IcoSlot } from '../sistema/misc';
function MediaModelIcoHost(): React.JSX.Element {
  const v = useMediaIcoView() as { brand?: unknown } | null;
  const brand = v && typeof v.brand === 'string' ? v.brand : '';
  return (
    <span className="cascade-btn-ico" id="mediaModelIco">
{brand ? <IcoSlot name={brand} /> : null}
</span>
  );
}
import { getMedia, syncMediaFromS, type MediaState } from '../../store/slices/media';

function mediaSnap(): MediaState {
    try { syncMediaFromS(); } catch { /* noop */ }
    try { return getMedia(); } catch { return { mode: 'image', model: '', items: [], busy: false, prompt: '' }; }
}

import { mediaCatalogRowsData, mediaNeedReadyData, seedOpenAiMediaModelsData, seedOpenRouterMediaModelsData, ensureMediaProviderModelsData, mediaGenOpenAIData, mediaGenHuggingFaceData, mediaGenStabilityData, mediaGenFalData, mediaTestProviderData, mediaModelsListData, refreshMediaModelsData, detectMediaModelsData, mediaModelProvData, setMediaModeData, mediaPickModelData, mediaClearGalleryData, mediaSetBusyData, mediaUrlFromPuterOutData, mediaGenPuterData, mediaGenPollinationsData, mediaGenOpenRouterData, mediaGenerateData, mediaResolveModelData } from './media-run';

import { termCloseAllFlyouts, setWin98Open, useWin98Open, setWin98MenuOpen, toggleWin98MenuOpen, termPlaceFlyout } from './win98menu';
import { BRAND_LABEL } from '../sistema/brands';

export function mediaCatalogRows() {
    return mediaCatalogRowsData();
}
export function mediaNeedReady(need?: string) {
    return mediaNeedReadyData(need);
}
export function focusMediaProvider(need?: string) {

    try {
expandConnSec('conn-sec-media');
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "media");
    }
    let card = document.querySelector('#conn-sec-media .conn-card[data-api="' + need + '"]');
    if (!card && need === 'openai')
card = document.querySelector('#conn-sec-media .conn-card[data-api="openai"]');

    if (!card && need === 'openrouter-media')
card = document.querySelector('#conn-sec-media .conn-card[data-api="openrouter"]');
    if (card) {
card.classList.add('conn-card-flash');
        try {
card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        catch (e2) {
            if (typeof safeCatch === "function")
safeCatch(e2, "media");
        }
setTimeout(function () { card.classList.remove('conn-card-flash'); }, 1600);
    }
    else {
toast('Abre Media y usa Connect en la card del proveedor', 'warn');
    }
}
export function renderMediaCatalog() {
    /* */
}

export function seedOpenAiMediaModels() {
seedOpenAiMediaModelsData();
}
export function seedOpenRouterMediaModels() {
seedOpenRouterMediaModelsData();
}
export function ensureMediaProviderModels() {
ensureMediaProviderModelsData();
}

export async function mediaGenOpenAI(prompt?: string, n?: number, modelId?: string | null) {
    return mediaGenOpenAIData(prompt, n, modelId);
}
export async function mediaGenHuggingFace(prompt?: string, n?: number, modelId?: string | null) {
    return mediaGenHuggingFaceData(prompt, n, modelId);
}
export async function mediaGenStability(prompt?: string, n?: number, modelId?: string | null) {
    return mediaGenStabilityData(prompt, n, modelId);
}
export async function mediaGenFal(prompt?: string, n?: number, modelId?: string | null) {
    return mediaGenFalData(prompt, n, modelId);
}

export async function mediaTestProvider(prov?: string) {
    return mediaTestProviderData(prov);
}

export function mediaModelsList(mode?: string): AipRow[] {
    return mediaModelsListData(mode);
}

export function refreshMediaModels(silent?: boolean) {
refreshMediaModelsData(silent);
}

export async function detectMediaModels() {

setMediaUiSlice({ status: 'Detectando modelos de imagen…' });
    try {
        const r = await detectMediaModelsData();
setMediaUiSlice({ status: r.count + ' modelos de imagen disponibles' });
    }
    catch {
setMediaUiSlice({ status: 'Error detección' });
    }
}

export function mediaModelProv(id?: string) {
    return mediaModelProvData(id);
}

export function setMediaMode(mode?: string) {
setMediaModeData(mode);

renderMediaModelSel();
}
export function mediaUpdateBtn(id?: string) {
    const p: AipRow | null | undefined = AIP.find(function (x: AipRow) {
        return x[0] === id;
    });
    const prov = (p ? p[1] : 'google') as string;
    const label = p ? cleanModelTitle(p[3] || p[0]) : (id || 'Choose model…');
    const brand = (typeof BRAND_LABEL !== 'undefined' && BRAND_LABEL[prov]) || prov;
    const icoEl = $('#mediaModelIco');
    if (icoEl)
showIco(icoEl, prov);

setMediaUiSlice({ modelLabel: label + (brand ? ' · ' + brand : '') });
}

export function mediaToggleModelMenu(ev?: unknown) {
    const evE = ev as Event | null | undefined;
    if (evE) {
        try {
evE.preventDefault();
evE.stopPropagation();
        }
        catch (e) {
            if (typeof safeCatch === "function")
safeCatch(e, "media");
        }
    }
    try {
termCloseAllFlyouts();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "media");
    }
toggleWin98MenuOpen('win98:mediaModelMenu');
}

export function mediaPickModel(id?: string) {
mediaPickModelData(id);
mediaUpdateBtn(id);
termCloseAllFlyouts();
setWin98MenuOpen('win98:mediaModelMenu', false);
}

export function mediaClearGallery() {
mediaClearGalleryData();
renderMediaGallery();
}

export function mediaSetBusy(on?: boolean, msg?: string) {
    const r = mediaSetBusyData(on, msg);

setMediaUiSlice({ busy: !!on, status: r.msg });
}
export function mediaAspectVal() {
    const c = document.querySelector('input[name="mediaAspect"]:checked') as HTMLInputElement | null;
    return c ? c.value : '1:1';
}
export function mediaCountVal() {
    const c = document.querySelector('input[name="mediaCount"]:checked') as HTMLInputElement | null;
    return Math.min(4, Math.max(1, parseInt(c ? c.value : '1', 10) || 1));
}

export function mediaUrlFromPuterOut(out?: unknown) {
    return mediaUrlFromPuterOutData(out);
}

export async function mediaGenPuter(prompt?: string, n?: number, modelId?: string | null) {
    return mediaGenPuterData(prompt, n, modelId);
}
export async function mediaGenPollinations(prompt?: string, n?: number, modelId?: string | null) {
    return mediaGenPollinationsData(prompt, n, modelId);
}
export async function mediaGenOpenRouter(model?: string, prompt?: string, n?: number) {
    return mediaGenOpenRouterData(model, prompt, n);
}

export async function mediaGenerate() {
    const md = mediaSnap();
    const prompt = ((($('#mediaPrompt') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) ?? '').trim();

    const model = (md.model) || '';
mediaSetBusy(true, 'Generando…');
    const r = await mediaGenerateData({ prompt: prompt, model: model, aspect: mediaAspectVal(), n: mediaCountVal() });
renderMediaGallery();
mediaSetBusy(false, r.ok ? ((r.results || []).length + ' generado(s)') : 'Error');
}
export function renderMediaModelSel() {

    const r = mediaResolveModelData();
mediaUpdateBtn(r.cur);
}

export function renderMediaGallery() {
    /* */
}
export function renderMedia() {
    const md = mediaSnap();
syncMediaFromS();
setMediaMode(md.mode || 'image');
    const ta = $('#mediaPrompt') as HTMLTextAreaElement | null;
    if (ta && md.prompt)
ta.value = md.prompt;
    try {
renderMediaCatalog();
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'media');
    }
renderMediaGallery();

    if (!md.busy) {
        const n = mediaModelsList(md.mode || 'image').length;
setMediaUiSlice({ status: n ? ('Modelos listos: ' + n) : 'Conecta Puter, Gemini u OpenRouter en Conexiones' });
    }
}

registerAct('focusMediaProvider', (...a: unknown[]) => { focusMediaProvider(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('mediaPickModel', (...a: unknown[]) => { mediaPickModel(typeof a[0] === 'string' ? a[0] : undefined); });

registerAct('renderMediaCatalog', () => { renderMediaCatalog(); });

publishHarness({ setMediaMode });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast, $ } from '../../lib/dom';
registerAct('renderMedia', () => { renderMedia(); });

registerAct('detectMediaModels', () => detectMediaModels());
registerAct('mediaClearGallery', () => { mediaClearGallery(); });
registerAct('mediaGenerate', () => { void mediaGenerate(); });
registerAct('mediaToggleModelMenu', (...a: unknown[]) => { mediaToggleModelMenu(a[0]); });
registerAct('renderMediaModelSel', () => { renderMediaModelSel(); });
registerAct('refreshMediaModels', (...a: unknown[]) => { refreshMediaModels(typeof a[0] === 'boolean' ? a[0] : undefined); });
registerAct('mediaTestProvider', (...a: unknown[]) => mediaTestProvider(typeof a[0] === 'string' ? a[0] : undefined));
registerAct('mediaGenPollinations', (...a: unknown[]) => mediaGenPollinations(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined, typeof a[2] === 'string' ? a[2] : null));
registerAct('ensureMediaProviderModels', () => { ensureMediaProviderModels(); });

registerAct('seedOpenAiMediaModels', () => { seedOpenAiMediaModels(); });
registerAct('seedOpenRouterMediaModels', () => { seedOpenRouterMediaModels(); });
