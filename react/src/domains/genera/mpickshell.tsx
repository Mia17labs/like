export interface MpickWork {
id: string;
hint: string;
label: string;
}

export interface MpickShellData {
uid: string;
selected: string;
onlyReady: boolean;
cls: string;
label: string;
works: MpickWork[];
}

export interface MpickShellUi {
open: boolean;
q: string;
works: string[];
tiers: string[];
brands: string[];
selId: string;
label: string;
vistaWin: boolean;
count: string;
saved: boolean;
railFilled: boolean;
onSearch: (v: string) => void;
}

export function MpickShell({ d, inner, uiRootRef, uiDropRef, ui }: {
d: MpickShellData;
inner?: { chips?: React.ReactNode; brands?: React.ReactNode; list?: React.ReactNode };
uiRootRef?: React.Ref<HTMLDivElement>;
uiDropRef?: React.Ref<HTMLDivElement>;
ui?: MpickShellUi;
}): React.JSX.Element {
  const open = ui ? ui.open : false;
  const q = ui ? ui.q : '';
  const works = ui ? ui.works : [];
  const tiers = ui ? ui.tiers : [];
  const selId = ui ? ui.selId : '';
  const label = (ui && ui.label) || d.label;
  const vistaWin = ui ? ui.vistaWin : false;
  const count = ui ? ui.count : '';
  const saved = ui ? ui.saved : false;
  const railFilled = ui ? ui.railFilled : false;
  const onSearch = ui ? ui.onSearch : undefined;
  const workOn = (id: string) => (works.length ? works.indexOf(id) >= 0 : id === d.works[0]?.id);
  const tierOn = (t: string) => (tiers.length ? tiers.indexOf(t) >= 0 : t === 'all');
  return (
    <div ref={uiRootRef} className={d.cls + (open ? ' open' : '')} data-mpick={d.uid} data-value={selId || d.selected} data-onlyready={d.onlyReady ? '1' : '0'} data-tier="all" data-brand="" data-work="all">
<button type="button" className="mpick-btn" aria-haspopup="listbox">
<span className="mpick-label">{label}</span>
<span className="mpick-chev" aria-hidden="true">▾</span>
</button>
<div ref={uiDropRef} className="mpick-drop mpick-fan" role="listbox">
<div className="mpick-head">
<div className="mpick-head-row">
<div className="mpick-head-title">MiaLike — Agency</div>
{}
<button type="button" className={'mpick-vista-toggle' + (vistaWin ? ' on' : '')} data-mpick-vista title={vistaWin ? 'Cambiar a vista moderna fixeada' : 'Cambiar a vista clásica cascada'}>
{vistaWin ? 'Moderno' : 'Clásico'}
</button>
<button type="button" className="mpick-close" data-mpick-close title="Close" aria-label="Close">
✕
            </button>
</div>
<div className="mpick-search-wrap">
<svg className="mpick-search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
<circle cx="11" cy="11" r="7" />
<path d="M20 20l-3-3" />
</svg>
<input
type="search"
className="mpick-search"
placeholder="Search: claude, gemini, free, code, analysis…"
aria-label="Search: claude, gemini, free, code, analysis…"
autoComplete="off"
value={q}
onChange={(e) => {
                if (onSearch) onSearch((e.target as HTMLInputElement).value);
              }}
spellCheck={false}
            />
</div>
{inner?.chips ?? <div className="mpick-active-filters" data-mpick-active></div>}
<div className="mpick-work-row mpick-work-top">
{d.works.map((w) => (
              <button key={w.id} type="button" className={'mpick-work' + (workOn(w.id) ? ' on' : '')} data-work={w.id} title={w.hint}>
{w.label}
</button>
            ))}
</div>
<div className="mpick-seg mpick-tier-filters" role="tablist">
{['all', 'free', 'limited', 'cheap', 'puter'].map((t) => (
              <button key={t} type="button" className={'mpick-seg-btn' + (tierOn(t) ? ' on' : '')} data-tier={t}>
{t === 'all' ? 'Todos' : t === 'free' ? 'Free' : t === 'limited' ? 'Limited' : t === 'cheap' ? 'Cheap' : 'Puter'}
</button>
            ))}
</div>
</div>
<div className="mpick-agent-strip" data-mpick-agent title="Use free agent">
<div className="mpick-agent-ico"><img src="assets/icons/line/bolt.svg" width="18" height="18" alt="" /></div>
<div className="mpick-agent-txt">
<b>Agente gratis MiaLike</b>
<span>Puter Auto / OpenRouter free</span>
</div>
<button type="button" className="mpick-agent-btn" data-mpick-agent-go>
Use
          </button>
</div>
<div className="mpick-fan-body">
<aside className="mpick-rail">
{}
<div className="mpick-rail-label">{railFilled ? 'Proveedores' : 'Providers'}</div>
{inner?.brands ?? <div className="mpick-brands mpick-brand-filters"></div>}
</aside>
<div className="mpick-fan-main">
{inner?.list ?? <div className="mpick-list"></div>}
</div>
</div>
<div className="mpick-foot">
{}
<span className="mpick-count">{count}</span>
<div className="mpick-foot-actions">
{}
<button type="button" className={'mpick-save-pref' + (saved ? ' saved' : '')} data-mpick-save>
{saved ? 'Guardado' : 'Save preferences'}
</button>
</div>
</div>
</div>
</div>
  );
}
