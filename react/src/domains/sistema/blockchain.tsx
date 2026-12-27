import { useView } from '../../store/slices/view';

import { openHub } from './hubgateview';

function callOpenHub(): void {
  try {
    const f = openHub;
    if (typeof f === 'function') f();
  } catch {
    /* noop */
  }
}

export function BlockchainView(): React.JSX.Element {
  const view = useView();
  return (
    <section className={view === 'blockchain' ? 'view active' : 'view'} id="view-blockchain">
<div className="bc-soon">
<div className="bc-soon-ico" aria-hidden="true">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40">
<rect x="3" y="3" width="7" height="7" rx="1.5" />
<rect x="14" y="3" width="7" height="7" rx="1.5" />
<rect x="3" y="14" width="7" height="7" rx="1.5" />
<path d="M14 17.5h7M17.5 14v7" />
</svg>
</div>
<h2>
Blockchain <span className="chip">Stub · soon</span>
</h2>
<p className="bc-soon-badge">Coming soon</p>
<p className="dim">This space is reserved. When ready: payment wallets, networks and delivery seals.</p>
<button type="button" className="btn" onClick={() => callOpenHub()}>
← Back to Hub
        </button>
</div>
</section>
  );
}
