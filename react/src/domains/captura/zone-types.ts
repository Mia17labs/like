export interface SideItem {
cc: string;
flagHtml: string;
name: string;
n: number;
on: boolean;
}

export interface SideData {
recentN: number;
hitsN: number;
savedN: number;
anySrc: boolean;
activeCc: string;
countries: SideItem[];
}

export interface ZoneRow {
zval: string;
geo: string;
flagHtml: string;
name: string;
meta: string;
on: boolean;
act: 'pickZoneRow' | 'pickRadarZone';
}

export interface GeoRowData {
title: string;
sub: string;
connected: boolean;
act: string;
argsJson?: string;
argBool?: boolean;
brand: string;
}

export interface GeoPanelData {
rowsA: GeoRowData[];
rowsB: GeoRowData[];
}

export type ZoneBox =
  | { kind: 'src'; panel: GeoPanelData }
  | { kind: 'empty'; title: string; sub: string }
  | { kind: 'rows'; rows: ZoneRow[] }
  | { kind: 'searching'; label: string }
  | { kind: 'search-error'; message: string };
