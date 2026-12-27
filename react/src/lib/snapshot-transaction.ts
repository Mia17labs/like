import { S } from '../core/state';
import { syncAllSlicesFromS } from '../store/slices';

function copy<T>(v: T): T {
  if (Array.isArray(v)) return v.map(copy) as T;
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)])) as T;
  }
  return v;
}

syncAllSlicesFromS();
const pristine = copy(S);
export function freshSnapshotState(): typeof S {
  return copy(pristine);
}
export function beginSnapshotTransaction(reset = false): () => void {
  const before = copy(S);
  function replace(value: typeof S): void {
    for (const key of Object.keys(S)) delete S[key];
Object.assign(S, value);
syncAllSlicesFromS();
  }
  if (reset) replace(freshSnapshotState());
  return () => replace(before);
}
