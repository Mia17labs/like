// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { seedS } from '../../../store/testSeed';
import { getOutbox, __resetOutboxForTests } from '../../../store/slices/outbox';
import { __resetBizForTests } from '../../../store/slices/biz';
import { setLastDiagSlice, __resetMiscForTests } from '../../../store/slices/misc';

import { sendDiagnosisWA } from '../ops';

describe('el diagnóstico por WhatsApp queda en la bandeja', () => {
  beforeEach(() => {
    seedS({});
    __resetOutboxForTests();
    __resetBizForTests([]);
    try { __resetMiscForTests(); } catch { /* noop */ }
    vi.spyOn(window, 'open').mockImplementation(() => null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sendDiagnosisWA deja la salida registrada (canal WhatsApp)', async () => {
    setLastDiagSlice({
      biz: { id: 'b9', name: 'Bar Luz', phone: '+34600111222', stage: 'ganado' },
      gaps: [],
      offer: { name: 'Pack', cta: 'Ven' },
    });
    sendDiagnosisWA();
    const ob = getOutbox();
    expect(ob.length).toBe(1);
    expect(ob[0]).toMatchObject({ bizId: 'b9', channel: 'WhatsApp', status: 'Abierto' });
    expect(String(ob[0].label)).toContain('Diagnóstico');
  });
});
