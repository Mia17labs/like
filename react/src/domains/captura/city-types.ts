export interface CountryMeta {
flag?: string;
name?: string;
}

export interface SavedCity {
name?: string;
source?: string;
cc?: string;
}

export interface GeoRow {
source?: string;
country?: string;
cc?: string;
label?: string;
name?: string;
}

export type CityListState =
  | { kind: 'short'; any: boolean }
  | { kind: 'nosource' }
  | { kind: 'searching' }
  | { kind: 'noresults'; q: string }
  | { kind: 'rows'; rows: GeoRow[]; uid: string }
  | { kind: 'failed'; err: unknown };
