import { describe, expect, it, vi, beforeEach } from 'vitest';
import { webGenLive } from '../webs-live';
import { getWgTermView, setWgTermViewSlice } from '../../../store/slices/misc-keys';

beforeEach(() => { setWgTermViewSlice([]); });

describe('webGenLive', () => {
it('acumula tokens y pinta una sola fila live (throttle)', () => {
vi.useFakeTimers();
    try {
      const live = webGenLive('Directo');
live.onToken('Ho');
live.onToken('la');
live.onToken('!');
vi.advanceTimersByTime(1200);
      const rows = getWgTermView() as Array<{ msg?: string; live?: boolean }>;
      const lives = rows.filter((r) => r && r.live);
expect(lives.length).toBe(1);
expect(String(lives[0].msg)).toContain('Hola!');
expect(String(lives[0].msg)).toContain('Directo');
    } finally {
vi.useRealTimers();
    }
  });
it('done() retira la fila live y conserva el resto', () => {
vi.useFakeTimers();
    try {
setWgTermViewSlice([{ time: 't', msg: 'previa', cls: '' }]);
      const live = webGenLive('X');
live.onToken('abc');
vi.advanceTimersByTime(500);
expect((getWgTermView() as unknown[]).length).toBe(2);
live.done();
      const rows = getWgTermView() as Array<{ msg?: string; live?: boolean }>;
expect(rows.length).toBe(1);
expect(rows[0].msg).toBe('previa');
    } finally {
vi.useRealTimers();
    }
  });
});
