// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../webs-lab';
import { webGenHeartbeatDirect } from '../webs-base';

beforeEach(() => {
vi.useFakeTimers();
});

afterEach(() => {
vi.useRealTimers();
});

describe('webGenHeartbeat stopper', () => {
it('devuelve función que corta los ticks', () => {
    let n = 0;
    const stop = webGenHeartbeatDirect('t', () => { n++; }) as unknown;
expect(typeof stop).toBe('function');
vi.advanceTimersByTime(31000);
expect(n).toBe(2);
    (stop as () => void)();
vi.advanceTimersByTime(90000);
expect(n).toBe(2);
  });
});
