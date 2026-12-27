
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
  __resetSupabaseForTests: () => {},
}));
vi.mock('../../../lib/supabase-sync', () => ({
  serverStateLoaded: () => false,
  flushAppState: async () => true,
}));

import { cleanGroups, isUncontacted, touchedSet } from '../lead-clean';

const biz = [
  { id: 'a', name: 'Sin tocar', stage: 'nuevo', phone: '600' },
  { id: 'b', name: 'Sin datos' },
  { id: 'c', name: 'Con envío', stage: 'nuevo', phone: '601' },
  { id: 'd', name: 'Por nombre', stage: 'nuevo', email: 'x@y.es' },
  { id: 'e', name: 'Perdido', stage: 'perdido' },
  { id: 'f', name: 'En propuesta', stage: 'propuesta' },
  { id: 'g', name: 'Respondió fuera', stage: 'nuevo', lastInboundAt: 5 },
];
const outbox = [{ id: 'o1', ts: 1, bizId: 'c' }, { id: 'o2', ts: 2, biz: 'por nombre' }];

describe('grupos de limpieza', () => {
  it('sin contactar = etapa nueva y sin ningún mensaje (por id, nombre o marca de la ficha)', () => {
    const g = cleanGroups(biz, outbox, []);
    expect(g.uncontacted).toEqual(['a', 'b']);
    expect(g.nocontact).toEqual(['b']);
    expect(g.lost).toEqual(['e']);
    expect(g.allnew).toEqual(['a', 'b', 'c', 'd', 'g']);
  });

  it('una respuesta en la bandeja también cuenta como contacto', () => {
    const t = touchedSet([], [{ bizId: 'a' }]);
    expect(isUncontacted({ id: 'a', name: 'Sin tocar', stage: 'nuevo' }, t)).toBe(false);
  });
});

describe('cleanLeads', () => {
  it('quita solo el grupo elegido tras confirmar y conserva el resto', async () => {
    const { cleanLeads } = await import('../lead-clean');
    const { __resetBizForTests, getBiz } = await import('../../../store/slices/biz');
    const { __resetOutboxForTests } = await import('../../../store/slices/outbox');
    const { __resetInboxForTests } = await import('../../../store/slices/inbox');
    const { seedS } = await import('../../../store/testSeed');
    seedS({});
    __resetBizForTests(biz.map((b) => ({ ...b })));
    __resetOutboxForTests(outbox.map((o) => ({ ...o })));
    __resetInboxForTests([]);
    (globalThis as { confirm?: () => boolean }).confirm = () => true;
    expect(cleanLeads('uncontacted')).toBe(2);
    expect(getBiz().map((b) => b.id)).toEqual(['c', 'd', 'e', 'f', 'g']);
    (globalThis as { confirm?: () => boolean }).confirm = () => false;
    expect(cleanLeads('lost')).toBe(0);
    expect(getBiz().length).toBe(5);
  });

  it('todo lo nuevo quita TAMBIÉN los del grupo con mensajes (la bandeja se conserva)', async () => {
    const { cleanLeads } = await import('../lead-clean');
    const { __resetBizForTests, getBiz } = await import('../../../store/slices/biz');
    const { __resetOutboxForTests, getOutbox } = await import('../../../store/slices/outbox');
    const { __resetInboxForTests } = await import('../../../store/slices/inbox');
    const { seedS } = await import('../../../store/testSeed');
    seedS({});
    __resetBizForTests(biz.map((b) => ({ ...b })));
    __resetOutboxForTests(outbox.map((o) => ({ ...o })));
    __resetInboxForTests([]);
    let asked = '';
    (globalThis as { confirm?: (s: string) => boolean }).confirm = (msg: string) => { asked = msg; return true; };
    expect(cleanLeads('allnew')).toBe(5);
    expect(getBiz().map((b) => b.id)).toEqual(['e', 'f']);
    expect(asked).toContain('historial');
    expect(getOutbox().map((m) => m.id)).toEqual(['o1', 'o2']);
  });
});
