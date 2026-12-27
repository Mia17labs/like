import { S } from '../core/state';

import { setPersistLoaded } from '../lib/persist';
type Seed = Record<string, unknown>;
function realS(): Record<string, unknown> {
  return S as unknown as Record<string, unknown>;
}
export function seedS(seed: Seed): void {
  const t = realS();
  for (const k of Object.keys(t)) delete t[k];
Object.assign(t, seed);
setPersistLoaded();
}
export function seedSField(key: string, value: unknown): void {
realS()[key] = value;
setPersistLoaded();
}
