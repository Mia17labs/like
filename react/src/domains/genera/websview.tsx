import type { ActName } from '../../lib/actNames';
import { useEffect, useRef } from 'react';
import { useView } from '../../store/slices/view';
import { useBiz } from '../../store/slices/biz';
import { setProtoSelSlice, useProtoSel } from '../../store/slices/protoSel';
import { useRouting } from '../../store/slices/routing';
import { setWebGenModeSlice, useWebGenMode } from '../../store/slices/websGen';

import { useWebSkill, useWebMulti } from '../../store/slices/websGen';

import { setWebRepoUrlData } from './webs-multi';

import { setWebGenUiSlice, useWebGenUi } from '../../store/slices/webgenUi';

import { useWebsModal } from '../../store/slices/websModal';
import { useWebIdentityView, useWebProtosView } from '../../store/slices/misc';

import { firstReadyModelIdData } from './ai-base';
import { useWchatMsgsView, useWchatFilesView, useWebSkillsView, useWebMultiSlotsView } from '../../store/slices/misc';
import { sortByReal } from '../sistema/bizpred';
import { BizOptions } from '../sistema/misc';

import { callHelpToggle } from '../sistema/help';
import type { MpickShellData } from './mpickshell';
import { MpickShellDirect } from './mpick';
import { WgLine } from '../sistema/misc';
import { useWgTermView, useWgMultiView } from '../../store/slices/misc';
import { IdentityDna, type Dna } from '../sistema/misc';
import { WebDnaEmpty, ProtosView, WchatMsg, WchatStateView, WchatFiles, type ProtosState, type ProtoCardData, type WchatFile } from './genera';

import { wchatRows, wgRows } from './webs-core';
import type { WgRow } from './webs-core';
import { SkillsPanel, MultiSlots } from './genera';
import { WebMultiSynthPicker } from './genera-ai';
import { resolveAct } from '../../lib/events';
import { dynStyles } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';

const CHAT_SUGGS = [
'Genera una landing HTML completa mobile-first para este negocio|Landing HTML',
'Dark minimal editorial landing with strong CTA|Dark minimal',
'Restaurant landing with menu highlights and reservation CTA|Restaurant',
'Clinic professional landing trust + contact|Clinic',
];

const MULTI_COUNTS = ['2', '3', '4', '5', '6', '7', '8', '9', '10'];

function setWebGenModeVia(m: string): void {

setWebGenModeSlice(m);
  return;
}

export interface WebDna { company?: string; model?: string; skill?: string; colors?: string[]; font?: string; tone?: string; tagline?: string; city?: string; briefFromScore?: string }

function callWeb(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function persistNow(): void {

  try {
persistDebounced();
  } catch {
    /* noop */
  }
}

function webIdentityState(v: unknown): { kind: 'empty' } | { kind: 'dna'; dna: Dna } | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as { empty?: unknown; dna?: unknown };
  if (s.empty === true) return { kind: 'empty' };
  if (s.dna && typeof s.dna === 'object') return { kind: 'dna', dna: s.dna as Dna };
  return null;
}
function WebIdentityHost(): React.JSX.Element {
  const st = webIdentityState(useWebIdentityView());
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
  return (
    <div className="dna-wrap u-pad0" id="webIdentity" ref={ref}>
{!st ? <p className="empty">Press Analyze & generate to extract the visual DNA of the business.</p>
: st.kind === 'dna' ? <IdentityDna dna={st.dna} /> : <WebDnaEmpty />}
</div>
  );
}

function webProtosState(v: unknown): ProtosState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as Partial<ProtosState>;
  if (s.kind === 'none') return { kind: 'none' };
  if (s.kind === 'pending-pro') return { kind: 'pending-pro' };
  if (s.kind === 'pending-list' && Array.isArray(s.names) && typeof s.c1 === 'string' && typeof s.c2 === 'string') {
    return { kind: 'pending-list', names: s.names.filter((n): n is string => typeof n === 'string'), c1: s.c1, c2: s.c2 };
  }
  if (s.kind === 'cards' && typeof s.pro === 'boolean' && Array.isArray(s.cards)) {
    return { kind: 'cards', pro: s.pro, cards: s.cards.filter((c): c is ProtoCardData => !!c && typeof c === 'object') };
  }
  return null;
}
function WebProtosHost(): React.JSX.Element {
  const st = webProtosState(useWebProtosView());
  const ref = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    if (!ref.current || !st || (st.kind !== 'pending-list' && st.kind !== 'cards')) return;

    try {
dynStyles(ref.current);
    } catch {
      /* noop */
    }
  }, [st]);
  return (
    <div className="proto-grid" id="webProtos" ref={ref}>
{st ? <ProtosView state={st} /> : null}
</div>
  );
}

export function WebsView(): React.JSX.Element {
  const view = useView();
  const biz = useBiz();
  const protoSel = useProtoSel();
  const routing = useRouting();
  const webGenMode = useWebGenMode() || 'standard';

  const wgUi = useWebGenUi();

  const genBarRef = useRef<HTMLDivElement | null>(null);
  const multiBarRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {
    if (genBarRef.current) {
      try {
dynStyles(genBarRef.current);
      } catch {
        /* noop */
      }
    }
    if (multiBarRef.current) {
      try {
dynStyles(multiBarRef.current);
      } catch {
        /* noop */
      }
    }
  }, [wgUi.genPct, wgUi.multiPct, wgUi.panel, wgUi.multiPanel]);
  const stopMain = wgUi.stop === 'main' || wgUi.stop === 'both';
  const stopMulti = wgUi.stop === 'multi' || wgUi.stop === 'both';

  const wsSkill = useWebSkill() || {};
  const wsIds = Array.isArray(wsSkill.ids) ? wsSkill.ids : [];
  const wsHasBrief = !!(wsSkill.brief && String(wsSkill.brief).trim());

  const websPreview = useWebsModal().preview;
useEffect(() => {
    if (!websPreview.show) return;
    try {
      const card = document.getElementById('webChatPreviewCard');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {
      /* noop */
    }
  }, [websPreview.show]);

  const wgBriefOpen = useWebGenUi().briefOpen;
  const wgScoreBadge = useWebGenUi().scoreBadge;
  const wmMulti = useWebMulti() || {};
  const wmCount = typeof wmMulti.count === 'number' ? wmMulti.count : 4;
  const wmModels = Array.isArray(wmMulti.models) ? wmMulti.models : [];
  const wmReady = wmModels.slice(0, wmCount).filter(Boolean).length;

  const wsBrief = (wsSkill.brief && String(wsSkill.brief)) || '';
useEffect(() => {

    if (!wgBriefOpen) return;
    try {
      const ta = document.getElementById('webBriefText') as HTMLTextAreaElement | null;
      if (ta) {
        if (!ta.value) ta.value = wsBrief;
ta.focus();
      }
    } catch {
      /* noop */
    }
  }, [wgBriefOpen, wsBrief]);
  const bizOpts = sortByReal(biz).map((b) => ({ id: b.id, name: b.name, reviews: b.reviews || 0 }));
  const onBiz = (v: string) => {
    if (!v) return;
setProtoSelSlice(v);
persistNow();
  };
  const curModel = firstReadyModelIdData((routing && routing['Prototipos web']) || 'puter-auto');
  let mpickData: MpickShellData | null = null;
  try {

    const f = resolveAct('resolveMpickShell');
    if (f) mpickData = f('webAi', curModel, true, { compact: true }) as MpickShellData;
  } catch {
mpickData = null;
  }
  return (
    <section className={view === 'webs' ? 'view active' : 'view'} id="view-webs">
<div className="view-head">
<h2>
Web generator{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="webs"
data-help-key="webs"
aria-label="Ayuda: Web Generator"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Primero se analiza la identidad del negocio —paleta, tipografía, tono— y después se componen tres prototipos
          con ese ADN visual. Elige qué modelo de IA hace el trabajo: cambia el resultado y el coste, no el proceso.
        </p>
</div>
<div className="web-suite-tabs">
<button type="button" className={'web-suite-tab' + (webGenMode === 'standard' ? ' on' : '')} data-arg="standard" onClick={() => setWebGenModeVia('standard')}>
Webs
        </button>
<button type="button" className={'web-suite-tab' + (webGenMode === 'pro' ? ' on' : '')} data-arg="pro" onClick={() => setWebGenModeVia('pro')}>
Web PRO
        </button>
<button type="button" className="web-suite-tab" data-act="showView" data-arg="webbook">
Booking
        </button>
<button type="button" className="web-suite-tab" data-act="showView" data-arg="shops">
Stores
        </button>
</div>

<div id="webGenModeStandard" hidden={webGenMode !== 'standard'}>
<div className="card card-pad u-mb16">
<div className="model-pick">
<div className="prop-field">
<label htmlFor="webBiz">Business</label>
<select
id="webBiz"
className="input"
data-change-act="onWebBizChange"
value={protoSel || ''}
onChange={(e) => onBiz(e.target.value)}
              >
<BizOptions list={bizOpts} />
</select>
</div>
<div className="prop-field u-minw260">
<label>Modelo de IA · busca por nombre</label>
<div id="webAiModelWrap">{mpickData ? <MpickShellDirect key={mpickData.selected} uid="webAi" d={mpickData} /> : null}</div>
<input type="hidden" id="webAiModel" value={curModel} readOnly />
</div>
<div className="prop-field web-skill-brief-row u-mw280-rel-f1">
<label>Skills · Agent.md</label>
<div className="web-skill-brief-inner">
<button
type="button"
className="btn input web-skill-toggle"
id="webSkillToggle"
onClick={() => callWeb('toggleWebSkillPanel', 'std')}
                >
Skills ({wsIds.length}) ▾
                </button>
<button
type="button"
className={'btn web-brief-btn' + (wsHasBrief ? ' on' : '')}
id="webBriefBtn"
data-arg="std" onClick={() => callWeb('toggleWebBrief', 'std')}
data-stop
title="Agent.md para los modelos"
                >
Agent.md
                </button>
</div>
<WebSkillPanelHost />
</div>
<div className="prop-field web-repo-field u-minw200-hid" id="webRepoField">
<label htmlFor="webRepoUrl">Repo / design URL</label>
<input
type="url"
id="webRepoUrl"
className="input"
placeholder="https://github.com/… or styleguide"
value={(wsSkill.repoUrl && String(wsSkill.repoUrl)) || ''}
onChange={(e) => setWebRepoUrlData((e.target as HTMLInputElement).value)}
aria-label="https://github.com/… or styleguide"
              />
</div>
<button type="button" className="btn btn-primary" id="btnAnalyze" data-act="analyzeWeb" disabled={wgUi.analyzeBusy}>
{wgUi.analyzeBusy ? 'Generando…' : 'Analizar y generar'}
</button>
<button type="button" className="btn" onClick={() => callWeb('importScoreToWeb')}>
Importar análisis Score
            </button>
<span className="pill pill-alta" id="webScoreImportBadge" hidden={!wgScoreBadge}>
{wgScoreBadge || 'Score importado'}
</span>
<button type="button" className="btn btn-danger" id="btnWebGenStop" onClick={() => callWeb('webGenStop')} hidden={!stopMain}>
Parar
            </button>
</div>
<WebIdentityHost />
</div>
<div id="webGenPanel" ref={genBarRef} className="web-gen-panel" hidden={!wgUi.panel} aria-live="polite">
<div className="web-gen-head">
<span className="web-gen-title">● Generando prototipos</span>
<span className="web-gen-pct" id="webGenPct">
{wgUi.genPct + '%'}
</span>
</div>
<div className="web-gen-bar">
<i id="webGenBar" className="u-w0" data-dyn={'width:' + wgUi.genPct + '%'}></i>
</div>
<WebGenTermHost />
</div>
</div>

<div id="webGenModePro" hidden={webGenMode !== 'pro'}>
<div className="card card-pad u-mb16" id="webMultiPanel">
<div className="card-title">Web PRO · Multi-models</div>
<div className="card-sub">Elige cuántos modelos (2–10). Cada uno aporta un borrador; el unificador fusiona en un único prototipo.</div>
<div className="web-pro-toolbar u-frow12e-m1012">
<div className="prop-field u-minw200">
<label htmlFor="webBizPro">Business</label>
<select
id="webBizPro"
className="input"
data-change-act="onWebBizProChange"
value={protoSel || ''}
onChange={(e) => onBiz(e.target.value)}
              >
<BizOptions list={bizOpts} />
</select>
</div>

<div className="prop-field u-minw140">
<label htmlFor="webMultiCount">Nº modelos</label>
<select id="webMultiCount" className="input" value={String(wmCount)} onChange={(e) => callWeb('setWebMultiCount', (e.target as HTMLSelectElement).value)}>
{MULTI_COUNTS.map((c) => (
                  <option key={c} value={c}>
{c} modelos
                  </option>
                ))}
</select>
</div>
<div className="prop-field web-skill-brief-row u-mw280-rel-f1">
<label>Skills · Agent.md</label>
<div className="web-skill-brief-inner">
<button
type="button"
className="btn input web-skill-toggle"
id="webProSkillToggle"
onClick={() => callWeb('toggleWebSkillPanel', 'pro')}
                >
Skills ({wsIds.length}) ▾
                </button>
<button
type="button"
className={'btn web-brief-btn' + (wsHasBrief ? ' on' : '')}
id="webProBriefBtn"
data-arg="pro" onClick={() => callWeb('toggleWebBrief', 'pro')}
data-stop
title="Agent.md para los modelos"
                >
Agent.md
                </button>
</div>
<div className="web-skill-panel" id="webProSkillPanel" hidden={wgUi.skillPanel !== 'pro'}></div>
</div>
<div className="prop-field u-minw220" id="webProRepoField">
<label htmlFor="webProRepoUrl">Repo / design URL</label>
<input
type="url"
id="webProRepoUrl"
className="input"
placeholder="https://github.com/… or styleguide"
value={(wsSkill.repoUrl && String(wsSkill.repoUrl)) || ''}
onChange={(e) => setWebRepoUrlData((e.target as HTMLInputElement).value)}
aria-label="https://github.com/… or styleguide"
              />
</div>
</div>
<WebMultiSlotsHost />
<div className="web-multi-synth card-pad u-mt14-infocard" id="webMultiSynthBox">
<div className="u-frow10e">
<div className="u-flex1-mw220">
<label className="dim small u-block-mb6">Unificador · elige quién fusiona los borradores</label>
<WebMultiSynthPicker />
</div>
</div>
<p className="dim small u-m800">Si no eliges unificador, se usa el Model 1. Si no eliges unificador, se usa el Model 1.</p>
</div>
<div className="u-frow8-mt12c">
<button type="button" className="btn btn-primary" onClick={() => callWeb('webMultiGenerate')}>
Generar 1 prototipo unificado
            </button>
<button type="button" className="btn" onClick={() => callWeb('importScoreToWeb')}>
Importar análisis Score
            </button>
<span className="pill pill-alta" id="webProScoreImportBadge" hidden={!wgScoreBadge}>
{wgScoreBadge || 'Score importado'}
</span>
<button type="button" className="btn btn-danger" id="btnWebMultiStop" onClick={() => callWeb('webGenStop')} hidden={!stopMulti}>
Parar
            </button>
<span className="dim small" id="webMultiStatus">
{wmReady < 2 ? ('Selecciona al menos 2 de ' + wmCount) : (wmReady + ' / ' + wmCount + ' modelos listos')}
</span>
</div>
<div id="webMultiGenPanel" ref={multiBarRef} className="web-gen-panel u-mt12" hidden={!wgUi.multiPanel} aria-live="polite">
<div className="web-gen-head">
<span className="web-gen-title">● Multi-models running</span>
<span className="web-gen-pct" id="webMultiPct">
{wgUi.multiPct + '%'}
</span>
</div>
<div className="web-gen-bar">
<i id="webMultiBar" className="u-w0" data-dyn={'width:' + wgUi.multiPct + '%'}></i>
</div>
<WebMultiTermHost />
</div>
</div>
</div>

<WebProtosHost />

<div className={'web-chatbox-wrap' + (websPreview.show ? ' has-preview' : '')}>
<div className="card card-pad web-chatbox-card web-mkt-chat" id="webChatboxCard">
<div className="web-chatbox-title-row">
<div>
<div className="card-title u-m0">MiaLike Chat · Marketing</div>
<div className="card-sub u-m400b">Mini chat agency · mismo motor que AI Chat (skills, cartera, adjuntos, modelos)</div>
</div>
<div className="u-row">
<button type="button" className="btn btn-mini btn-primary" title="Abrir chat completo" onClick={() => callWeb('openWebInMarketingChat')}>
↗ Pantalla completa
              </button>
<button type="button" className="btn btn-mini" id="btnWebChatMaximize" title="Maximizar" aria-label="Maximizar" onClick={() => callWeb('webChatMaximize')}>
⛶
              </button>
</div>
</div>
<div className="web-mkt-meta">
<span className="chip">agency</span>
<span className="chip" id="webMktProjectChip">
proyecto · webs
            </span>
<span className="dim small" id="webMktBizChip">
elige negocio arriba
            </span>
</div>
<WchatMsgsHost />
<div className="web-chatbox-suggestions">
{CHAT_SUGGS.map((s) => {
              const [arg, label] = s.split('|');
              return (
                <button key={label} type="button" className="wchat-sugg" data-arg={arg} onClick={() => callWeb('webChatSuggest', arg)}>
{label}
</button>
              );
            })}
</div>
<WchatFilesHost />
<div className="web-mkt-composer">
<textarea
id="webChatInput"
className="claude-input web-mkt-input"
rows={2}
placeholder="Mensaje · Marketing / webs…"
autoComplete="off"
spellCheck="false"
aria-label="Mensaje · Marketing / webs…"
            ></textarea>
<div className="web-mkt-bar">
<button type="button" className="claude-plus" title="Adjuntar" aria-label="Adjuntar" onClick={() => callWeb('webMktPickFile')}>
+
              </button>
<input
type="file"
id="webMktFileInput"
accept="image/*,.png,.jpg,.jpeg,.webp,.gif"
multiple
hidden
data-change-act="webMktOnFiles"
              />
<div id="webChatModelWrap" className="u-mw180-240"></div>
<input type="hidden" id="webChatModel" defaultValue="" />
<button type="button" className="btn btn-primary" id="btnWebChat" data-act="runWebChat">
Enviar
              </button>
</div>
</div>
</div>
<div className="card web-chatbox-preview" id="webChatPreviewCard" hidden={!websPreview.show}>
<div className="web-chat-preview-head">
<div className="browser-dots">
<i></i>
<i></i>
<i></i>
</div>
<span className="web-chat-preview-url">preview.mialike.com</span>
<button type="button" className="btn btn-mini" id="btnWebChatFullscreen" title="Pantalla completa">
⛶ Pantalla completa
            </button>
</div>
<iframe className="web-chat-iframe" id="webChatIframe" sandbox="allow-scripts" srcDoc={websPreview.html || undefined}></iframe>
<div className="web-chat-preview-foot">
<button type="button" className="btn btn-mini btn-primary" id="btnWebChatUseProp">
Usar en propuesta →
            </button>
<button type="button" className="btn btn-mini" id="btnWebChatDownloadHtml" data-act="downloadWebChatHtml">
Descargar web
            </button>
<button type="button" className="btn btn-mini" id="btnWebChatCopyHtml">
Copiar HTML
            </button>
<button type="button" className="btn btn-mini" id="btnWebChatRefine">
↩ Refinar con prompt
            </button>
<span className="dim small" id="webChatModelUsed">{websPreview.label}</span>
</div>
</div>
</div>

<div id="webBriefModal" className={'web-brief-modal' + (wgBriefOpen ? ' open' : '')} hidden={!wgBriefOpen} aria-hidden={wgBriefOpen ? 'false' : 'true'}>
<div className="web-brief-dialog card card-pad">
<div className="web-brief-head">
<b>Brief para modelos</b>
<span className="dim small">Se guarda como instrucciones .md y se envía antes de generar</span>
</div>
<textarea
id="webBriefText"
className="input web-brief-ta"
rows={12}
placeholder="# Brief&#10;&#10;- Objetivo&#10;- Tono&#10;- Secciones obligatorias&#10;- Lo que NO quieres"
aria-label="# Brief&#10;&#10;- Objetivo&#10;- Tono&#10;- Secciones obligatorias&#10;- Lo que NO quieres"
          ></textarea>
<div className="web-brief-upload u-mt10-frow8c">
<label className="btn btn-mini u-cursor-ptr-m0">
Subir .md
              <input
type="file"
id="webBriefFile"
accept=".md,.txt,text/markdown,text/plain"
multiple
hidden
data-change-act="loadWebBriefFile"
              />
</label>
<span className="dim small" id="webBriefFileName">
{wgUi.briefNames || 'Sin archivo'}
</span>
</div>
<div className="u-row-mt10">
<button type="button" className="btn btn-primary" data-act="saveWebBrief">
Guardar brief
            </button>
<button type="button" className="btn btn-mini" data-act="clearWebBrief">
Limpiar
            </button>
<button type="button" className="btn" data-arg="close" onClick={() => callWeb('toggleWebBrief', 'close')}>
Cerrar
            </button>
</div>
</div>
</div>
</section>
  );
}

function WgTermHost({ id, rows }: { id: string; rows: WgRow[] }): React.JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    const t = ref.current;
    if (t) t.scrollTop = t.scrollHeight;

    if (t) {
      try {
dynStyles(t);
      } catch {
        /* noop */
      }
    }
  }, [rows]);
  const cls = 'web-gen-term';
  return (
    <div className={cls} id={id} ref={ref}>
{rows.map((r, i) => (
        <div key={i} className={r.cls || undefined}>
{r.backup ? (
            <>
<button type="button" className="btn btn-mini btn-primary web-backup-btn" data-act="webProOpenBackupPicker" data-arg={r.backup.slot} data-failed-model={r.backup.failed}>Elegir modelo de refuerzo</button>
<button type="button" className="btn btn-mini web-backup-btn u-ml6" data-act="webProBackupModel" data-arg={r.backup.slot}>Reintentar slot</button>
<span className="dim small" data-dyn="margin-left:8px">Abre el menú, elige modelo y pulsa Reintentar</span>
</>
          ) : (
            <WgLine ts={r.time} msg={r.msg} />
          )}
</div>
      ))}
</div>
  );
}
function WebGenTermHost(): React.JSX.Element {
  return <WgTermHost id="webGenTerm" rows={wgRows(useWgTermView())} />;
}
function WebMultiTermHost(): React.JSX.Element {
  return <WgTermHost id="webMultiTerm" rows={wgRows(useWgMultiView())} />;
}

function WchatMsgsHost(): React.JSX.Element {
  const msgs = wchatRows(useWchatMsgsView());
  const boxRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    const b = boxRef.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [msgs]);
  return (
    <div className="web-chatbox-msgs claude-scroll" id="webChatMsgs" ref={boxRef}>
{!msgs.length ? (
        <div className="wchat-empty wchat-empty-ia" id="webMktWelcome">
<div className="chat-ia-mark">
<img src="assets/branding/logo3-256.png?v=7" alt="MiaLike" width="56" height="56" loading="lazy" decoding="async" />
</div>
<p>
<b>¿Qué web construimos?</b>
<br />
Mismo pipeline Marketing: describe, adjunta refs o pide HTML completo.
          </p>
</div>
      ) : null}
{msgs.map((m) => (
        <div key={m.id} className={'wchat-msg ' + m.role}>
{m.state ? <WchatStateView state={m.state} /> : <WchatMsg label={m.label} loading={m.loading} content={m.content} />}
</div>
      ))}
</div>
  );
}

function wchatFilesState(v: unknown): { hidden: boolean; files: WchatFile[] } | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as { hidden?: unknown; files?: unknown };
  const files = Array.isArray(s.files)
? s.files.filter((f): f is WchatFile => !!f && typeof f === 'object').map((f) => ({ name: String((f as { name?: unknown }).name ?? ''), idx: typeof (f as { idx?: unknown }).idx === 'number' ? (f as { idx: number }).idx : 0 }))
: [];
  return { hidden: s.hidden === true, files };
}
function WchatFilesHost(): React.JSX.Element {
  const st = wchatFilesState(useWchatFilesView());
  const hidden = !st || st.hidden;
  return (
    <div id="webMktAttachBar" className="term-attach-bar" hidden={hidden}>
{st ? <WchatFiles files={st.files} /> : null}
</div>
  );
}
function webSkillsState(v: unknown): { id: string; name: string; prompt: string; on: boolean }[] | null {
  if (!v || typeof v !== 'object') return null;
  const list = (v as { list?: unknown }).list;
  if (!Array.isArray(list)) return null;
  return list.filter((s): s is { id: string; name: string; prompt: string; on: boolean } => !!s && typeof s === 'object').map((s) => {
    const r = s as { id?: unknown; name?: unknown; prompt?: unknown; on?: unknown };
    return { id: String(r.id ?? ''), name: String(r.name ?? ''), prompt: String(r.prompt ?? ''), on: r.on === true };
  });
}
function WebSkillPanelHost(): React.JSX.Element {
  const list = webSkillsState(useWebSkillsView());

  const panel = useWebGenUi().skillPanel;
  const open = panel === 'std';

useEffect(() => {
    if (!panel) return undefined;
    const onDocClick = (e: Event): void => {
      try {
        const t = e.target as Element | null;
        if (!t || !t.closest) return;
        if (t.closest('#webSkillPanel,#webProSkillPanel,#webSkillToggle,#webProSkillToggle')) return;
setWebGenUiSlice({ skillPanel: null });
      } catch { /* noop */ }
    };
    const onKey = (e: KeyboardEvent): void => {
      try {
        if (e.key === 'Escape') setWebGenUiSlice({ skillPanel: null });
      } catch { /* noop */ }
    };
document.addEventListener('click', onDocClick, false);
document.addEventListener('keydown', onKey, false);
    return () => {
document.removeEventListener('click', onDocClick, false);
document.removeEventListener('keydown', onKey, false);
    };
  }, [panel]);
  return (
    <div className="web-skill-panel" id="webSkillPanel" hidden={!open}>
{list ? <SkillsPanel list={list} /> : null}
</div>
  );
}
function WebMultiSlotsHost(): React.JSX.Element {
  const v = useWebMultiSlotsView() as { count?: unknown } | null;
  const n = v && typeof v.count === 'number' ? Math.max(2, Math.min(10, Math.round(v.count))) : 0;
  return (
    <div className="web-multi-slots" id="webMultiSlots">
{n >= 2 ? <MultiSlots count={n} /> : null}
</div>
  );
}

export * from './webs-core';
export * from './webs-lab';
