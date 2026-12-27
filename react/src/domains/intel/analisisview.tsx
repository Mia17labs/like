import { useView } from '../../store/slices/view';
import { callHelpToggle } from '../sistema/help';

import { useBizOptionsView, useAnaResultsView } from '../../store/slices/misc';
import { BizOptions, type BizOption } from '../sistema/misc';

import { AnalisisEmpty, AnalisisResults, Dossier, type AnaDeep, type AnaService, type DossierBiz } from './intel';
function anaResultsContent(v: unknown): React.JSX.Element {
  if (v && typeof v === 'object') {
    const o = v as { kind?: unknown; empty?: unknown; deep?: unknown; services?: unknown; reportB?: unknown; b?: unknown };
    if (o.kind === 'results' && o.deep && typeof o.deep === 'object') {
      const services = Array.isArray(o.services) ? o.services.filter((s): s is AnaService => !!s && typeof s === 'object') : [];
      const reportB = (o.reportB && typeof o.reportB === 'object' ? o.reportB : null) as Parameters<typeof AnalisisResults>[0]['reportB'];
      return <AnalisisResults deep={o.deep as AnaDeep} services={services} reportB={reportB} />;
    }
    if (o.kind === 'dossier') {
      return <Dossier b={(o.b && typeof o.b === 'object' ? o.b : null) as DossierBiz | null} />;
    }
    if (o.kind === 'empty') {
      return <AnalisisEmpty kind={o.empty === 'legacy' ? 'legacy' : 'none'} />;
    }
  }

  return <AnalisisEmpty kind="none" />;
}
function bizOptsState(v: unknown): BizOption[] | null {
  if (!v || typeof v !== 'object') return null;
  const list = (v as { list?: unknown }).list;
  if (!Array.isArray(list)) return null;
  return list.filter((b): b is BizOption => !!b && typeof b === 'object');
}

export function AnalisisView(): React.JSX.Element {
  const view = useView();

  const bizOpts = bizOptsState(useBizOptionsView());

  const anaResults = anaResultsContent(useAnaResultsView());
  return (
    <section className={view === 'analisis' ? 'view active' : 'view'} id="view-analisis">
<div className="view-head">
<h2>
Deep business analysis · 360{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="analisis"
data-help-key="analisis"
aria-label="Ayuda: Análisis 360"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Cruza las señales del negocio con su huella en internet —web, ficha de Google, reseñas, redes sociales,
          SEO local y presión competitiva— para detectar debilidades reales y recomendar el mejor servicio posible,
          con su MRR esperado.
        </p>
</div>
<div className="head-actions ana-toolbar">
<div className="ana-toolbar-row">
<div className="prop-field u-m0-mw200-f1">
<label htmlFor="anaBiz">Negocio a analizar</label>
<select id="anaBiz" className="input u-w100-mw180">{bizOpts ? <BizOptions list={bizOpts} /> : null}</select>
</div>
<div className="prop-field u-m0-mw220-f12">
<label>Modelo IA (principal / unificador)</label>
<div id="anaAiModelWrap" className="u-minw200"></div>
<input type="hidden" id="anaAiModel" defaultValue="" />
</div>
<div className="prop-field u-m0-mw110">
<label htmlFor="anaModelCount">Nº modelos</label>
<select id="anaModelCount" className="input" data-change-act="setAnaModelCount" defaultValue="3">
<option value="1">1</option>
<option value="2">2</option>
<option value="3">3</option>
<option value="4">4</option>
<option value="5">5</option>
</select>
</div>
<label className="chk ana-unify-chk">
<input type="checkbox" id="anaUnify" data-change-act="toggleAnaUnify" /> Unificador
          </label>
<button type="button" className="btn btn-primary" id="btnAnaRun" data-act="runAnalisis">
<svg
className="ico"
width="14"
height="14"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="2"
strokeLinecap="round"
aria-hidden="true"
            >
<circle cx="11" cy="11" r="7" />
<path d="m21 21-4.3-4.3" />
</svg>{' '}
Lanzar análisis 360
          </button>
<button type="button" className="btn" id="btnAnaAI" data-act="anaAIReport">
<svg
className="ico"
width="14"
height="14"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="1.8"
strokeLinecap="round"
strokeLinejoin="round"
aria-hidden="true"
            >
<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
<path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
</svg>{' '}
Informe narrativo con IA
          </button>
<button
type="button"
className="btn"
data-act="showDossierAnalisisSel"
title="Expediente de inteligencia con fuentes reales, huecos y ángulo de venta"
          >
<svg
className="ico"
width="14"
height="14"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="1.8"
strokeLinecap="round"
strokeLinejoin="round"
aria-hidden="true"
            >
<path d="M4 6h5l2 3h9v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />
<path d="M4 6V4h6l2 2" />
</svg>{' '}
Dossier inteligencia
          </button>
</div>
<div id="anaMultiSlots" className="ana-multi-slots" hidden></div>
</div>
<p className="dim small u-m-618-maxw820">
<b>Cómo funciona:</b> el análisis combina los datos reales del lead (reseñas, valoración, teléfono, señales
        del Radar) con una exploración determinista de su huella digital (presencia en Instagram/TikTok/Facebook/YouTube,
        dominio candidato, ficha, SEO de zona). El resultado alimenta también al módulo Self-service, que puede aplicar
        el pack recomendado en lote. El informe con IA usa el modelo que elijas arriba (Qwen, Anthropic, OpenAI, Gemini,
        Bedrock…).
      </p>
<div id="anaResults">
{anaResults}
</div>
</section>
  );
}
