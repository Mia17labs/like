const toolFilters = [
  { key: 'cat', label: 'Categoría', options: [['IA texto', 'IA texto'], ['IA media', 'IA media'], ['Datos negocio', 'Datos negocio'], ['Enriquecimiento', 'Enriquecimiento'], ['Mensajería/comercio', 'Mensajería'], ['Internas', 'Internas']] },
  { key: 'purpose', label: 'Uso', options: [['captar', 'Captar leads'], ['enriquecer', 'Enriquecer'], ['competencia', 'Competencia'], ['generar', 'Generar'], ['enviar', 'Enviar'], ['vender', 'Vender']] },
  { key: 'state', label: 'Estado', options: [['Conectada', 'Conectada'], ['Sin clave', 'Sin clave']] },
  { key: 'cost', label: 'Coste', options: [['Gratis', 'Gratis'], ['Freemium', 'Freemium'], ['PPU', 'PPU'], ['Suscripción', 'Suscripción']] },
] as const;

import { useEffect, useRef, useState } from 'react';
import { useView } from '../../store/slices/view';

import { useConn } from '../../store/slices/conn';
import { useAiKeys } from '../../store/slices/aiKeys';
import { TOOLS_META, toolState } from './toolsmeta';
import { callHelpToggle } from './help';

import { bindImgFallbacks } from '../../lib/img';

import { getBrandIcon, getBrandRecord } from './brands';

const PURPOSE_LABEL: Record<string, string> = { captar: 'Captar leads', enriquecer: 'Enriquecer', competencia: 'Competencia', generar: 'Generar', enviar: 'Enviar', vender: 'Vender' };

type Filters = { q: string; cat: string; purpose: string; cost: string; state: string };

interface _ToolRow { id?: string; name?: string; cat?: string; purpose?: string[]; cost?: string; what?: string; mods?: string[] }
export function toolMatches(t: _ToolRow, st: string, filters: Filters): boolean {
  if (filters.cat && t.cat !== filters.cat) return false;
  if (filters.purpose && (t.purpose || []).indexOf(filters.purpose) < 0) return false;
  if (filters.cost && t.cost !== filters.cost) return false;
  if (filters.state && st !== filters.state) return false;
  if (filters.q && filters.q.trim()) {
    const terms = filters.q.trim().toLowerCase().split(/\s+/);
    const hay: string = [t.name, t.cat, t.what, (t.mods || []).join(' '), (t.purpose || []).join(' ')].join(' ').toLowerCase();
    if (!terms.every((w) => hay.indexOf(w) >= 0)) return false;
  }
  return true;
}

function rankOf(st: string): number {
  return st === 'Conectada' ? 0 : st === 'N/D' ? 2 : 1;
}

export function ToolsView(): React.JSX.Element {
  const view = useView();
useConn();
useAiKeys();
  const [filters, setFilters] = useState<Filters>({ q: '', cat: '', purpose: '', cost: '', state: '' });
  const [openGuide, setOpenGuide] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const list = TOOLS_META.slice().sort((a, b) => {
    const sa: string = stateOf(a);
    const sb: string = stateOf(b);
    return rankOf(sa) - rankOf(sb) || a.name.localeCompare(b.name);
  });
  function stateOf(t: _ToolRow): string {
    try {
      return typeof toolState === 'function' ? toolState(t) : 'N/D';
    } catch {
      return 'N/D';
    }
  }
  function matches(t: _ToolRow, st: string): boolean {
    return toolMatches(t, st, filters);
  }
  const shown = list.filter((t) => matches(t, stateOf(t)));
useEffect(() => {

    if (gridRef.current) bindImgFallbacks(gridRef.current);
  });
  function logoFor(t: _ToolRow): React.JSX.Element | null {
    if (t.cat === 'Internas') {
      return <img className="ai-logo brand-icon tools-logo3" width={20} height={20} alt="MiaLike" loading="lazy" src="assets/branding/logo3-256.png?v=7" />;
    }

    {
      const rec = getBrandRecord(t.id);
      return (
        <img
className="ai-logo brand-icon"
width={20}
height={20}
alt={t.name}
loading="lazy"
data-img-fallback=""
data-brand={(rec && rec.key) || t.id}
          {...(rec && rec.domain ? { 'data-fav-domain': rec.domain } : {})}
src={getBrandIcon(t.id, { size: 40 })}
        />
      );
    }
    return null;
  }
  return (
    <section className={view === 'tools' ? 'view active' : 'view'} id="view-tools">
<div className="view-head">
<h2>
Herramientas{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="tools"
data-help-key="tools"
aria-label="Ayuda: Herramientas"
aria-expanded="false"
          >
?
          </button>
</h2>
</div>
<div className="tools-toolbar">
  <input type="search" id="toolsSearch" className="input" placeholder="Buscar herramienta, módulo o función…"
    aria-label="Buscar herramienta" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
  <div id="toolsFilters">
    {toolFilters.map(({ key, label, options }) => (
      <select key={key} aria-label={label} value={filters[key]} onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}>
        <option value="">{label}</option>
        {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select>
    ))}
  </div>
  <span id="toolsCount" aria-live="polite">{shown.length} / {list.length} herramientas</span>
</div>
<div id="toolsGrid" ref={gridRef}>
  <div className="tools-columns" aria-hidden="true">
    <span>Herramienta</span><span>Uso y módulos</span><span>Coste</span><span>Estado</span><span>Acciones</span>
  </div>
  {shown.length === 0 && <p className="empty">Ninguna herramienta coincide con los filtros.</p>}
  {shown.map((t) => {
    const st = stateOf(t);
    const expanded = openGuide === t.id;
    return (
      <div key={t.id} className="tools-card" data-tool-id={t.id}>
        <div className="tools-name">{logoFor(t)}<div><b>{t.name}</b><small>{t.cat}</small></div></div>
        <div className="tools-description">{t.what}
          <small>{[(t.purpose || []).map(p => PURPOSE_LABEL[p] || p).join(', '), (t.mods || []).slice(0, 4).join(', ')].filter(Boolean).join(' — ')}</small>
        </div>
        <span className="tools-cost">{t.cost}</span>
        <span className="tools-state">{st}</span>
        <div className="tools-actions">
          {t.connectId && <button type="button" data-act="showView" data-arg="connect">Ver en Connect</button>}
          <button type="button" aria-expanded={expanded} aria-controls={'toolGuide-' + t.id} onClick={() => setOpenGuide(expanded ? null : t.id)}>
            Guía <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
<div className="tool-guide" hidden={openGuide !== t.id} id={'toolGuide-' + t.id}>
<h4 className="card-title">{'Guía · ' + t.name}</h4>
<ul>
{[['Qué es', t.what], ['Cómo conectar', t.how], ['Dónde se usa', (t.mods || []).join(', ')], ['Coste/límites', t.cost]].map((row) => (
                    <li key={row[0]}><b>{row[0] + ': '}</b>{row[1] || '—'}</li>
                  ))}
</ul>
</div>
</div>
          );
        })}
</div>
</section>
  );
}

export function renderTools(): void {
}
