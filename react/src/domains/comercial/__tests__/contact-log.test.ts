import { describe, expect, it, beforeEach, vi } from 'vitest';
import { seedS } from '../../../store/testSeed';
import type { BizItem } from '../../../store/slices/biz';
import { getBiz, __resetBizForTests } from '../../../store/slices/biz';
import { getOutbox, __resetOutboxForTests } from '../../../store/slices/outbox';
import { trackContact } from '../contact-log';

const flushed = vi.hoisted(() => ({ n: 0 }));
vi.mock('../../../lib/supabase-sync', () => ({
  flushAppState: () => {
    flushed.n++;
    return Promise.resolve(true);
  },
}));

const BIZ_SEED: BizItem = { id: 'b1', name: 'Café Luz', stage: 'nuevo' };

describe('registro de contacto manual', () => {
  beforeEach(() => {
    seedS({});
    __resetOutboxForTests();
    __resetBizForTests([]);
  });

  it('email: entrada de outbox «Contacto manual» + stage nuevo→contactado', () => {
    __resetBizForTests([BIZ_SEED]);
    trackContact({ id: 'b1', name: 'Café Luz' }, 'email');
    const ob = getOutbox();
    expect(ob.length).toBe(1);
    expect(ob[0]).toMatchObject({
      bizId: 'b1',
      biz: 'Café Luz',
      label: 'Contacto manual',
      channel: 'Email',
      status: 'Abierto',
    });
    expect(ob[0].ts).toBeGreaterThan(0);
    expect(getBiz()[0].stage).toBe('contactado');
  });

  it('tel → canal etiquetado «Llamada»; whatsapp → «WhatsApp»', () => {
    __resetBizForTests([BIZ_SEED]);
    trackContact({ id: 'b1', name: 'Café Luz' }, 'tel');
    trackContact({ id: 'b1', name: 'Café Luz' }, 'whatsapp');
    const chs = getOutbox().map((m) => m.channel);
    
    expect(chs).toEqual(['WhatsApp', 'Llamada']);
    expect(getBiz()[0].stage).toBe('contactado');
  });

  it('stages que ya avanzaron no regresan (solo nuevo→contactado)', () => {
    __resetBizForTests([{ id: 'b1', name: 'Café Luz', stage: 'propuesta' }]);
    trackContact({ id: 'b1', name: 'Café Luz' }, 'email');
    expect(getBiz()[0].stage).toBe('propuesta');
    expect(getOutbox().length).toBe(1);
  });

  it('sin passthrough de fila (prospecto no en cartera): outbox sí, sin tocar stage', () => {
    __resetBizForTests([BIZ_SEED]);
    trackContact({ id: 'p9', name: 'Pan Probe' }, 'email');
    expect(getOutbox()[0]).toMatchObject({ bizId: 'p9', biz: 'Pan Probe', channel: 'Email' });
    expect(getBiz()[0].stage).toBe('nuevo');
  });

  it('sin id → no-op (nada en outbox, nada en business)', () => {
    __resetBizForTests([BIZ_SEED]);
    trackContact(null, 'email');
    trackContact({}, 'email');
    trackContact(undefined, 'tel');
    expect(getOutbox()).toEqual([]);
    expect(getBiz()[0].stage).toBe('nuevo');
  });

  it('etiqueta propia (p. ej. diagnóstico) y subida inmediata al servidor', () => {
    __resetBizForTests([BIZ_SEED]);
    const antes = flushed.n;
    trackContact({ id: 'b1', name: 'Café Luz' }, 'whatsapp', 'Diagnóstico por WhatsApp');
    expect(getOutbox()[0]).toMatchObject({
      label: 'Diagnóstico por WhatsApp',
      channel: 'WhatsApp',
      status: 'Abierto',
    });
    expect(flushed.n).toBe(antes + 1);
  });
});
