import { useSyncExternalStore } from 'react';
import type { BizItem } from './biz';

export interface PlaceCardUiState {
  biz: BizItem | null;
}

const EMPTY: PlaceCardUiState = { biz: null };
let state: PlaceCardUiState = { ...EMPTY };
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* noop */
    }
  });
}

export function getPlaceCardUi(): PlaceCardUiState {
  return state;
}

export function setPlaceCardUiSlice(patch: Partial<PlaceCardUiState>): PlaceCardUiState {
  const next: PlaceCardUiState = {
    biz: patch.biz !== undefined ? patch.biz : state.biz,
  };
  if (next.biz === state.biz) return state;
  state = next;
  notify();
  return state;
}

export function openPlaceCardUi(biz: BizItem | null): void {
  setPlaceCardUiSlice({ biz });
}

export function closePlaceCardUi(): void {
  setPlaceCardUiSlice({ biz: null });
}

export function subscribePlaceCardUi(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function usePlaceCardUi(): PlaceCardUiState {
  return useSyncExternalStore(subscribePlaceCardUi, getPlaceCardUi, getPlaceCardUi);
}

export function __resetPlaceCardUiForTests(): void {
  state = { ...EMPTY };
  listeners.clear();
}
