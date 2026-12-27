
import { getProspectos, useProspectos, prospectoToBiz, removeProspectosSlice, type ProspectItem } from '../../store/slices/prospectos';
import { pushBizSlice } from '../../store/slices/biz';
import type { useRadar } from '../../store/slices/radar';
import { bizById } from '../intel/domain';
import { toast } from '../../lib/dom';
import { UiIcon } from '../sistema/ui-icons';
import { RadarTitle, RadarList, type OppBiz } from './radar';

export function srcLabelText(radar: { lastSrc?: unknown } | null | undefined, hasGoogle: boolean): string {
  try {
    const ls = radar && Array.isArray(radar.lastSrc) ? radar.lastSrc.map((x) => String(x)) : [];
    if (ls.length) {
      const name = (s: string): string => s === 'google' ? 'Google Places' : s === 'osm' ? 'OSM' : s === 'foursquare' ? 'Foursquare' : s === 'azuremaps' ? 'Azure Maps' : s === 'openmart' ? 'Openmart' : s === 'outscraper' ? 'Outscraper' : s;
      return 'Último: ' + ls.map(name).join(' + ');
    }
  } catch { /* cae al fallback */ }
  return hasGoogle ? 'Google Places + OSM' : 'OpenStreetMap';
}

export type RadarViewLike = ReturnType<typeof useRadar>;

export function radarResultItems(radar: RadarViewLike): OppBiz[] {
  const ids = (radar && (radar as { lastAdded?: unknown }).lastAdded) || [];
  if (!Array.isArray(ids) || !ids.length) return [];
  const dir = (radar as { resultsSortDir?: unknown }).resultsSortDir === 'asc' ? 'asc' : 'desc';
  
  const prosp = getProspectos();
  const items = ids.map((id) => bizById(id) || prosp.find((p) => p && p.id === id) || null).filter((x): x is NonNullable<ReturnType<typeof bizById>> => x != null);
  items.sort((a, b) => {
    const ra = (a as { reviews?: unknown }).reviews, rb = (b as { reviews?: unknown }).reviews;
    const na = typeof ra === 'number' ? ra : 0, nb = typeof rb === 'number' ? rb : 0;
    return dir === 'asc' ? na - nb : nb - na;
  });
  return items as OppBiz[];
}

export function RadarResultsCard({ items, dir }: { items: OppBiz[]; dir: 'asc' | 'desc' }): React.JSX.Element {
  
  const prosp = useProspectos();
  const pending = new Map<string, ProspectItem>();
  for (const it of items) {
    if (!it || !it.id) continue;
    const p = prosp.find((x) => x && x.id === it.id);
    if (p) pending.set(String(it.id), p);
  }
  const nPend = pending.size;
  const sendToCartera = (): void => {
    if (!nPend) return;
    let n = 0;
    for (const p of pending.values()) {
      pushBizSlice(prospectoToBiz(p));
      removeProspectosSlice([String(p.id)]);
      n++;
    }
    toast('A Cartera: ' + n + (n === 1 ? ' lead' : ' leads'), 'ok');
  };
  const promoteBtn = (
    <button type="button" className="btn btn-mini lead-btn" onClick={sendToCartera} disabled={!nPend} aria-label="Enviar los resultados pendientes del radar a Cartera">
      <UiIcon name="star" size={13} />{'Enviar a cartera' + (nPend ? ' · ' + nPend : '')}
    </button>
  );
  return (
    <>
<RadarTitle dir={dir} extra={promoteBtn} />
<div id="radarResultsList"><RadarList items={items} /></div>
</>
  );
}
