export interface SmmProvider {
id: string;
name: string;
url: string;
key: boolean;
ok: boolean;
msg?: string;
}

export function SmmPanels({ list }: { list: SmmProvider[] }): React.JSX.Element {
  if (!list.length) {
    return <p className="empty">Ningún panel aún. Pulsa <b>+ Añadir</b>.</p>;
  }
  return (
    <>
{list.map((p) => (
        <div key={p.id} className="smmx-prov" data-id={p.id}>
<div className="smmx-prov-top">
<input className="input" id={'smmProvName_' + p.id} defaultValue={p.name || ''} placeholder="Nombre" aria-label="Nombre" />
<span className="smmx-prov-st" id={'smmProvSt_' + p.id}>
{p.msg ?? (p.ok ? 'Ready' : p.url ? 'Saved' : 'Empty')}
</span>
</div>
<input className="input" id={'smmProvUrl_' + p.id} defaultValue={p.url || ''} placeholder="https://panel…/api/v2" aria-label="URL del panel" />
<input
className="input"
type="password"
id={'smmProvKey_' + p.id}
defaultValue=""
placeholder={p.key ? 'API key saved · type to replace' : 'API key'}
aria-label="API key"
autoComplete="off"
          />
<div className="smmx-prov-actions">
<button type="button" className="btn btn-mini btn-primary" data-act="smmSaveProvider" data-arg={p.id}>
Guardar
            </button>
<button type="button" className="btn btn-mini" data-act="smmTestProvider" data-arg={p.id}>
Probar
            </button>
<button type="button" className="btn btn-mini" data-act="smmRemoveProvider" data-arg={p.id}>
Quitar
            </button>
</div>
</div>
      ))}
</>
  );
}

export function SmmTabs({ cats, filter }: { cats: string[]; filter: string }): React.JSX.Element {
  return (
    <>
{cats.map((pl) => {
        const label = pl === 'all' ? 'All' : pl;
        return (
          <button key={pl} type="button" className={'smmx-tab' + (filter === pl ? ' on' : '')} data-act="smmPlatFilter" data-arg={pl}>
<span>{label}</span>
</button>
        );
      })}
</>
  );
}

export interface SmmSvc {
id: string;
name: string;
category: string;
rate: number;
retail: number;
margin: number;
min?: string;
max?: string;
}

export function SmmCatalog({ list, empty }: { list: SmmSvc[]; empty: 'api' | 'filter' | null }): React.JSX.Element {
  if (empty === 'api') {
    return (
      <div className="empty smm-empty-api">
<b>No products yet</b>
<p>
Connect a PerfectPanel / JAP-style provider (URL + key), then <b>Test</b> or <b>Load services</b>. Catalog stays empty until the API returns real services.
        </p>
<button type="button" className="btn btn-primary" data-act="smmLoadServices">
Load services from API
        </button>
</div>
    );
  }
  if (empty === 'filter' || !list.length) {
    return <p className="empty">No services in this filter</p>;
  }
  return (
    <>
{list.map((s) => (
        <div key={s.id} className="smm-card">
<div className="smm-top">
<div className="smm-top-txt">
<b>{s.name}</b>
<em>{(s.category || '') + ' · #' + s.id}</em>
</div>
</div>
<div className="smm-nums">
<div>
<span>API rate</span>
<b>{s.rate}</b>
</div>
<div>
<span>Sell</span>
<b>{s.retail}</b>
</div>
<div>
<span>Margin</span>
<b>{s.margin}%</b>
</div>
</div>
{s.min || s.max ? (
            <div className="dim small">
Min {s.min} · Max {s.max}
</div>
          ) : null}
<div className="smm-row-edit">
<input type="number" className="input" step="0.01" min="0" defaultValue={s.retail} data-change-act="setSmmRetailFromEl" data-arg={s.id} data-change-value />
<span className="dim small">Sell price</span>
</div>
</div>
      ))}
</>
  );
}
