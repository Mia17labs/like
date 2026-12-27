// @vitest-environment happy-dom

import { describe, expect, it, vi } from 'vitest';
import { webGenHeartbeat } from '../webs-core';
import { setWebGenAbortSlice } from '../../../store/slices/websGen';

describe('webGenHeartbeat (T18b)', () => {
it('tickea en marcha y muere al abortar', () => {
vi.useFakeTimers();
    try {
setWebGenAbortSlice(false);
      const logs: string[] = [];
webGenHeartbeat('t', (m?: string) => { logs.push(m || ''); });
vi.advanceTimersByTime(15000);
expect(logs.length).toBe(1);
setWebGenAbortSlice(true);
vi.advanceTimersByTime(60000);
expect(logs.length).toBe(1);
    } finally {
setWebGenAbortSlice(false);
vi.useRealTimers();
    }
  });
});
