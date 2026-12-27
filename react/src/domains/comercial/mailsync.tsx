
import { useState } from 'react';
import { useConn } from '../../store/slices/conn';
import { useServerKey } from '../../lib/use-server-key';
import { sbOn } from '../../lib/prov-fetch';
import { toast } from '../../lib/dom';
import { UiIcon } from '../sistema/ui-icons';
import { isMailSyncing, syncMailboxData } from './mensajeria-run';

export async function syncMailboxUi(): Promise<void> {
  if (isMailSyncing()) return;
  const r = await syncMailboxData();
  if (!r.ok) {
    if (r.error !== 'en curso') toast('Buzón: ' + (r.error || 'error'), 'err');
    return;
  }
  const ign = r.ignored ? ' · ' + r.ignored + ' sin relación con tu cartera' : '';
  toast(r.added ? r.added + ' email' + (r.added === 1 ? '' : 's') + ' nuevo' + (r.added === 1 ? '' : 's') + ' en la bandeja' + ign : 'Sin emails nuevos de tu cartera' + ign, r.added ? 'ok' : 'info');
}

export function SyncMailButton(): React.JSX.Element | null {
  const c = useConn();
  const has = useServerKey('mailbox');
  const [busy, setBusy] = useState(false);
  if (!sbOn() || !has || !c.inHost) return null;
  return (
    <button type="button" className="btn btn-mini" disabled={busy} onClick={() => { setBusy(true); void syncMailboxUi().finally(() => setBusy(false)); }} title={'Leer el buzón ' + String(c.inUser || '') + ' (' + String(c.inProto || '').toUpperCase() + ')'}>
      <UiIcon name="refresh" size={13} />{busy ? 'Leyendo buzón…' : 'Sincronizar email'}
    </button>
  );
}
