import { useSyncExternalStore } from 'react';

export type MailOrigin = 'prop' | 'ficha' | 'fila';

export interface MailDraft {
  bizId: string;
  bizName: string;
  to: string;
  subject: string;
  body: string;
  
  html: string;
  origin: MailOrigin;
}

export interface MailUiState {
  draft: MailDraft | null;
}

let state: MailUiState = { draft: null };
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

export function getMailUi(): MailUiState {
  return state;
}

export function openMailUi(draft: MailDraft): void {
  state = { draft };
  notify();
}

export function closeMailUi(): void {
  if (!state.draft) return;
  state = { draft: null };
  notify();
}

export function subscribeMailUi(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useMailUi(): MailUiState {
  return useSyncExternalStore(subscribeMailUi, getMailUi, getMailUi);
}

export function __resetMailUiForTests(): void {
  state = { draft: null };
  listeners.clear();
}
