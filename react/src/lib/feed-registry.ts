

export type StopFn = () => void;

const _stops = new Set<StopFn>();

export function registerFeed(stop: StopFn): StopFn {
  try {
    if (typeof stop === 'function') _stops.add(stop);
  } catch { /* noop */ }
  return stop;
}

export function unregisterFeed(stop: StopFn): void {
  try {
    _stops.delete(stop);
  } catch { /* noop */ }
}

export function stopAllFeeds(): number {
  let n = 0;
  try {
    const all = Array.from(_stops);
    _stops.clear();
    for (const s of all) {
      try {
        s();
        n++;
      } catch { /* */ }
    }
  } catch { /* noop */ }
  return n;
}

export function __resetFeedsForTests(): void {
  try {
    _stops.clear();
  } catch { /* noop */ }
}
