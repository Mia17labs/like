import { safeCatch } from '../lib/utils';

type Loader = () => Promise<unknown>;

const postMountHooks = new Set<() => void>();
export function onPostMount(fn: () => void): void {
postMountHooks.add(fn);
}
const loaders: Record<string, Loader> = {};
export function registerViewLoader(name: string, load: Loader): void {
loaders[name] = load;
}

const mounted = new Set<string>();
export function isViewMounted(name: string): boolean {
  return mounted.has(name);
}

function waitCommit(name: string): Promise<boolean> {
  const id = 'view-' + name;
  return new Promise((resolve) => {
    let tries = 0;
    const tick = () => {
      try {
        if (document.getElementById(id)) {
resolve(true);
          return;
        }
      } catch {
        /* noop */
      }
tries++;
      if (tries > 120) {
resolve(false);
        return;
      }
setTimeout(tick, 50);
    };
tick();
  });
}
const subs = new Set<() => void>();
export function subscribeViews(fn: () => void): () => void {
subs.add(fn);
  return () => {
subs.delete(fn);
  };
}
function notify(): void {
subs.forEach((f) => {
    try {
f();
    } catch {
      /* noop */
    }
  });
}

export function unmountView(name?: string): boolean {
  if (!name || !mounted.has(name)) return false;
  try {
mounted.delete(name);
notify();
  } catch {
    /* noop */
  }
  return true;
}

export function mountView(name?: string): Promise<boolean> {
  if (!name || !loaders[name]) return Promise.resolve(false);
  if (mounted.has(name)) return Promise.resolve(true);
  return loaders[name]().then(
async (mod) => {
mounted.add(name);
notify();
      const painted = await waitCommit(name);
      if (!painted) {
        try {
safeCatch(undefined, 'viewmount:sin-nodos:' + name);
        } catch {
          /* noop */
        }
        return false;
      }

      try {
        const m = mod as { onViewMount?: unknown };
        if (m && typeof m.onViewMount === 'function') (m.onViewMount as () => void)();
      } catch {
        /* noop */
      }

      try {
postMountHooks.forEach((fn) => {
          try {
fn();
          } catch {
            /* noop por hook */
          }
        });
      } catch {
        /* noop */
      }
      return true;
    },
    (e) => {
      try {
safeCatch(e, 'viewmount:chunk:' + name);
      } catch {
        /* noop */
      }
      return false;
    },
  );
}
