import { useSyncExternalStore } from 'react';

export type WebGenStop = 'main' | 'multi' | 'both' | null;
export type WebSkillPanel = 'std' | 'pro' | null;

export interface WebGenUiState {
stop: WebGenStop;
panel: boolean;
skillPanel: WebSkillPanel;
scoreBadge: string | null;
briefOpen: boolean;
multiPanel: boolean;
analyzeBusy: boolean;
genPct: number;
multiPct: number;
briefNames: string;
}

const EMPTY: WebGenUiState = { stop: null, panel: false, skillPanel: null, scoreBadge: null, briefOpen: false, multiPanel: false, analyzeBusy: false, genPct: 0, multiPct: 0, briefNames: '' };
let state: WebGenUiState = { ...EMPTY };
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

export function getWebGenUi(): WebGenUiState {
  return state;
}

export function setWebGenUiSlice(patch: Partial<WebGenUiState>): WebGenUiState {
  const next: WebGenUiState = {
stop: patch.stop !== undefined ? patch.stop : state.stop,
panel: typeof patch.panel === 'boolean' ? patch.panel : state.panel,
skillPanel: patch.skillPanel !== undefined ? patch.skillPanel : state.skillPanel,
scoreBadge: patch.scoreBadge !== undefined ? patch.scoreBadge : state.scoreBadge,
briefOpen: typeof patch.briefOpen === 'boolean' ? patch.briefOpen : state.briefOpen,
multiPanel: typeof patch.multiPanel === 'boolean' ? patch.multiPanel : state.multiPanel,
analyzeBusy: typeof patch.analyzeBusy === 'boolean' ? patch.analyzeBusy : state.analyzeBusy,
genPct: typeof patch.genPct === 'number' ? patch.genPct : state.genPct,
multiPct: typeof patch.multiPct === 'number' ? patch.multiPct : state.multiPct,
briefNames: typeof patch.briefNames === 'string' ? patch.briefNames : state.briefNames,
  };
  if (next.stop === state.stop && next.panel === state.panel && next.skillPanel === state.skillPanel && next.scoreBadge === state.scoreBadge && next.briefOpen === state.briefOpen && next.multiPanel === state.multiPanel && next.analyzeBusy === state.analyzeBusy && next.genPct === state.genPct && next.multiPct === state.multiPct && next.briefNames === state.briefNames) return state;
state = next;
notify();
  return state;
}

export function subscribeWebGenUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useWebGenUi(): WebGenUiState {
  return useSyncExternalStore(subscribeWebGenUi, getWebGenUi, getWebGenUi);
}

export function __resetWebGenUiForTests(seed?: Partial<WebGenUiState>): void {
state = {
stop: seed && seed.stop !== undefined ? seed.stop : null,
panel: seed && typeof seed.panel === 'boolean' ? seed.panel : false,
skillPanel: seed && seed.skillPanel !== undefined ? seed.skillPanel : null,
scoreBadge: seed && seed.scoreBadge !== undefined ? seed.scoreBadge : null,
briefOpen: seed && typeof seed.briefOpen === 'boolean' ? seed.briefOpen : false,
multiPanel: seed && typeof seed.multiPanel === 'boolean' ? seed.multiPanel : false,
analyzeBusy: seed && typeof seed.analyzeBusy === 'boolean' ? seed.analyzeBusy : false,
genPct: seed && typeof seed.genPct === 'number' ? seed.genPct : 0,
multiPct: seed && typeof seed.multiPct === 'number' ? seed.multiPct : 0,
briefNames: seed && typeof seed.briefNames === 'string' ? seed.briefNames : '',
  };
listeners.clear();
}
