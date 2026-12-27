import { toast as _toastDirect, hms as _hmsDirect } from '../../lib/dom';
import { persist as _persistDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
export function _qs(sel: string): HTMLElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) : null;
  } catch {
    return null;
  }
}
export function _qsa(sel: string): HTMLElement[] {
  try {
    if (typeof document === 'undefined') return [];
    const out: HTMLElement[] = [];
document.querySelectorAll(sel).forEach((b) => out.push(b as HTMLElement));
    return out;
  } catch {
    return [];
  }
}
export function _toast(msg?: string, type?: string): void {
  try {
_toastDirect(msg, type);
  } catch {
    /* noop */
  }
}
export function _persist(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}
