import { useEffect, useRef } from 'react';
import { safeSrc } from '../../lib/dom';
import { SkillIcon } from '../sistema/icons';
import { callTermArt } from './genera-dispatch';
import { ProtosView, type ProtosState } from './genera-protos';
import { svcClearFilters } from '../comercial/comercial';
import { copyChatArt } from '../io/io';

import { showMpickShell, resolveMpickShell } from './mpick';
import { onModelPick } from './mpick-models';
import { getWebMulti, setWebMultiSlice, syncWebMultiFromS } from '../../store/slices/websGen';
import { persistDebounced } from '../../lib/persist';
import { safeCatch } from '../../lib/utils';

export interface AtTool {
kind: 'qr' | 'wa' | 'none';
qr?: string;
url?: string;
waHref?: string;
waText?: string;
}

export function AtTools({ t }: { t: AtTool }): React.JSX.Element {
  if (t.kind === 'qr') {
    return (
      <div className="at-tool">
{}
<img src={safeSrc(t.qr) || undefined} width="120" height="120" alt="QR reseñas" />
<div>
<div className="atelier-field-label">QR reseñas</div>
<p className="mono small u-breakall">{t.url || ''}</p>
</div>
</div>
    );
  }
  if (t.kind === 'wa') {

    const waRaw = String(t.waHref || '')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
    const href = /^https?:\/\//i.test(waRaw.trim()) ? waRaw : '#';
    return (
      <div className="at-tool">
<img src={safeSrc(t.qr) || undefined} width="120" height="120" alt="QR WhatsApp" />
<div>
<div className="atelier-field-label">WhatsApp</div>
<p className="mono small u-breakall">
<a href={href} target="_blank" rel="noopener">{t.waText || ''}</a>
</p>
</div>
</div>
    );
  }
  return <></>;
}

export function MistralCurated({ okN, quotaN, total, raw, eu, items }: { okN: number; quotaN: number; total: number; raw: number; eu: boolean; items: string[] }): React.JSX.Element {
  return (
    <>
<b>{total}</b> chat (de {raw} en API) · {eu ? 'EU' : 'global'}
<br />
<span className="u-ok-tx">CUOTA OK: {okN}</span> · <span className="u-err-tx2">sin cuota: {quotaN}</span>
<br />
<span className="dim small">{items.join(' · ')}</span>
</>
  );
}

export interface SkillItem {
id: string;
name: string;
prompt: string;
on: boolean;
}

export function SkillsPanel({ list }: { list: SkillItem[] }): React.JSX.Element {
  return (
    <>
{list.map((s) => (
        <label key={s.id} className={'web-skill-item' + (s.on ? ' on' : '')}>
<input type="checkbox" data-skill-id={s.id} defaultChecked={s.on} data-change-act="toggleWebSkillId" data-arg-this />
<span>
<b>{s.name}</b>
<em>{(s.prompt || '').slice(0, 72)}{s.prompt && s.prompt.length > 72 ? '…' : ''}</em>
</span>
</label>
      ))}
</>
  );
}

export function MultiSlots({ count }: { count: number }): React.JSX.Element {
  const idxs: number[] = [];
  for (let i = 0; i < count; i++) idxs.push(i);
  return (
    <>
{idxs.map((i) => (
        <MultiSlotPicker key={i} index={i} />
      ))}
</>
  );
}

function MultiSlotPicker({ index }: { index: number }): React.JSX.Element {
  const uid = 'webMulti' + index;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  let cur = '';
  try {
    const wm = getWebMulti() || {};
cur = String((wm.models || [])[index] || '');
  } catch {
    /* sin slice: picker sin selección (igual que antes) */
  }
useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
showMpickShell(wrap, resolveMpickShell(uid, cur, true, { compact: true }));
onModelPick(uid, function (id: string) {

      try {
syncWebMultiFromS();
        const wcur = getWebMulti() || {};
        const models: unknown[] = Array.isArray(wcur.models) ? wcur.models.slice() : [];
models[index] = id || '';
setWebMultiSlice({ models });
      } catch (eM) {
safeCatch(eM, 'webs');
      }

persistDebounced();
    });
  }, [index, uid, cur]);
  return (
    <div className="web-multi-slot">
<label>
Model {index + 1}
{index < 2 ? ' *' : null}
</label>
<div id={uid + 'Wrap'} ref={wrapRef}></div>
<input type="hidden" id={uid} value="" />
</div>
  );
}

export function WebMultiSynthPicker(): React.JSX.Element {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  let cur = '';
  try {
cur = String((getWebMulti() || {}).synth || '');
  } catch {
    /* sin slice: picker sin selección (igual que antes) */
  }
useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
showMpickShell(wrap, resolveMpickShell('webMultiSynthPick', cur, true, { compact: true }));
onModelPick('webMultiSynthPick', function (id: string) {
setWebMultiSlice({ synth: id || '' });
persistDebounced();
    });
  }, [cur]);
  return (
    <>
<div id="webMultiSynthWrap" ref={wrapRef}></div>
<input type="hidden" id="webMultiSynth" defaultValue="" />
</>
  );
}

export interface WebDna {
company?: string;
model?: string;
skill?: string;
colors?: string[];
font?: string;
tone?: string;
tagline?: string;
}

function swColor(c: string): string {
  return String(c).replace(/[^#0-9a-fA-F]/g, '').slice(0, 9);
}

export function WebDnaView({ dna, protos }: { dna: WebDna; protos: ProtosState }): React.JSX.Element {
  return (
    <>
<div className="dna-wrap u-pad0-016">
<div className="dna-block u-gridcol-full">
<b>Generado con</b> <span className="dim">{(dna.company || '') + ' · ' + (dna.model || '')}</span>
{dna.skill ? (
            <span> <span className="skill-line">{dna.skill}</span></span>
          ) : null}
</div>
<div className="dna-block">
<b>Paleta</b>
<div className="swatches">
{(dna.colors || []).map((c, i) => (
              <i key={i} data-dyn={'background:' + swColor(c)}></i>
            ))}
</div>
</div>
<div className="dna-block">
<b>Tipografía</b>
<span className="dim">{dna.font}</span>
</div>
<div className="dna-block">
<b>Tono</b>
<span className="dim">{dna.tone}</span>
</div>
<div className="dna-block">
<b>Claim</b>
<span className="dim">{dna.tagline}</span>
</div>
</div>
<div className="proto-grid">
<ProtosView state={protos} />
</div>
</>
  );
}

export interface AttachFile {
isImg?: boolean;
isVid?: boolean;
isAud?: boolean;
name?: string;
}

export function AttachBar({ files }: { files: AttachFile[] }): React.JSX.Element {
  if (!files.length) return <></>;
  return (
    <>
{files.map((f, i) => {
        const kind = f.isImg ? 'Imagen' : f.isVid ? 'Vídeo' : f.isAud ? 'Audio' : 'Documento';
        return (
          <span key={i} className="term-attach-chip">
<span className="dim">{kind}</span> <span>{f.name}</span>
<button type="button" aria-label={`Quitar ${f.name || kind}`} data-arg={i} onClick={() => callTermArt('termRemoveFile', i)}>
×
            </button>
</span>
        );
      })}
</>
  );
}

export interface SkillDef {
id: string;
name: string;
desc: string;
icon: string;
on: boolean;
}

export function SkillsBar({ skills }: { skills: SkillDef[] }): React.JSX.Element {
  return (
    <>
{skills.map((s) => (
        <button key={s.id} type="button" className={'term-plus-skill' + (s.on ? ' on' : '')} data-skill={s.id} title={s.desc}>
<span className="term-plus-skill-ico"><SkillIcon name={s.icon} /></span>
<span className="term-plus-skill-body">
<b>{s.name}</b>
<em>{s.desc}</em>
</span>
<span className="term-plus-skill-check">{s.on ? '●' : ''}</span>
</button>
      ))}
</>
  );
}

export interface CostRow {
task: string;
model: string;
cost: string;
}

export function AiCost({ rows, total }: { rows: CostRow[]; total: string }): React.JSX.Element {
  return (
    <>
<div className="cost-row u-bdn">
<span className="dim u-fs105-lh14">ESCENARIO · precio de catálogo × 2.200 tokens/lead estimados. No es consumo medido: ninguna llamada reporta usage real.</span>
</div>
{rows.map((r, i) => (
        <div key={i} className="cost-row">
<span>
{r.task} · {r.model}
</span>
<b>{r.cost}</b>
</div>
      ))}
<div className="cost-row u-bdn-mt4">
<span>
<b className="u-txt">Total escenario / mes</b>
</span>
<b>${total}</b>
</div>
</>
  );
}

export function AiProvidersCta(): React.JSX.Element {
  return (
    <div className="ai-conn-cta u-emptycard">
<div className="u-ico-badge">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 2v4" />
<path d="M8 6a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 2v-2a4 4 0 0 0-4-4" />
<path d="M8 12v4a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4v-4" />
<path d="M9 20h6" />
</svg>
</div>
<b className="u-block-fs15-mb6">Claves y proveedores</b>
<p className="dim small u-m0014-lh145">
Gestiona Puter, OpenRouter, Orca, Gemini, Qwen, AWS y el resto en <b>Connections</b>.
      </p>
<button type="button" className="btn btn-primary" data-act="showView" data-arg="connect">
Ir a Connections
      </button>
</div>
  );
}

export function RoutingError(): React.JSX.Element {
  return <p className="empty">No se pudo cargar el enrutado. Revisa la consola.</p>;
}

export interface SvcChipF {
cat: string;
label: string;
count: number;
checked: boolean;
}

export function SvcFilters({ chips }: { chips: SvcChipF[] }): React.JSX.Element {
  return (
    <>
{chips.map((c, i) => (
        <label key={i} className="chk">
<input type="radio" name="svcCat" value={c.cat} data-svc-cat={c.cat} defaultChecked={c.checked} />
<span>
{c.label} <em>{c.count}</em>
</span>
</label>
      ))}
</>
  );
}

export interface SvcItem {
id: string;
name: string;
cat: string;
desc: string;
setup: string;
mrr: string;
on: boolean;
buildable: boolean;
}

export function SvcEmpty({ kind }: { kind: 'disabled' | 'filtered' }): React.JSX.Element {
  if (kind === 'disabled') {
    return <p className="empty">El administrador ha desactivado todos los servicios del catálogo.</p>;
  }
  return (
    <p className="empty">
Ningún servicio con estos filtros. <button type="button" className="btn btn-mini" onClick={() => svcClearFilters()}>Limpiar</button>
</p>
  );
}

export function AiProvidersError(): React.JSX.Element {
  return <p className="empty">Error al listar proveedores</p>;
}

export function WebDnaEmpty(): React.JSX.Element {
  return <p className="empty">Pulsa Analizar y generar para extraer el ADN visual del negocio.</p>;
}

export interface FileItem {
id: string;
safe: string;
ext: string;
title: string;
on: boolean;
}

export function FilesRail({ items }: { items: FileItem[] }): React.JSX.Element {
  if (!items.length) {
    return <p className="dim small u-pad10">Sin archivos en esta carpeta</p>;
  }
  return (
    <>
{items.map((a) => (
        <button key={a.id} type="button" className={'term-files-item' + (a.on ? ' on' : '')} data-art={a.safe} data-arg={a.safe} onClick={() => callTermArt('termSelectFile', a.safe)}>
<span className="term-files-ext">{a.ext}</span>
<span className="term-files-name">{(a.title || 'file').split(' · ')[0]}</span>
</button>
      ))}
</>
  );
}

export type FileBody =
  | { kind: 'empty-select' }
  | { kind: 'empty-content' }
  | { kind: 'code'; code: string; limit: number }
  | { kind: 'preview'; code: string; limit: number };

export function FileBodyView({ state }: { state: FileBody }): React.JSX.Element {
  if (state.kind === 'empty-select') {
    return <p className="term-files-empty">Selecciona un archivo para ver su contenido</p>;
  }
  if (state.kind === 'empty-content') {
    return <p className="term-files-empty">No hay contenido</p>;
  }
  const slice = state.code.slice(0, state.limit);
  const tail = state.code.length > state.limit ? '\n…' : '';
  if (state.kind === 'preview') {
    return (
      <>
<div className="term-files-preview">
<iframe sandbox="allow-scripts" srcDoc={state.code} />
</div>
<pre className="term-files-code">
{slice}
{tail ? tail : ''}
</pre>
</>
    );
  }
  return (
    <pre className="term-files-code">
{slice}
{tail ? tail : ''}
</pre>
  );
}

export function FileActs({ id, isHtml }: { id: string; isHtml: boolean }): React.JSX.Element {
  return (
    <>
<button type="button" className="btn btn-mini" data-arg={id} onClick={() => copyChatArt(id)}>
Copiar
      </button>
<button type="button" className="btn btn-mini btn-primary" data-arg={id} onClick={() => callTermArt('termDownloadArtifact', id)}>
↓ Descargar
      </button>
{isHtml ? (
        <button type="button" className="btn btn-mini" data-arg={id} onClick={() => callTermArt('openArtifactPreview', id)}>
Vista previa
        </button>
      ) : null}
</>
  );
}

export function ShopsFb(): React.JSX.Element {
  return (
    <>
<p>
<b>Store workspace open in managed window</b>
</p>
<p className="dim">Shopify/Woo block iframes. Use the workspace window (Expand to enlarge). Attach the storefront URL when ready.</p>
</>
  );
}
