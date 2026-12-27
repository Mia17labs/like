import type { ActName } from '../../lib/actNames';
import { registerAct, removeSelf, resolveAct } from '../../lib/events';
import { goProposalFor } from '../comercial/comercial';

export function callProvGate(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export function removeSelfOf(el: Element | null): void {
  try {
    if (el && typeof removeSelf === 'function') removeSelf.call(el);
  } catch {
    /* noop */
  }
}

registerAct('removeSelf', function (this: Element) { removeSelfOf(this as Element | null); });

export function callExtKey(name: ActName, ...args: unknown[]): void {
  try {
    if (name === 'goProposalFor') {
goProposalFor(...args);
      return;
    }
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export function callTermArt(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}
export function toggleSaveKeysFromCheckbox(el: HTMLInputElement | null): void {

  try {
    const f = resolveAct('toggleSaveKeysFromEl');
    if (el && typeof f === 'function') f.call(el);
  } catch {
    /* noop */
  }
}
