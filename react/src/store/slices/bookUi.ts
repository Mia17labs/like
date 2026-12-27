import { useSyncExternalStore } from 'react';

export interface BookUiState {
status: string;
metaNm: string;
metaHint: string;
metaDesc: string;
provTitle: string;
provActive: boolean;
attach: string;
previewReady: boolean;
nativeOn: boolean;
nativeName: string;
nativePh: string;
waStyle: string;
calUrl: string;
waPhone: string;
provFrameHidden: boolean;

logoLbl: string;
logoBg: string;
logoDom: string;
logoBrand: string;
}

const EMPTY: BookUiState = { status: '', metaNm: '', metaHint: '', metaDesc: '', provTitle: '', provActive: false, attach: '', previewReady: false, nativeOn: false, nativeName: '', nativePh: '', waStyle: 'hybrid', calUrl: '', waPhone: '', provFrameHidden: false, logoLbl: '', logoBg: '', logoDom: '', logoBrand: '' };
let state: BookUiState = { ...EMPTY };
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

export function getBookUi(): BookUiState {
  return state;
}

export function setBookUiSlice(patch: Partial<BookUiState>): BookUiState {
  const next: BookUiState = {
status: typeof patch.status === 'string' ? patch.status : state.status,
metaNm: typeof patch.metaNm === 'string' ? patch.metaNm : state.metaNm,
metaHint: typeof patch.metaHint === 'string' ? patch.metaHint : state.metaHint,
metaDesc: typeof patch.metaDesc === 'string' ? patch.metaDesc : state.metaDesc,
provTitle: typeof patch.provTitle === 'string' ? patch.provTitle : state.provTitle,
provActive: typeof patch.provActive === 'boolean' ? patch.provActive : state.provActive,
attach: typeof patch.attach === 'string' ? patch.attach : state.attach,
previewReady: typeof patch.previewReady === 'boolean' ? patch.previewReady : state.previewReady,
nativeOn: typeof patch.nativeOn === 'boolean' ? patch.nativeOn : state.nativeOn,
nativeName: typeof patch.nativeName === 'string' ? patch.nativeName : state.nativeName,
nativePh: typeof patch.nativePh === 'string' ? patch.nativePh : state.nativePh,
waStyle: typeof patch.waStyle === 'string' ? patch.waStyle : state.waStyle,
calUrl: typeof patch.calUrl === 'string' ? patch.calUrl : state.calUrl,
waPhone: typeof patch.waPhone === 'string' ? patch.waPhone : state.waPhone,
provFrameHidden: typeof patch.provFrameHidden === 'boolean' ? patch.provFrameHidden : state.provFrameHidden,
logoLbl: typeof patch.logoLbl === 'string' ? patch.logoLbl : state.logoLbl,
logoBg: typeof patch.logoBg === 'string' ? patch.logoBg : state.logoBg,
logoDom: typeof patch.logoDom === 'string' ? patch.logoDom : state.logoDom,
logoBrand: typeof patch.logoBrand === 'string' ? patch.logoBrand : state.logoBrand,
  };
  if (
next.status === state.status && next.metaNm === state.metaNm && next.metaHint === state.metaHint &&
next.metaDesc === state.metaDesc && next.provTitle === state.provTitle && next.provActive === state.provActive &&
next.attach === state.attach && next.previewReady === state.previewReady &&
next.nativeOn === state.nativeOn && next.nativeName === state.nativeName && next.nativePh === state.nativePh &&
next.waStyle === state.waStyle && next.calUrl === state.calUrl && next.waPhone === state.waPhone &&
next.provFrameHidden === state.provFrameHidden && next.logoLbl === state.logoLbl &&
next.logoBg === state.logoBg && next.logoDom === state.logoDom && next.logoBrand === state.logoBrand
  ) return state;
state = next;
notify();
  return state;
}

export function subscribeBookUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useBookUi(): BookUiState {
  return useSyncExternalStore(subscribeBookUi, getBookUi, getBookUi);
}

export function __resetBookUiForTests(seed?: Partial<BookUiState>): void {
state = {
status: seed && typeof seed.status === 'string' ? seed.status : '',
metaNm: seed && typeof seed.metaNm === 'string' ? seed.metaNm : '',
metaHint: seed && typeof seed.metaHint === 'string' ? seed.metaHint : '',
metaDesc: seed && typeof seed.metaDesc === 'string' ? seed.metaDesc : '',
provTitle: seed && typeof seed.provTitle === 'string' ? seed.provTitle : '',
provActive: seed && typeof seed.provActive === 'boolean' ? seed.provActive : false,
attach: seed && typeof seed.attach === 'string' ? seed.attach : '',
previewReady: seed && typeof seed.previewReady === 'boolean' ? seed.previewReady : false,
nativeOn: seed && typeof seed.nativeOn === 'boolean' ? seed.nativeOn : false,
nativeName: seed && typeof seed.nativeName === 'string' ? seed.nativeName : '',
nativePh: seed && typeof seed.nativePh === 'string' ? seed.nativePh : '',
waStyle: seed && typeof seed.waStyle === 'string' ? seed.waStyle : 'hybrid',
calUrl: seed && typeof seed.calUrl === 'string' ? seed.calUrl : '',
waPhone: seed && typeof seed.waPhone === 'string' ? seed.waPhone : '',
provFrameHidden: seed && typeof seed.provFrameHidden === 'boolean' ? seed.provFrameHidden : false,
logoLbl: seed && typeof seed.logoLbl === 'string' ? seed.logoLbl : '',
logoBg: seed && typeof seed.logoBg === 'string' ? seed.logoBg : '',
logoDom: seed && typeof seed.logoDom === 'string' ? seed.logoDom : '',
logoBrand: seed && typeof seed.logoBrand === 'string' ? seed.logoBrand : '',
  };
listeners.clear();
}
