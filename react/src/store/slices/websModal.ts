import { useSyncExternalStore } from 'react';

export interface ProtoAppleState {
open: boolean;
fs: boolean;
title: string;
html: string;
}

export interface WchatFullState {
open: boolean;
html: string;
}

export interface WebChatAppleState {
open: boolean;
min: boolean;
}

export interface WebChatPreviewState {
show: boolean;
html: string;
label: string;
}

export interface WebsModalState {
proto: ProtoAppleState;
wchat: WchatFullState;
apple: WebChatAppleState;
preview: WebChatPreviewState;
}

const EMPTY: WebsModalState = {
proto: { open: false, fs: false, title: 'Prototipo', html: '' },
wchat: { open: false, html: '' },
apple: { open: false, min: false },
preview: { show: false, html: '', label: '' },
};

let state: WebsModalState = {
proto: { ...EMPTY.proto },
wchat: { ...EMPTY.wchat },
apple: { ...EMPTY.apple },
preview: { ...EMPTY.preview },
};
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

export function getWebsModal(): WebsModalState {
  return state;
}

type Patch = {
proto?: Partial<ProtoAppleState>;
wchat?: Partial<WchatFullState>;
apple?: Partial<WebChatAppleState>;
preview?: Partial<WebChatPreviewState>;
};

export function setWebsModalSlice(patch: Patch): WebsModalState {
  const next: WebsModalState = {
proto: { ...state.proto, ...(patch.proto || {}) },
wchat: { ...state.wchat, ...(patch.wchat || {}) },
apple: { ...state.apple, ...(patch.apple || {}) },
preview: { ...state.preview, ...(patch.preview || {}) },
  };
  if (JSON.stringify(next) === JSON.stringify(state)) return state;
state = next;
notify();
  return state;
}

export function subscribeWebsModal(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useWebsModal(): WebsModalState {
  return useSyncExternalStore(subscribeWebsModal, getWebsModal, getWebsModal);
}

export function __resetWebsModalForTests(seed?: Patch): void {
state = {
proto: { ...EMPTY.proto, ...(seed && seed.proto ? seed.proto : {}) },
wchat: { ...EMPTY.wchat, ...(seed && seed.wchat ? seed.wchat : {}) },
apple: { ...EMPTY.apple, ...(seed && seed.apple ? seed.apple : {}) },
preview: { ...EMPTY.preview, ...(seed && seed.preview ? seed.preview : {}) },
  };
listeners.clear();
}
