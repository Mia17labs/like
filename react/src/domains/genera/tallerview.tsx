import { LANGS, TONES, callTaller, callTallerSet, tallerProvidersBy, tallerModelKeys, resolveTallerModel, tallerMenuState } from './taller-helpers';
import { useEffect, useRef } from 'react';

import { CorrectLog } from './taller-correct';
import { useTallerUi } from '../../store/slices/tallerUi';
import { useView } from '../../store/slices/view';
import { useTaller, setTallerSlice } from '../../store/slices/taller';
import { useTerm } from '../../store/slices/term';
import { Win98Menu } from './win98menu';
import { TALLER_PACKS } from './tallerpacks';
import { DS_ICONS } from '../sistema/brands';
import { TallerBizOptions, TallerHist } from './genera';
import { TallerPacks } from './genera';
import { useBiz } from '../../store/slices/biz';
import { callHelpToggle } from '../sistema/help';
import type { TallerHistEntry } from './taller-run';

type _TallerPack = (typeof TALLER_PACKS)[number];

import { useLayoutEffect } from 'react';
import { renderRichHtml } from '../../lib/sanitize';
export function TallerOut({ html }: { html: string }): React.JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);
useLayoutEffect(() => {
    if (ref.current) renderRichHtml(ref.current, html);
  }, [html]);
  return <div ref={ref} />;
}

export function TallerView(): React.JSX.Element {
  const view = useView();
  const taller = useTaller();

  const tallerUi = useTallerUi();
  const term = useTerm();
  const by = tallerProvidersBy();
  const keys = tallerModelKeys(by);
  const modelCur = resolveTallerModel(by, keys, (taller && taller.model) || '', (term && term.model) || '');

useEffect(() => {
    try {
syncTallerFromS();
    } catch { /* noop */ }
  }, []);

useEffect(() => {
    if (taller && taller.model !== modelCur) setTallerSlice({ model: modelCur });
  });
  const menuState = tallerMenuState(by, keys, modelCur);
  const biz = useBiz();
  const bizOpts = (biz || []).map((b) => ({ id: b.id as string, label: (b.name || b.id) + (b.city ? ' · ' + b.city : '') }));
  const tLang = (taller && taller.lang) || 'auto';
  const tTone = (taller && taller.tone) || 'profesional';
  const tBiz = (taller && taller.biz) || '';
  const histItems = ((taller && taller.hist) || []).map((h: TallerHistEntry) => ({
title: h.title || 'Pack',
delivered: !!h.delivered,
bizName: h.bizName || 'Sin negocio',
when: h.when || '',
ai: !!h.ai,
  }));

  const tallerPreview = tallerPreviewState(useTallerPreviewView());
  const tallerBizV = tallerBizState(useTallerBizView());
  const tallerCard = tallerCardState(useTallerCardView());
  const tallerForm = tallerFormState(useTallerFormView());
  const tallerTools = tallerToolsState(useTallerToolsView());
  const tallerQr = tallerQrState(useTallerQrView());
useEffect(() => {
    if (view === 'taller') {
      const st = (taller.step === 2 && taller.pack) ? 2 : 1;
      if (st !== taller.step) setTallerSlice({ step: st });
    }
  }, [view, taller.step, taller.pack]);
  const step = taller.step === 2 && taller.pack ? 2 : 1;
  const byCat: Record<string, _TallerPack[]> = {};
TALLER_PACKS.forEach((p) => {
    if (!byCat[p.cat]) byCat[p.cat] = [];
byCat[p.cat].push(p);
  });
  const cats = Object.keys(byCat).map((cat: string) => ({
cat: cat,
packs: byCat[cat].map((p) => ({
id: p.id, accent: p.accent || '#3d9bff', icon: DS_ICONS[p.icon] ? p.icon : '',
title: p.title, desc: p.desc,
    })),
  }));
  const pack = TALLER_PACKS.find((p) => p.id === (taller.pack || 'pack-ficha')) || TALLER_PACKS[0];
  const dynRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    if (dynRef.current) {
      try {
dynStyles(dynRef.current);
      } catch {
        /* noop */
      }
    }
  });
  return (
    <section className={view === 'taller' ? 'view active' : 'view'} id="view-taller">
<div className="liq" ref={dynRef}>
<div className="liq-step" id="tallerStepPick" hidden={step !== 1}>
<header className="liq-hero">
<h2>
Elige el entregable{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="taller"
data-help-key="taller"
aria-label="Ayuda: Taller"
aria-expanded="false"
              >
?
              </button>
</h2>
<p className="dim">Un servicio → su motor. El resto queda fuera.</p>
</header>
<div id="tallerPackList" className="liq-gallery"><TallerPacks cats={cats} /></div>
</div>

<div className="liq-step" id="tallerStepEngine" hidden={step !== 2}>
<div className="liq-motor-bar">
<button type="button" className="btn btn-mini liq-back" onClick={() => callTaller('tallerBackToPick')}>
← Services
            </button>
<div className="liq-motor-title">
<span className="liq-kicker" id="tallerEngineCat">{pack.cat || ''}</span>
<h2 id="tallerEngineTitle">{pack.title || 'Motor'}</h2>
</div>
<div className="liq-motor-ctx">
<select
id="tallerBiz"
className="input"
title="Cliente"
value={tBiz}
onChange={(e) => callTallerSet('tallerSetBiz', 'biz', e.target.value || null)}
              >
<TallerBizOptions first={tallerBizV ? tallerBizV.first : '— Sin negocio —'} opts={tallerBizV ? tallerBizV.opts : bizOpts} />
</select>
<div className="cascade-pick" id="tallerModelPick">
<button
type="button"
className="cascade-btn"
id="tallerModelBtn"
onClick={(e) => callTaller('tallerToggleModelMenu', e)}
                >
<TallerModelIcoHost />
<span className="cascade-btn-txt" id="tallerModelLabel">
{tallerUi.modelLabel || 'Modelo…'}
</span>
<span className="cascade-btn-arrow">▾</span>
</button>
<div className="cascade-menu" id="tallerModelMenu" hidden>
<Win98Menu state={menuState} boxKey="win98:tallerModelMenu" />
</div>
</div>
<input type="hidden" id="tallerModel" value={modelCur} readOnly />
<select
id="tallerLangSelect"
className="input liq-mini"
value={tLang}
onChange={(e) => callTallerSet('tallerSetLang', 'lang', e.target.value || 'auto')}
              >
{LANGS.map((l) => (
                  <option key={l.v} value={l.v}>
{l.label}
</option>
                ))}
</select>
<select
id="tallerToneSelect"
className="input liq-mini"
value={tTone}
onChange={(e) => callTallerSet('tallerSetTone', 'tone', e.target.value || 'profesional')}
              >
{TONES.map((t) => (
                  <option key={t.v} value={t.v}>
{t.label}
</option>
                ))}
</select>
</div>
</div>

<div className="liq-motor-body">
<div className="liq-work">
<div id="tallerBizCard" className="atelier-client" hidden>{tallerCard ? <TallerCard c={tallerCard} /> : null}</div>
<DsChipHost id="dsSelectedPack" />
<DsChipHost id="dsSelectedPack3" />
<div id="tallerToolsLive">{tallerTools ? <AtTools t={tallerTools} /> : null}</div>
<div id="tallerForm" className="atelier-form">{tallerForm ? <TallerForm d={tallerForm} /> : null}</div>
<div className="taller-qr-app" id="tallerQrApp" hidden>
<div className="atelier-field-label">QR auxiliar</div>
<div className="atelier-qr-row">
<input type="text" id="tallerQrInput" className="input" placeholder="URL o texto" aria-label="URL o texto" />
<button type="button" className="btn btn-mini" onClick={() => callTaller('tallerMakeQr')}>
QR
                  </button>
<button type="button" className="btn btn-mini" onClick={() => callTaller('tallerQrFromReview')}>
Reviews
                  </button>
<button type="button" className="btn btn-mini" onClick={() => callTaller('tallerQrFromWa')}>
WhatsApp
                  </button>
</div>
<div id="tallerQrOut" className="taller-qr-out">{tallerQr ? <QrBox url={tallerQr.url} data={tallerQr.data} size={220} cls="u-breakall" link={true} /> : null}</div>
</div>
<p className="dim small" id="tallerStatus">{taller.status || ''}</p>
<span id="dsPackHint" hidden></span>
<button type="button" id="dsNext1" hidden></button>
<button type="button" id="dsPreviewBtn" hidden data-act="tallerOpenPreview" disabled={!(taller.lastHtml || taller.lastPlain)}></button>
<button type="button" id="tallerBtnAI" hidden data-act="tallerGenerate" data-arg="true"></button>

<div className="atelier-output" id="atelierOutputWrap">
<div className="atelier-output-h">
<span>Entregable</span>
<span className="dim small" id="tallerResultMeta">{(taller.lastMeta && taller.lastMeta.label) || ''}</span>
</div>
<div id="tallerOut">
{taller.lastHtml ? <TallerOut html={taller.lastHtml} /> : <p className="atelier-empty">Genera el material de este servicio.</p>}
</div>
<textarea
id="tallerPlain"
key={'tp:' + (taller.lastHtml || 'empty')}
defaultValue={taller.lastPlain || ''}
className="input atelier-plain"
rows={5}
placeholder="Texto plano…"
aria-label="Texto plano…"
                ></textarea>
<div className="atelier-actions" id="tallerExportRow">
<button type="button" className="btn btn-primary" onClick={() => callTaller('tallerCopyPlain')}>
Copiar
                  </button>
<button type="button" className="btn" onClick={() => callTaller('tallerDownloadHTML')}>
HTML
                  </button>
<button type="button" className="btn" onClick={() => callTaller('tallerExportPDF')}>
PDF
                  </button>
<button type="button" className="btn" onClick={() => callTaller('tallerOpenPreview')}>
Vista previa
                  </button>
<button type="button" className="btn" data-arg="whatsapp" onClick={() => callTaller('tallerExportApp', 'whatsapp')}>
WhatsApp
                  </button>
<button type="button" className="btn" onClick={() => callTaller('tallerMarkDelivered')}>
Entregado
                  </button>
</div>
<div className="atelier-revise" id="tallerCorrectBox">
<div className="atelier-field-label">Revisión</div>
<div id="tallerCorrectLog" className="taller-correct-log"><CorrectLog msgs={tallerUi.correctMsgs} /></div>
<div className="taller-correct-row">
<input
type="text"
id="tallerCorrectInput"
className="input"
placeholder="Indica el cambio…"
data-enter-act="tallerCorrectSend"
data-enter-stop
aria-label="Indica el cambio…"
                    />
<button type="button" className="btn btn-primary" onClick={() => callTaller('tallerCorrectSend')}>
Aplicar
                    </button>
</div>
</div>
</div>
</div>
<aside className="liq-proof">
<div className="atelier-field-label">Prueba</div>
<div id="tallerLivePreview" className="atelier-preview">
{tallerPreview ? <TallerPreview state={tallerPreview} /> : <p className="atelier-empty">Sin contenido</p>}
</div>
<div className="atelier-field-label u-mt16">Historial</div>
<div id="tallerHist" className="taller-hist">
<TallerHist list={histItems.length ? histItems : null} />
</div>
</aside>
</div>
</div>
</div>

{}
<div hidden id="tallerLangChecks">
{['auto', 'es', 'pt', 'it', 'en'].map((v) => (
          <label key={v} className="chk">
<input
type="radio"
name="tallerLang"
value={v}
checked={tLang === v}
onChange={(e) => setTallerSlice({ lang: e.target.value || 'auto' })}
            />
<span>{{ auto: 'Auto', es: 'ES', pt: 'PT', it: 'IT', en: 'EN' }[v as string]}</span>
</label>
        ))}
</div>
<div hidden id="tallerToneChecks">
{['profesional', 'premium', 'directo', 'cercano'].map((v) => (
          <label key={v} className="chk">
<input
type="radio"
name="tallerTone"
value={v}
checked={tTone === v}
onChange={(e) => setTallerSlice({ tone: e.target.value || 'profesional' })}
            />
<span>{{ profesional: 'Profesional', premium: 'Premium', directo: 'Directo', cercano: 'Cercano' }[v as string]}</span>
</label>
        ))}
</div>
<div id="dsPanel1" hidden></div>
<div id="dsPanel2" hidden></div>
<div id="dsPanel3" hidden></div>
<div id="dsSteps" hidden></div>
</section>
  );
}

import { useDsChipView, useTallerIcoView } from '../../store/slices/misc';
import { DsChip, IcoSlot } from '../sistema/misc';
function DsChipHost({ id }: { id: string }): React.JSX.Element {
  const d = dsChipState(useDsChipView());
  const ref = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    if (ref.current && d) {
      try {
dynStyles(ref.current);
      } catch {
        /* noop */
      }
    }
  }, [d]);
  return (
    <div id={id} hidden ref={ref}>
{d ? <DsChip d={d} /> : null}
</div>
  );
}
function TallerModelIcoHost(): React.JSX.Element {
  const v = useTallerIcoView() as { brand?: unknown } | null;
  const brand = v && typeof v.brand === 'string' ? v.brand : '';
  return (
    <span className="cascade-btn-ico" id="tallerModelIco">
{brand ? <IcoSlot name={brand} /> : null}
</span>
  );
}
import { useTallerPreviewView, useTallerBizView, useTallerCardView, useTallerFormView, useTallerToolsView, useTallerQrView } from '../../store/slices/misc';
import { syncTallerFromS } from '../../store/slices/taller';
import { dynStyles } from '../../lib/dom';
import { TallerPreview, AtTools, QrBox, TallerCard, TallerForm } from './genera';

import { dsChipState, tallerPreviewState, tallerBizState, tallerCardState, tallerFormState, tallerToolsState, tallerQrState } from './taller-hosts';

export {
showTallerPreview, showTallerBizOptions, showTallerCard, showTallerForm,
showAtTools, showQrOut, showQrPrev, readTallerFields,
tallerUpdateLivePreview, tallerOpenPreview, tallerRefreshToolsLive,
tallerMakeQr, tallerQrFromReview, tallerQrFromWa, tallerSaveHist,
tallerRenderHist, tallerLoadHist, tallerSetLang, tallerSetTone,
tallerSyncLangToneUI, tallerFillModels, tallerBindMenuOnce,
tallerUpdateModelBtn, tallerToggleModelMenu, tallerPickModel,
tallerFillBizSel, tallerSetBiz, tallerBizCardHtml, tallerFormHtml,
tallerFallback, tallerBuildAIPrompt, tallerAITimeout, tallerGenerate,
tallerRefineAI, tallerCorrectAppend, tallerCorrectSend, tallerCopyPlain,
tallerDownloadHTML, tallerBuildPrintableHtml, tallerExportPDF,
tallerMarkDelivered, tallerDownloadMenu, buildTaller, tallerExportApp,
tallerFillBizSelect, renderTaller, tallerBackToPick, tallerEnterMotor,
tallerToggleCatFilter,
} from './taller-hosts';
