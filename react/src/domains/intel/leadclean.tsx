
import { useBiz } from '../../store/slices/biz';
import { useOutbox } from '../../store/slices/outbox';
import { useInbox } from '../../store/slices/inbox';
import { resolveAct } from '../../lib/events';
import { UiIcon } from '../sistema/ui-icons';
import { supabaseReady } from '../../lib/supabase';
import { useTeamLeads } from '../../lib/team-leads';
import { cleanLeads, cleanPoolNuevo, CLEAN_KINDS, cleanGroups } from './lead-clean';

export function LeadClean({ align }: { align?: 'left' | 'right' }): React.JSX.Element {
  const biz = useBiz();
  const outbox = useOutbox();
  const inbox = useInbox();
  const team = useTeamLeads();
  const groups = cleanGroups(biz, outbox, inbox);
  
  const pool = supabaseReady() ? team.filter((t) => (t.stage || 'nuevo') === 'nuevo').length : 0;
  const close = (e: React.MouseEvent<HTMLElement>): void => {
    const d = e.currentTarget.closest('details');
    if (d) d.open = false;
  };
  const dedupe = (): void => {
    const f = resolveAct('dedupePortfolio');
    if (typeof f === 'function') f();
  };
  return (
    <details className={'lc' + (align === 'right' ? ' lc--right' : '')}>
      <summary className="btn btn-mini lc-sum">
        <UiIcon name="trash" size={13} />Limpiar leads
        {groups.uncontacted.length ? <span className="lc-sum-n">{groups.uncontacted.length} sin contactar</span> : null}
      </summary>
      <div className="lc-pop" role="group" aria-label="Limpiar leads">
        <p className="lc-head">{biz.length} negocios en la cartera. El historial de la bandeja se conserva.</p>
        <ul className="lc-list">
          {CLEAN_KINDS.map((k) => {
            const n = groups[k.id].length;
            return (
              <li key={k.id} className="lc-row">
                <span className="lc-txt">
                  <b>{k.label}</b>
                  <small>{k.hint}</small>
                </span>
                <span className="lc-n">{n}</span>
                <button type="button" className="btn btn-mini btn-danger" disabled={!n} onClick={(e) => { close(e); cleanLeads(k.id); }} aria-label={'Quitar ' + n + ' leads ' + k.label.toLowerCase()}>
                  Quitar
                </button>
              </li>
            );
          })}
          {pool > 0 ? (
            <li className="lc-row lc-row--pool">
              <span className="lc-txt">
                <b>Del equipo: todo lo nuevo</b>
                <small>Leads del Radar/Scanners (equipo) en etapa nuevo. Se borran para todo el equipo, también los que estén fuera del límite de carga.</small>
              </span>
              <span className="lc-n">{pool}</span>
              <button type="button" className="btn btn-mini btn-danger" onClick={(e) => { close(e); void cleanPoolNuevo(); }} aria-label={'Vaciar ' + pool + ' leads nuevos del pool del equipo'}>
                Vaciar
              </button>
            </li>
          ) : null}
          <li className="lc-row">
            <span className="lc-txt">
              <b>Duplicados</b>
              <small>Fusiona fichas repetidas del mismo negocio.</small>
            </span>
            <span className="lc-n" aria-hidden="true"></span>
            <button type="button" className="btn btn-mini" onClick={(e) => { close(e); dedupe(); }}>
              Fusionar
            </button>
          </li>
        </ul>
      </div>
    </details>
  );
}
