import { useEffect, useRef, useState } from 'react';
import { useScanUi } from '../../store/slices/scanUi';
import { useRadar, setRadarSlice } from '../../store/slices/radar';
import { dynStyles } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';
import { GOOGLE_TYPES, SECTORS, typeEs } from './geotypes';

export function ScanPanel(): React.JSX.Element {
  const scan = useScanUi();
  const barRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {
    if (barRef.current) {
      try {
dynStyles(barRef.current);
      } catch {
        /* noop */
      }
    }
  }, [scan.pct]);
  return (
    <>
<div className="radar-scan-actions">
<button type="button" className="btn btn-primary u-flex1" id="btnScan" disabled={scan.btnDis}>
{scan.btnText}
</button>
<button type="button" className="btn btn-danger" id="btnRadarStop" hidden={scan.stopHid} disabled={scan.stopDis} title="Stop scan">
Stop
        </button>
</div>

<div className={'radar-load' + (scan.loadOn ? ' active' : '')} id="radarLoadBox">
<div className="radar-load-top">
<span id="radarLoadTitle">{scan.title}</span>
<span className="mono" id="scanDone">
{scan.done}
</span>
</div>
<div className="scan-progress radar-load-bar" ref={barRef}>
<i id="scanBar" data-dyn={'width:' + scan.pct + '%'}></i>
</div>
<div className="dim small" id="radarLoadHint">
{scan.hint}
</div>
</div>
</>
  );
}
export function RadiusSlider(): React.JSX.Element {

  const [lab, setLab] = useState('5.0 km');
  return (
    <div className="prop-field u-m0">
<label htmlFor="radarRadius">
Radio · <span id="radiusLabel">{lab}</span>
</label>
<input type="range" className="range" id="radarRadius" min="1" max="50" step="0.5" defaultValue="5" onChange={(e) => {
        const v = parseFloat((e.target as HTMLInputElement).value);
setLab((isNaN(v) ? 5 : v).toFixed(1) + ' km');
      }} />
</div>
  );
}

export function SelectiveTypes(): React.JSX.Element {
  const selTypes = useRadar().selTypes;
  const marked: string[] = Array.isArray(selTypes) ? selTypes : [];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (open && inputRef.current) {
      try {
        inputRef.current.focus({ preventScroll: true });
      } catch {
        /* */
      }
    }
  }, [open]);
  const save = (next: string[]): void => {
setRadarSlice({ selTypes: next });
persistDebounced();
  };
  const toggle = (t: string): void => {
save(marked.indexOf(t) >= 0 ? marked.filter((x) => x !== t) : marked.concat([t]));
  };
  const toggleGroup = (id: string): void => {
    const g = SECTORS.filter((s) => s.id === id)[0];
    if (!g) return;
    const all = g.types.every((t) => marked.indexOf(t) >= 0);
save(all ? marked.filter((t) => g.types.indexOf(t) < 0) : marked.concat(g.types.filter((t) => marked.indexOf(t) < 0)));
  };
  const norm = (s: string): string => {
    try {
      return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    } catch {
      return s.toLowerCase();
    }
  };
  const qq = norm(q.trim());
  const match = (t: string): boolean => !qq || norm(t).indexOf(qq) >= 0 || norm(typeEs(t)).indexOf(qq) >= 0;
  const groups = SECTORS.map(s => ({ ...s, visible: s.types.filter(match) })).filter(s => s.visible.length);
  const btn = (
    <button
      type="button"
      id="selectiveBtn"
      className="sel-toggle"
      aria-expanded={open}
      aria-controls={open ? 'selectivePanel' : undefined}
      onClick={() => setOpen(!open)}
    >
      Selectivo{marked.length ? ' · ' + marked.length : ''}
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m3 6 5 5 5-5" /></svg>
    </button>
  );
  const panel = open ? (
    <div className="sel-panel" id="selectivePanel">
      <input
        type="search"
        className="input"
        id="selectiveFilter"
        ref={inputRef}
        placeholder="Filtrar tipos…"
        autoComplete="off"
        aria-label="Filtrar tipos"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (resultsRef.current) resultsRef.current.scrollTop = 0;
        }}
      />
      <div className="sel-results" ref={resultsRef}>
      {!groups.length && <p role="status">No hay tipos que coincidan.</p>}
      {groups.map((s) => {
        const n = s.types.filter((t) => marked.indexOf(t) >= 0).length;
        return (
          <div key={s.id} className="sel-group">
            <label className="sel-group-head">
              <input
                type="checkbox"
                checked={n === s.types.length}
                ref={el => { if (el) el.indeterminate = n > 0 && n < s.types.length; }}
                onChange={() => toggleGroup(s.id)}
              />
              <b>{s.label}</b>
              <span>{n}/{s.types.length}</span>
            </label>
            <div className="sel-list">
              {s.visible.map((t) => (
                <label key={t} className="sel-item" title={t}>
                  <input
                    type="checkbox"
                    checked={marked.indexOf(t) >= 0}
                    onChange={() => toggle(t)}
                  />
                  <span>{typeEs(t)}</span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
      </div>
    </div>
  ) : null;
  return (
    <div id="radarSelectiveRow" onKeyDown={e => {
      if (open && e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        e.currentTarget.querySelector('button')?.focus();
      }
    }}>
      <div id="depthModeRow">
        {btn}
        {marked.length > 0 && <button type="button" className="sel-clear" onClick={() => save([])}>Limpiar selección</button>}
      </div>
      {panel}
    </div>
  );
}
export function SectorSelect(): React.JSX.Element {
  const sectors = useRadar().sectors;
  const sel: string[] = Array.isArray(sectors) ? sectors : [];
  const val = sel.length ? sel[0] : 'auto';
  return (
    <div className="prop-field u-m0" id="radarSectorsRow">
      <label htmlFor="radarSectors">Sectores</label>
      <select
        id="radarSectors"
        className="input"
        value={val}
        onChange={(e) => {
          const v = e.target.value;
          setRadarSlice({ sectors: v === 'auto' ? [] : [v], selTypes: [] });
          persistDebounced();
        }}
      >
        <option value="auto">Automático (rotativo)</option>
        {SECTORS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label} · {s.types.length}
          </option>
        ))}
      </select>
    </div>
  );
}
export function DepthSlider(): React.JSX.Element {
  const r = useRadar();
  const depth = r.depth || 10;
  return (
    <div className="prop-field u-m0" id="radarDepthRow">
<label htmlFor="radarDepth">
Categorías · <span id="depthLabel">{depth}</span>
</label>
<input type="range" className="range" id="radarDepth" min="4" max={GOOGLE_TYPES.length} step="1" value={depth} onChange={(e) => {
        const v = parseInt((e.target as HTMLInputElement).value, 10);
        if (isNaN(v)) return;
setRadarSlice({ depth: v });
persistDebounced();
      }} />
</div>
  );
}
