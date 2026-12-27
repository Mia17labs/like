import { toast } from './dom';
import { safeCatch } from './utils';
let warned = false;

export function cacheSnapshot(key: string, value: string): boolean {
  try {
localStorage.setItem(key, value);
warned = false;
    return true;
  } catch (e) {
safeCatch(e, 'persist:cache');
    if (!warned) {
warned = true;
toast('No se pudo guardar la copia local. Conserva esta pestaña abierta y exporta un backup.', 'warn');
    }
    return false;
  }
}
