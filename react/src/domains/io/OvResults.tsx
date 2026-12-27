import { osmSector } from '../captura/geotypes';

export interface OvEl {

tags?: Record<string, string | undefined>;
}

export type OvState =
  | { kind: 'querying' }
  | { kind: 'host'; host: string }
  | { kind: 'results'; els: OvEl[] }
  | { kind: 'error'; message: string };

function nm(el: OvEl): string {
  const t = el.tags || {};
  return t.name || t['name:es'] || t['name:it'] || 'Comercio';
}

function OvRow({ el }: { el: OvEl }): React.JSX.Element {
  return (
    <tr>
<td>
<b>{nm(el)}</b>
</td>
<td>{osmSector((el.tags || {}))}</td>
<td>
<span className="pill pill-alta">Sin web</span>
</td>
</tr>
  );
}

export function OvResults({ state }: { state: OvState }): React.JSX.Element {
  if (state.kind === 'querying') {
    return <p className="empty">Querying Overpass…</p>;
  }
  if (state.kind === 'host') {
    return <p className="empty">Consultando {state.host}…</p>;
  }
  if (state.kind === 'error') {
    return <p className="empty"><b>Error de conexión</b>{state.message}</p>;
  }
  if (!state.els.length) {
    return <p className="empty">Sin resultados en esta zona.</p>;
  }
  return (
    <div className="tbl-scroll" tabIndex={0} role="region" aria-label="Resultados de la zona">
<table className="tbl">
<thead>
<tr>
<th>Negocio</th>
<th>Tipo</th>
<th>Estado</th>
</tr>
</thead>
<tbody>
{state.els.slice(0, 60).map((el, i) => (
            <OvRow key={i} el={el} />
          ))}
</tbody>
</table>
</div>
  );
}
