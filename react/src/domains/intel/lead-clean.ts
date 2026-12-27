
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { getOutbox, syncOutboxFromS } from '../../store/slices/outbox';
import { getInbox, syncInboxFromS } from '../../store/slices/inbox';
import { removeBizData } from '../comercial/crm-run';
import { resolveAct } from '../../lib/events';
import { safeCatch } from '../../lib/utils';
import { toast } from '../../lib/dom';
import { recalc } from './domain';
import { supabaseReady } from '../../lib/supabase';
import { flushAppState, serverStateLoaded } from '../../lib/supabase-sync';
import { getTeamLeads, purgePoolNuevo, teamFeedLoaded } from '../../lib/team-leads';

export type CleanKind = 'uncontacted' | 'lost' | 'nocontact' | 'allnew';

export const CLEAN_KINDS: Array<{ id: CleanKind; label: string; hint: string }> = [
  { id: 'uncontacted', label: 'Sin contactar', hint: 'Leads nuevos sin ningún mensaje enviado ni recibido en la bandeja.' },
  { id: 'nocontact', label: 'Sin teléfono ni email', hint: 'Leads sin contactar y sin forma de escribirles.' },
  { id: 'lost', label: 'Perdidos', hint: 'Leads marcados como «Perdido» en el pipeline.' },
  { id: 'allnew', label: 'Todo lo nuevo', hint: 'Quita TODOS los leads en etapa nuevo, tengan o no mensajes en la bandeja. El historial se conserva. No se puede deshacer.' },
];

type Msg = { [k: string]: unknown };
const s = (v: unknown): string => (v == null ? '' : String(v)).trim();

export function touchedSet(outbox: readonly Msg[], inbox: readonly Msg[]): { ids: Set<string>; names: Set<string> } {
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const m of [...outbox, ...inbox]) {
    if (!m) continue;
    if (s(m.bizId)) ids.add(s(m.bizId));
    if (s(m.biz)) names.add(s(m.biz).toLowerCase());
  }
  return { ids, names };
}

type LeadLike = Pick<BizItem, 'id' | 'name' | 'stage' | 'phone' | 'email'> & { lastOutboundAt?: unknown; lastInboundAt?: unknown };

export function isUncontacted(b: LeadLike, touched: { ids: Set<string>; names: Set<string> }): boolean {
  const st = b.stage || 'nuevo';
  if (st !== 'nuevo') return false;
  if (Number(b.lastOutboundAt) || Number(b.lastInboundAt)) return false;
  if (touched.ids.has(s(b.id))) return false;
  return !touched.names.has(s(b.name).toLowerCase());
}

export function cleanGroups(biz: readonly LeadLike[], outbox: readonly Msg[], inbox: readonly Msg[]): Record<CleanKind, string[]> {
  const touched = touchedSet(outbox, inbox);
  const out: Record<CleanKind, string[]> = { uncontacted: [], nocontact: [], lost: [], allnew: [] };
  for (const b of biz) {
    if (!b || b.id == null) continue;
    const id = s(b.id);
    if ((b.stage || 'nuevo') === 'nuevo') out.allnew.push(id);
    if (b.stage === 'perdido') out.lost.push(id);
    if (isUncontacted(b, touched)) {
      out.uncontacted.push(id);
      if (!s(b.phone) && !s(b.email)) out.nocontact.push(id);
    }
  }
  return out;
}

export function cleanLeads(kind: CleanKind): number {
  
  const server = supabaseReady();
  if (server && !serverStateLoaded()) {
    toast('Tus datos aún se están descargando del servidor: limpia los leads cuando terminen (unos segundos).', 'warn');
    return 0;
  }
  try {
    syncBizFromS();
    syncOutboxFromS();
    syncInboxFromS();
  } catch (e) {
    safeCatch(e, 'lead-clean');
  }
  const all = getBiz() || [];
  const ids = new Set(cleanGroups(all, getOutbox(), getInbox())[kind]);
  const meta = CLEAN_KINDS.find((k) => k.id === kind);
  if (!ids.size) {
    toast('No hay leads «' + (meta ? meta.label : kind) + '» que limpiar', 'info');
    return 0;
  }
  try {
    const extra = kind === 'allnew' ? ' Incluye leads con mensajes: el historial de la bandeja se conserva.' : '';
    if (typeof confirm === 'function' && !confirm('¿Quitar ' + ids.size + ' leads «' + (meta ? meta.label : kind) + '» de la cartera? No se puede deshacer.' + extra)) return 0;
  } catch (e) {
    safeCatch(e, 'lead-clean');
  }
  const n = removeBizData([...ids]);
  if (n < 0) {
    toast('No se pudo guardar la limpieza', 'err');
    return 0;
  }
  try {
    recalc();
  } catch (e) {
    safeCatch(e, 'lead-clean');
  }
  const f = resolveAct('renderAll');
  if (typeof f === 'function') f();
  const left = (getBiz() || []).length;
  if (!server) {
    toast(n + ' leads quitados · cartera: ' + left, 'ok');
    return n;
  }
  
  void flushAppState().then((ok) => {
    toast(ok ? n + ' leads quitados y guardados · cartera: ' + left : n + ' leads quitados en pantalla, pero el servidor aún no lo ha guardado. Reintento automático.', ok ? 'ok' : 'warn');
  });
  return n;
}

export async function cleanPoolNuevo(): Promise<number> {
  if (!supabaseReady()) {
    toast('Sin servidor: el pool del equipo vive en el servidor.', 'warn');
    return 0;
  }
  if (!teamFeedLoaded()) {
    toast('El pool del equipo aún se está cargando del servidor: vacíalo cuando acabe (unos segundos).', 'warn');
    return 0;
  }
  const nk = getTeamLeads().filter((t) => (t.stage || 'nuevo') === 'nuevo').length;
  try {
    if (typeof confirm === 'function' && !confirm('¿Vaciar los leads nuevos del pool del equipo (Radar/Scanners' + (nk ? ', ' + nk + ' en la carga actual' : '') + ')? Se borran para todo el equipo. No se puede deshacer.')) return 0;
  } catch (e) {
    safeCatch(e, 'lead-clean');
  }
  const n = await purgePoolNuevo();
  if (n < 0) {
    toast('El servidor no permitió vaciar el pool (permisos del equipo)', 'warn');
    return 0;
  }
  if (!n) {
    toast('No hay leads nuevos del pool que vaciar', 'info');
    return 0;
  }
  const queda = getTeamLeads().filter((t) => (t.stage || 'nuevo') === 'nuevo').length;
  if (queda) {
    toast(n + ' leads del pool quitados; quedan ' + queda + ' sin permiso de tu cuenta', 'warn');
  } else {
    toast(n + ' leads del pool quitados', 'ok');
  }
  const f = resolveAct('renderAll');
  if (typeof f === 'function') f();
  return n;
}
