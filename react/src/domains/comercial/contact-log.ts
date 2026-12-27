
import { getBiz, setBizSlice, syncBizFromS } from '../../store/slices/biz';
import { pushOutboxMsgSlice } from '../../store/slices/outbox';
import { persistDebounced } from '../../lib/persist';
import { flushAppState } from '../../lib/supabase-sync';
import { toast } from '../../lib/dom';
import { safeCatch } from '../../lib/utils';

export type ContactChannel = 'email' | 'whatsapp' | 'tel' | 'telegram';

const CHANNEL_LABEL: Record<ContactChannel, string> = {
  email: 'Email',
  whatsapp: 'WhatsApp',
  tel: 'Llamada',
  telegram: 'Telegram',
};

export function trackContact(t?: { id?: string; name?: string } | null, ch?: ContactChannel, label?: string): void {
  const canal: ContactChannel = ch || 'email';
  const tid = t ? String(t.id || '') : '';
  const tname = t ? String(t.name || '') : '';
  if (!tid) return;
  try {
    syncBizFromS();
    const list = getBiz();
    const cur = list.find((b) => b && String(b.id) === tid);
    
    if (cur && cur.stage === 'nuevo') {
      setBizSlice(list.map((b) => (b && String(b.id) === tid ? { ...b, stage: 'contactado' } : b)));
    }
    pushOutboxMsgSlice({
      id: 'o' + Date.now().toString(36) + Math.floor(Math.random() * 1000),
      ts: Date.now(),
      biz: (cur && cur.name) || tname,
      bizId: (cur && cur.id) || tid,
      label: label || 'Contacto manual',
      channel: CHANNEL_LABEL[canal],
      status: 'Abierto',
    });
    try {
      persistDebounced();
    } catch {
      /* noop */
    }
    
    try {
      void flushAppState();
    } catch {
      /* noop */
    }
    toast('Contacto registrado · ' + CHANNEL_LABEL[canal]);
  } catch (e) {
    safeCatch(e, 'contact-log');
  }
}
