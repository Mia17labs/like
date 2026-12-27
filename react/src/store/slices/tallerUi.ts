import { useSyncExternalStore } from 'react';

export interface TallerCorrectMsg {
id: number;
role: string;
text: string;
}

export interface TallerUiState {
modelLabel: string;
correctMsgs: TallerCorrectMsg[];
}

const EMPTY: TallerUiState = { modelLabel: '', correctMsgs: [] };
let state: TallerUiState = { ...EMPTY, correctMsgs: [] };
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

export function getTallerUi(): TallerUiState {
  return state;
}

function cleanMsgs(msgs: TallerCorrectMsg[]): TallerCorrectMsg[] {
  return msgs
    .filter((m) => m && typeof m.text === 'string')
    .slice(-100)
    .map((m) => ({ id: typeof m.id === 'number' ? m.id : -1, role: String(m.role || ''), text: m.text }));
}

let msgSeq = 0;

export function setTallerModelLabelSlice(label: unknown): string {
  const next = typeof label === 'string' ? label : '';
  if (next === state.modelLabel) return state.modelLabel;
state = { ...state, modelLabel: next };
notify();
  return next;
}

export function pushTallerCorrectMsg(role: unknown, text: unknown): number {
  if (typeof text !== 'string' || !text) return state.correctMsgs.length;
msgSeq++;
state = { ...state, correctMsgs: cleanMsgs([...state.correctMsgs, { id: msgSeq, role: String(role || ''), text }]) };
notify();
  return state.correctMsgs.length;
}

export function subscribeTallerUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useTallerUi(): TallerUiState {
  return useSyncExternalStore(subscribeTallerUi, getTallerUi, getTallerUi);
}

export function __resetTallerUiForTests(seed?: Partial<TallerUiState>): void {
state = {
modelLabel: seed && typeof seed.modelLabel === 'string' ? seed.modelLabel : '',
correctMsgs: seed && Array.isArray(seed.correctMsgs) ? cleanMsgs(seed.correctMsgs) : [],
  };
listeners.clear();
}
