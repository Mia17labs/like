import { describe, expect, it, beforeEach } from 'vitest';
import { showWchatState } from '../webs-core';
import { getWchatMsgsView, setWchatMsgsViewSlice } from '../../../store/slices/misc';

beforeEach(() => { setWchatMsgsViewSlice([]); });

describe('estado', () => {
it('showWchatState conserva step en el slice', () => {
setWchatMsgsViewSlice([{ id: 'w1', role: 'ai', label: 'IA', loading: false, content: '' }]);
showWchatState('w1', { kind: 'steps', model: 'M', step: 3 } as never);
    const rows = getWchatMsgsView() as Array<{ state?: { step?: number } }>;
expect(rows[0].state && rows[0].state.step).toBe(3);
  });
it('showWchatState ignora step no numérico', () => {
setWchatMsgsViewSlice([{ id: 'w1', role: 'ai', label: 'IA', loading: false, content: '' }]);
showWchatState('w1', { kind: 'steps', model: 'M', step: 'x' } as never);
    const rows = getWchatMsgsView() as Array<{ state?: { step?: number } }>;
expect(rows[0].state && 'step' in (rows[0].state as object)).toBe(false);
  });
});
