import type { AppStateShape } from '../../store/types';
import { stageLabel } from '../sistema/stages';

export interface BizRow {
name?: string;
sector?: string;
city?: string;
country?: string;

rating?: number | null;
reviews?: number | null;
phone?: string;

dist?: number | null;
website?: string;
stage?: string;
source?: string;
}

function srcLabel(s?: string): string {
  return s === 'google' ? 'Google Places' : s === 'google-manual' ? 'Google Maps (manual)' : 'OpenStreetMap';
}

export function buildCsvRows(list: BizRow[], _state?: AppStateShape): string {
  const rows: (string | number | undefined | null)[][] = [['Nombre', 'Sector', 'Ciudad', 'Pais', 'Valoracion', 'Resenas', 'Telefono', 'Distancia_km', 'Web', 'Etapa', 'Fuente']];
list.forEach((b) => rows.push([b.name, b.sector, b.city, b.country, b.rating || '', b.reviews, b.phone || '', b.dist, (b.website || ''), stageLabel(b.stage), srcLabel(b.source)]));
  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
}

export function csvCell(v: unknown): string {
  const s = v == null ? '' : String(v);
  const risky = /^[=+\-@\t\r]/.test(s) && !(typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(s));
  return '"' + (risky ? "'" : '') + s.replace(/"/g, '""') + '"';
}
