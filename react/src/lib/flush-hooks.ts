
const _hooks = new Set<() => void>();

export function registerFlushHook(fn: () => void): () => void {
  try {
    if (typeof fn === 'function') _hooks.add(fn);
  } catch { /* noop */ }
  return function () {
    try {
      _hooks.delete(fn);
    } catch { /* noop */ }
  };
}

export function runFlushHooks(): void {
  try {
    _hooks.forEach(function (fn) {
      try {
        fn();
      } catch { /* */ }
    });
  } catch { /* noop */ }
}
