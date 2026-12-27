import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
currentHubNavData, applyHubNavData, navHistPushData, navViewBackData,
navViewFwdData, toggleSidebarData, resolveViewTarget, applyViewState,
} from '../hub-run';
import { __resetHubModeForTests, getHubMode } from '../../../store/slices/hubMode';
import { __resetViewForTests, getView } from '../../../store/slices/view';
import { __resetMiscForTests, getViewHist, getViewHistIdx } from '../../../store/slices/misc';
import { hasBodyFlag, __resetBodyFlagsForTests } from '../../../store/slices/bodyFlags';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({
toasts: [] as string[],
featImpl: null as null | ((x: any) => boolean),
adminImpl: null as null | (() => boolean),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../auth-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
featureOn: (x: any) => (seen.featImpl ? seen.featImpl(x) : true),
isAdmin: () => (seen.adminImpl ? seen.adminImpl() : false),
  };
});

function resetAll() {
seedS({});
seen.toasts = [];
seen.featImpl = null;
seen.adminImpl = null;
__resetHubModeForTests('marketing' as any);
__resetViewForTests('panel' as any);
__resetMiscForTests();
__resetBodyFlagsForTests();
}

beforeEach(resetAll);

describe('hub nav', () => {
it('current/apply por modo (1:1)', () => {
    const nav = currentHubNavData();
expect(Array.isArray(nav)).toBe(true);
expect(nav.length).toBeGreaterThan(0);
applyHubNavData();
expect(hasBodyFlag('hub-mode-marketing')).toBe(true);
expect(hasBodyFlag('hub-mode-smm')).toBe(false);
  });
});

describe('historial', () => {
it('push/back/fwd con skip (1:1)', () => {
navHistPushData('panel');
navHistPushData('mapa');
expect(getViewHist()).toEqual(['panel', 'mapa']);
expect(getViewHistIdx()).toBe(1);
navHistPushData('mapa');
expect(getViewHist().length).toBe(2);
    const back = navViewBackData();
expect(back).toEqual({ moved: true, view: 'panel' });
expect(navViewBackData()).toEqual({ moved: false });
expect(navViewFwdData()).toEqual({ moved: true, view: 'mapa' });
  });
it('tope 40 (1:1)', () => {
    for (let i = 0; i < 45; i++) {
seedS({ _viewHistSkip: false });
navHistPushData('v' + i);
    }
expect(getViewHist().length).toBe(40);
seedS({});
  });
});

describe('toggleSidebar', () => {
it('alterna el flag (1:1)', () => {
    const on = toggleSidebarData();
expect(on).toBe(true);
expect(toggleSidebarData()).toBe(false);
  });
});

describe('resolveViewTarget', () => {
it('vacío → noop', () => {
expect(resolveViewTarget('').view).toBe('');
  });
it('módulo off → panel/connect + aviso (1:1)', () => {
seen.featImpl = (v: string) => v !== 'webs';
    const r = resolveViewTarget('webs');
expect(r.view).toBe('panel');
expect(seen.toasts.join('|')).toContain('desactivado');
  });
it('admin/users sin admin → panel (1:1)', () => {
seen.featImpl = () => true;
seen.adminImpl = () => false;
expect(resolveViewTarget('admin').view).toBe('panel');
seen.adminImpl = () => true;
expect(resolveViewTarget('admin').view).toBe('admin');
  });
it('cambio de hub por vista (1:1)', () => {
seen.featImpl = () => true;
expect(resolveViewTarget('smm').hubMode).toBe('smm');
expect(resolveViewTarget('panel').hubMode).toBe('marketing');
  });
it('term guarda retorno (1:1)', () => {
seedS({ view: 'panel' });
seen.featImpl = () => true;
    const r = resolveViewTarget('term');
expect(r).toMatchObject({ view: 'term', chatReturn: 'panel' });
seedS({});
  });
});

describe('applyViewState', () => {
it('slices + flags + historial (1:1)', () => {
    (globalThis as any).featureOn = () => true;
applyViewState({ view: 'mapa', hubMode: 'marketing' });
expect(getView()).toBe('mapa');
expect(getHubMode()).toBe('marketing');
expect(hasBodyFlag('chat-mode')).toBe(false);
expect(getViewHist()).toContain('mapa');
applyViewState({ view: 'term', hubMode: 'marketing', chatReturn: 'mapa' });
expect(hasBodyFlag('chat-mode')).toBe(true);
  });
});
