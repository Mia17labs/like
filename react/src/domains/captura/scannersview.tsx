const TABS: Array<{ tab: string; label: string }> = [
  { tab: 'gbp', label: 'Google listing' },
  { tab: 'contact', label: 'Contacto 30s' },
  { tab: 'repu', label: 'Reputation' },
  { tab: 'comp', label: 'Competencia' },
  { tab: 'nap', label: 'Datos NAP' },
  { tab: 'tech', label: 'Stack web' },
  { tab: 'firm', label: 'Empresa' },
  { tab: 'people', label: 'Personas' },
  { tab: 'email', label: 'Emails' },
];

import { useView } from '../../store/slices/view';

import { useScanners, setScannersSlice } from '../../store/slices/scanners';

import { runActiveScan } from './scan-run';
import { ScanKpis, ScanBox } from './scanners';
import { ScanxExplain } from '../sistema/misc';
import { callHelpToggle } from '../sistema/help';

export function ScannersView(): React.JSX.Element {
  const view = useView();
  const { tab, results, scope, status } = useScanners();
  const cur = tab || 'gbp';
  const res = results || [];
  return (
    <section className={view === 'scanners' ? 'view active' : 'view'} id="view-scanners">
<div className="scanx-shell">
<div className="scanx-head">
<div>
<h2>
Opportunity scanners{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="scanners"
data-help-key="scanners"
aria-label="Ayuda: Scanners"
aria-expanded="false"
              >
?
              </button>
</h2>
<p>
Cada resultado es un ángulo de venta: qué falla, por qué le duele al negocio y qué pack ofrecer. Las
              propuestas salen en el idioma del país del negocio.
            </p>
</div>
</div>

<div className="scanx-tabs">
{TABS.map((t) => (
            <button
key={t.tab}
type="button"
className={'scanx-tab' + (t.tab === cur ? ' on' : '')}
data-scan={t.tab}
onClick={() => setScannersSlice({ tab: t.tab })}
            >
{t.label}
</button>
          ))}
</div>

<div className="scanx-toolbar">
<select id="scanxScope" className="input u-maxw220" aria-label="Alcance del escaneo" value={scope || 'visible'} onChange={(e) => setScannersSlice({ scope: (e.target as HTMLSelectElement).value || 'visible' })}>
<option value="visible">Portfolio visible (filtro país)</option>
<option value="all">Full portfolio</option>
<option value="hot">Solo calientes (sin web + con contacto)</option>
</select>
<button type="button" className="btn btn-primary" onClick={() => runActiveScan()}>
Escanear ahora
          </button>
<button type="button" className="btn" data-act="showView" data-arg="servicios">
Ver packs sugeridos
          </button>
<span className="dim small" id="scanxStatus">
{status || 'Ready'}
</span>
</div>

<div className="scanx-legend card card-pad">
<div id="scanxExplain" className="scanx-explain"><ScanxExplain tab={cur} /></div>
</div>

<div className="scanx-kpis" id="scanxKpis"><ScanKpis res={res} /></div>
<div id="scanxResults" className="scanx-results"><ScanBox res={res} /></div>
</div>
</section>
  );
}
