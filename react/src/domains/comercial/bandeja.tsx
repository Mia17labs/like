
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useOutbox } from '../../store/slices/outbox';
import { useInbox } from '../../store/slices/inbox';
import { useBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { usePropBiz } from '../../store/slices/propBiz';
import { UiIcon } from '../sistema/ui-icons';
import { BizThumb } from '../captura/bizthumb';
import { copyText, toast } from '../../lib/dom';
import { resolveAct } from '../../lib/events';
import {
  buildThreads, countAll, filterThreads, previewText, relTime, dayLabel, clockTime, initials, kpisFrom, followFrom,
  type BxFilter, type BxMsg, type BxThread, type ChannelKey,
} from './bandeja-model';
import {
  outboxConfirmData, outboxPatchData, outboxRemoveData, inboxRemoveData, inboxUpdateData,
  inboxMarkThreadReadData, registerLeadReplyData, msgsBulkRemoveData,
} from './mensajeria-run';
import { Ctx98Menu, ctx98Point, type Ctx98Item, type Ctx98State } from './ctx98';
import { waMeLink, waRowLink } from './wa';
import { toWa164 } from '../../lib/phone-kind';

const CH_ICON: Record<ChannelKey, string> = { wa: 'wa', mail: 'mail', tg: 'tg', call: 'phone', note: 'pen', auto: 'spark' };

function ChIcon({ k, size }: { k: ChannelKey; size?: number }): React.JSX.Element {
  return (
    <span className={'bx-ch bx-ch--' + k} aria-hidden="true">
      <UiIcon name={CH_ICON[k]} size={size || 13} />
    </span>
  );
}

function Avatar({ name, biz }: { name: string; biz: BizItem | null }): React.JSX.Element {
  return (
    <span className="bx-ava" aria-hidden="true">
      <span className="bx-ava-txt">{initials(name)}</span>
      {biz ? <BizThumb biz={biz} className="bx-ava-img" /> : null}
    </span>
  );
}

const FILTERS: Array<{ id: BxFilter; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'out', label: 'Enviados' },
  { id: 'in', label: 'Recibidos' },
  { id: 'follow', label: 'Seguimiento' },
  { id: 'unread', label: 'Sin leer' },
  { id: 'error', label: 'Errores' },
];

const REPLY_CHANNELS = ['WhatsApp', 'Email', 'Telegram', 'Llamada', 'Nota'];

function fullDate(ts: number): string {
  return ts ? new Date(ts).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
}

function Bubble({ m, thread, biz, onCompose, onSelThread }: { m: BxMsg; thread?: BxThread | null; biz?: BizItem | null; onCompose?: (bizId: string) => void; onSelThread?: (t: BxThread) => void }): React.JSX.Element {
  const [ctx, setCtx] = useState<Ctx98State | null>(null);
  const copy = (): void => {
    const t = (m.subject ? m.subject + '\n\n' : '') + (m.body || m.label);
    void copyText(t).then((ok) => toast(ok ? 'Mensaje copiado' : 'No se pudo copiar', ok ? 'ok' : 'warn'));
  };
  const remove = (): void => {
    let ok = false;
    try {
      ok = window.confirm('¿Quitar este mensaje del historial? No se puede deshacer.');
    } catch {
      ok = false;
    }
    if (!ok) return;
    if (m.dir === 'out' ? outboxRemoveData(m.id) : inboxRemoveData(m.id)) toast('Mensaje quitado del historial');
  };
  const duplicar = (): void => {
    const t = (m.subject ? m.subject + '\n\n' : '') + (m.body || m.label);
    void copyText(t).then((ok) => {
      toast(ok ? 'Texto copiado: pégalo en la composición' : 'No se pudo copiar el texto', ok ? 'ok' : 'warn');
    });
    if (m.bizId && onCompose) onCompose(m.bizId);
  };
  const canConfirm = m.dir === 'out' && m.tone === 'opened' && m.chKey !== 'call';
  const peer = m.dir === 'out' ? m.to : m.from;
  const waPhone = biz && biz.phone ? toWa164(String(biz.phone), String(biz.cc || biz.country || '')) : '';
  const items: Ctx98Item[] = [
    { key: 'copy', label: 'Copiar mensaje', icon: 'copy', onPick: copy },
    { key: 'dup', label: 'Duplicar', hint: 'texto + composición', icon: 'pen', disabled: !(m.bizId && onCompose), onPick: duplicar },
  ];
  if (m.subject && m.chKey === 'mail') {
    items.push({ key: 'subj', label: 'Copiar asunto', icon: 'mail', hint: m.subject.slice(0, 16), onPick: () => void copyText(m.subject).then((ok) => toast(ok ? 'Asunto copiado' : 'No se pudo copiar', ok ? 'ok' : 'warn')) });
  }
  if (peer) {
    items.push({
      key: 'peer',
      label: m.dir === 'out' ? 'Copiar destinatario' : 'Copiar remitente',
      icon: 'send',
      hint: peer.slice(0, 20),
      onPick: () => void copyText(peer).then((ok) => toast(ok ? 'Dirección copiada' : 'No se pudo copiar', ok ? 'ok' : 'warn')),
    });
  }
  if (canConfirm) {
    items.push(
      { key: 'conf', label: 'Confirmar «Lo envié»', icon: 'check', onPick: () => { if (outboxConfirmData(m.id)) toast('Envío confirmado'); } },
      { key: 'disc', label: 'Marcar «No se envió»', icon: 'back', onPick: () => { if (outboxPatchData(m.id, { status: 'Descartado' })) toast('Marcado como no enviado'); } },
    );
  }
  if (m.dir === 'in' && m.tone === 'new') {
    items.push({ key: 'read', label: 'Marcar leído', icon: 'check', onPick: () => inboxUpdateData(m.id, 'Leído') });
  }
  if (waPhone && m.dir === 'out' && m.body) {
    items.push({
      key: 'wa',
      label: 'WhatsApp con este texto',
      icon: 'wa',
      onPick: () => {
        try {
          window.open(waMeLink(waPhone, m.body), '_blank', 'noopener');
        } catch {
          toast('No se pudo abrir WhatsApp', 'warn');
        }
      },
    });
  }
  if (m.statusHint) {
    items.push({ key: 'why', label: '¿Por qué este estado?', icon: 'info', onPick: () => toast(m.statusHint) });
  }
  if (thread && onSelThread) {
    items.push({ key: 'sel', label: 'Seleccionar esta conversación', icon: 'check', sep: true, onPick: () => onSelThread(thread) });
  }
  items.push({ key: 'del', label: 'Borrar mensaje', danger: true, icon: 'trash', onPick: remove });
  const who = m.dir === 'out' ? (m.to ? 'Para ' + m.to : '') : m.from ? 'De ' + m.from : '';
  return (
    <div
      className={'bx-msg bx-msg--' + m.dir + ' tone-' + m.tone}
      onContextMenu={(e) => {
        e.preventDefault();
        setCtx({ ...ctx98Point(e), items });
      }}
    >
      <div className="bx-bubble">
        <div className="bx-msg-head">
          <ChIcon k={m.chKey} />
          <span className="bx-msg-ch">{m.channel}{m.via ? ' · ' + m.via : ''}</span>
          {who ? <span className="bx-msg-who">{who}</span> : null}
        </div>
        {m.subject && m.chKey === 'mail' ? <b className="bx-subj">{m.subject}</b> : null}
        {m.body ? (
          <p className="bx-text">{m.body}</p>
        ) : (
          <p className="bx-text bx-text--meta">
            {m.label || (m.dir === 'in' ? 'Respuesta registrada sin texto' : 'Envío registrado')}
            <small>Registro sin texto guardado</small>
          </p>
        )}
        {m.tone === 'error' && m.statusHint ? <p className="bx-why">Motivo: {m.statusHint}</p> : null}
        <div className="bx-msg-foot">
          <time dateTime={m.ts ? new Date(m.ts).toISOString() : undefined} title={fullDate(m.ts)}>{clockTime(m.ts)}</time>
          <span className={'bx-st bx-st--' + m.tone} title={m.statusHint || undefined}>{m.statusText}</span>
          {m.by ? <span className="bx-by">· {m.by}</span> : null}
        </div>
      </div>
      <div className="bx-msg-acts">
        {m.dir === 'out' && m.tone === 'opened' && m.chKey !== 'call' ? (
          <>
            <button type="button" className="bx-act bx-act--ok" onClick={() => { if (outboxConfirmData(m.id)) toast('Envío confirmado'); }} title="Confirma que pulsaste Enviar en la app">
              <UiIcon name="check" size={13} />Lo envié
            </button>
            <button type="button" className="bx-act" onClick={() => { if (outboxPatchData(m.id, { status: 'Descartado' })) toast('Marcado como no enviado'); }}>
              No se envió
            </button>
          </>
        ) : null}
        {m.dir === 'in' && m.tone === 'new' ? (
          <button type="button" className="bx-act bx-act--ok" onClick={() => inboxUpdateData(m.id, 'Leído')}>
            <UiIcon name="check" size={13} />Leído
          </button>
        ) : null}
      </div>
      {ctx ? <Ctx98Menu st={ctx} onClose={() => setCtx(null)} /> : null}
    </div>
  );
}

function ThreadView({ t, biz, onBack, onCompose, onSelThread }: { t: BxThread; biz: BizItem | null; onBack: () => void; onCompose?: (bizId: string) => void; onSelThread?: (t: BxThread) => void }): React.JSX.Element {
  const [reply, setReply] = useState('');
  const [replyCh, setReplyCh] = useState('WhatsApp');
  const sub = [biz?.phone, biz?.email, biz?.city].filter(Boolean).join(' · ');
  const openFicha = (): void => {
    if (!biz) return;
    const f = resolveAct('openPlaceCard');
    if (typeof f === 'function') f(biz);
  };
  const submit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const txt = reply.trim();
    if (!txt) {
      toast('Escribe o pega la respuesta del lead', 'warn');
      return;
    }
    if (!t.bizId) {
      toast('Este hilo no está ligado a un negocio de la cartera', 'warn');
      return;
    }
    if (registerLeadReplyData(t.bizId, txt, replyCh).ok) setReply('');
  };
  
  const rows: ReactNode[] = [];
  let lastDay = '';
  t.msgs.forEach((m) => {
    const d = dayLabel(m.ts);
    if (d !== lastDay) {
      rows.push(<div key={'d' + m.ts + m.id} className="bx-day"><span>{d}</span></div>);
      lastDay = d;
    }
    rows.push(<Bubble key={m.dir + m.id + m.ts} m={m} thread={t} biz={biz} onCompose={onCompose} onSelThread={onSelThread} />);
  });
  return (
    <>
      <div className="bx-th-head">
        <button type="button" className="bx-back" onClick={onBack} aria-label="Volver a las conversaciones">
          <UiIcon name="back" size={16} />
        </button>
        <Avatar name={t.biz} biz={biz} />
        <div className="bx-th-id">
          <b>{t.biz}</b>
          <span>{sub || (t.bizId ? 'Sin teléfono ni email en la ficha' : 'Fuera de la cartera')}</span>
        </div>
        <div className="bx-th-acts">
          {t.unread ? (
            <button type="button" className="btn btn-mini" onClick={() => inboxMarkThreadReadData(t.bizId, t.biz)}>
              <UiIcon name="check" size={13} />Marcar leído
            </button>
          ) : null}
          {biz ? (
            <button type="button" className="btn btn-mini" onClick={openFicha}>
              <UiIcon name="info" size={13} />Ficha
            </button>
          ) : null}
          {t.bizId && onCompose ? (
            <button type="button" className="btn btn-mini btn-primary" onClick={() => onCompose(t.bizId)}>
              <UiIcon name="send" size={13} />Escribir
            </button>
          ) : null}
        </div>
      </div>
      <div className="bx-scroll" role="log" aria-label={'Conversación con ' + t.biz}>
        <div className="bx-scroll-in">{rows}</div>
      </div>
      <form className="bx-compose" onSubmit={submit}>
        <textarea
          className="bx-compose-txt"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="¿Te ha respondido? Pega aquí su mensaje o resume la llamada…"
          aria-label={'Respuesta de ' + t.biz}
          rows={2}
        />
        <div className="bx-compose-row">
          <select className="input bx-compose-ch" value={replyCh} onChange={(e) => setReplyCh(e.target.value)} aria-label="Canal por el que respondió">
            {REPLY_CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="btn btn-primary btn-mini" disabled={!reply.trim()}>
            <UiIcon name="inbox" size={13} />Registrar respuesta
          </button>
        </div>
      </form>
    </>
  );
}

export function Bandeja({ onCompose, tools }: { onCompose?: (bizId: string) => void; tools?: ReactNode }): React.JSX.Element {
  const outbox = useOutbox();
  const inbox = useInbox();
  const bizList = useBiz();
  const propBiz = usePropBiz();
  const [filter, setFilter] = useState<BxFilter>('all');
  const [query, setQuery] = useState('');
  const [selKey, setSelKey] = useState('');
  const [pane, setPane] = useState<'list' | 'thread'>('list');
  
  const [selMode, setSelMode] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [ctx, setCtx] = useState<Ctx98State | null>(null);

  const now = Date.now();
  const threads = buildThreads(outbox, inbox);
  const counts = countAll(threads);
  const kpi = kpisFrom(threads, now);
  const shown = filterThreads(threads, filter, query, now);
  const sel = shown.find((t) => t.key === selKey) || (propBiz ? shown.find((t) => t.bizId === String(propBiz)) : undefined) || shown[0] || null;
  const bizOf = (t: BxThread | null): BizItem | null => (t && t.bizId ? bizList.find((b) => b && String(b.id) === t.bizId) || null : null);
  const pick = (f: BxFilter): void => setFilter(filter === f ? 'all' : f);
  const toggleCheck = (k: string): void => {
    setChecked((c) => {
      const n = new Set(c);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  };
  const exitSel = (): void => {
    setSelMode(false);
    setChecked(new Set());
  };
  
  const removeThreads = (list: BxThread[]): void => {
    const outs: string[] = [];
    const inns: string[] = [];
    let nMsgs = 0;
    for (const t of list) {
      for (const m of t.msgs) (m.dir === 'out' ? outs : inns).push(m.id);
      nMsgs += t.msgs.length;
    }
    const label = list.length === 1 ? 'esta conversación' : list.length + ' conversaciones';
    let ok = false;
    try {
      ok = window.confirm('¿Quitar ' + label + ' del historial (' + nMsgs + ' mensajes)? No se puede deshacer.');
    } catch {
      ok = false;
    }
    if (!ok) return;
    msgsBulkRemoveData(outs, inns);
    exitSel();
    toast('Quitadas del historial: ' + nMsgs + ' mensajes');
  };
  const removeChecked = (): void => {
    const list = shown.filter((t) => checked.has(t.key));
    if (list.length) removeThreads(list);
  };
  const selectThisThread = (t: BxThread): void => {
    setSelMode(true);
    setChecked(new Set([t.key]));
    setPane('list');
    toast('Modo selección: 1 marcada');
  };
  
  const convTextOf = (t: BxThread): string =>
    t.msgs
      .map((m) => {
        const body = ((m.subject && m.chKey === 'mail' ? '[' + m.subject + '] ' : '') + (m.body || m.label || '')).replace(/\s+/g, ' ').trim();
        return fullDate(m.ts) + ' · ' + m.channel + ' · ' + (m.dir === 'out' ? 'Tú' : 'Lead') + ': ' + body;
      })
      .join('\n');
  const threadItems = (t: BxThread, biz: BizItem | null): Ctx98Item[] => {
    const oc = onCompose;
    const its: Ctx98Item[] = [
      { key: 'open', label: 'Abrir conversación', icon: 'send', onPick: () => { setSelKey(t.key); setPane('thread'); } },
    ];
    if (t.bizId && oc) {
      its.push({ key: 'write', label: 'Escribir al negocio', icon: 'pen', onPick: () => oc(t.bizId) });
    }
    const waLink = biz && biz.phone ? waRowLink(String(biz.phone), String(biz.cc || biz.country || ''), t.biz) : '';
    if (waLink) {
      its.push({
        key: 'wa',
        label: 'Abrir en WhatsApp',
        icon: 'wa',
        hint: String(biz ? biz.phone : ''),
        onPick: () => {
          try {
            window.open(waLink, '_blank', 'noopener');
          } catch {
            toast('No se pudo abrir WhatsApp', 'warn');
          }
        },
      });
    }
    if (t.unread) {
      its.push({ key: 'read', label: 'Marcar todo leído', icon: 'check', onPick: () => { const n = inboxMarkThreadReadData(t.bizId, t.biz); toast(n ? 'Marcadas ' + n + ' como leídas' : 'Nada por leer'); } });
    }
    if (biz && biz.phone) {
      const tel = String(biz.phone);
      its.push({ key: 'tel', label: 'Copiar teléfono', icon: 'phone', hint: tel, onPick: () => void copyText(tel).then((ok) => toast(ok ? 'Teléfono copiado' : 'No se pudo copiar', ok ? 'ok' : 'warn')) });
    }
    if (biz && biz.email) {
      const em = String(biz.email);
      its.push({ key: 'mail', label: 'Copiar email', icon: 'mail', hint: em, onPick: () => void copyText(em).then((ok) => toast(ok ? 'Email copiado' : 'No se pudo copiar', ok ? 'ok' : 'warn')) });
    }
    if (biz) {
      its.push({
        key: 'ficha',
        label: 'Ver ficha',
        icon: 'info',
        onPick: () => {
          const f = resolveAct('openPlaceCard');
          if (typeof f === 'function') f(biz);
        },
      });
      its.push({ key: 'name', label: 'Copiar nombre', icon: 'copy', hint: t.biz.slice(0, 18), onPick: () => void copyText(t.biz).then((ok) => toast(ok ? 'Nombre copiado' : 'No se pudo copiar', ok ? 'ok' : 'warn')) });
    }
    its.push({ key: 'conv', label: 'Copiar conversación', icon: 'copy', hint: t.msgs.length + ' líneas', onPick: () => void copyText(convTextOf(t)).then((ok) => toast(ok ? 'Conversación copiada' : 'No se pudo copiar', ok ? 'ok' : 'warn')) });
    its.push({ key: 'sel', label: 'Seleccionar esta conversación', icon: 'check', sep: true, onPick: () => selectThisThread(t) });
    its.push({ key: 'del', label: 'Borrar conversación', danger: true, icon: 'trash', onPick: () => removeThreads([t]) });
    return its;
  };
  
  const tiles: Array<{ k: string; n: string; label: string; sub: string; f?: BxFilter; hot?: boolean }> = [
    { k: 'threads', n: String(kpi.threads), label: 'Conversaciones', sub: counts.out + ' enviados · ' + counts.in + ' recibidos', f: 'all' },
    { k: 'rate', n: kpi.rate === null ? 'N/D' : kpi.rate + ' %', label: 'Tasa de respuesta', sub: kpi.contacted ? kpi.replied + ' de ' + kpi.contacted + ' negocios contactados' : 'Sin envíos todavía', f: 'in' },
    { k: 'follow', n: String(kpi.follow), label: 'Seguimiento', sub: 'Dos días o más sin respuesta', f: 'follow', hot: kpi.follow > 0 },
    { k: 'unread', n: String(counts.unread), label: 'Sin leer', sub: 'Respuestas por revisar', f: 'unread', hot: counts.unread > 0 },
    { k: 'error', n: String(counts.errors), label: 'Errores de envío', sub: counts.opened ? counts.opened + ' por confirmar' : 'Envíos rechazados', f: 'error', hot: counts.errors > 0 },
  ];

  return (
    <div className="bx" data-pane={pane}>
      <div className="bx-kpis" role="group" aria-label="Resumen de conversaciones">
        {tiles.map((t) => (
          <button
            key={t.k}
            type="button"
            className={'bx-kpi bx-kpi--' + t.k + (t.hot ? ' is-hot' : '') + (t.f && filter === t.f && t.f !== 'all' ? ' is-on' : '')}
            onClick={() => t.f && (t.f === 'all' ? setFilter('all') : pick(t.f))}
            aria-pressed={t.f && t.f !== 'all' ? filter === t.f : undefined}
          >
            <span className="bx-kpi-label">{t.label}</span>
            <b className="bx-kpi-n">{t.n}</b>
            <span className="bx-kpi-sub">{t.sub}</span>
          </button>
        ))}
      </div>
      <div className="bx-top">
        <div className="bx-seg" role="group" aria-label="Filtrar conversaciones">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={filter === f.id ? 'is-on' : undefined} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="bx-tools">
          <label className="bx-search">
            <UiIcon name="search" size={14} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar negocio o texto" aria-label="Buscar en la bandeja" />
          </label>
          <button
            type="button"
            className={'btn btn-mini' + (selMode ? ' is-on' : '')}
            aria-pressed={selMode}
            disabled={!threads.length}
            onClick={() => (selMode ? exitSel() : setSelMode(true))}
            title="Seleccionar conversaciones para quitarlas en bloque"
          >
            {selMode ? 'Salir de selección' : 'Seleccionar'}
          </button>
          {tools}
        </div>
      </div>
      {selMode && threads.length ? (
        <div className="bx-selbar" role="toolbar" aria-label="Quitar en bloque las conversaciones seleccionadas">
          <b>{checked.size ? checked.size + (checked.size === 1 ? ' seleccionada' : ' seleccionadas') : 'Marca las casillas de la lista'}</b>
          <button type="button" className="btn btn-mini btn-danger" disabled={!checked.size} onClick={removeChecked}>
            <UiIcon name="trash" size={13} />Eliminar seleccionadas
          </button>
          <button type="button" className="btn btn-mini" onClick={exitSel}>Cancelar</button>
        </div>
      ) : null}
      {threads.length === 0 ? (
        <div className="bx-empty">
          <span className="bx-empty-ico" aria-hidden="true"><UiIcon name="inbox" size={26} /></span>
          <b>Aún no hay conversaciones</b>
          <p>Cada WhatsApp, email o Telegram que envíes desde MiaLike aparecerá aquí con su texto y su estado. Las respuestas que registres (o los emails que lleguen a tu buzón conectado) se verán en el mismo hilo.</p>
        </div>
      ) : (
        <div className="bx-body" data-size={shown.length <= 4 && (!sel || sel.msgs.length <= 3) ? 's' : undefined}>
          <div className="bx-list" role="list" aria-label="Conversaciones">
            {shown.length === 0 ? <p className="bx-none">Nada coincide con el filtro.</p> : null}
            {shown.map((t) => {
              const on = !!sel && sel.key === t.key;
              return (
                <div key={t.key} role="listitem" className="bx-row">
                  {selMode ? (
                    <label className="bx-check">
                      <input
                        type="checkbox"
                        checked={checked.has(t.key)}
                        onChange={() => toggleCheck(t.key)}
                        aria-label={'Seleccionar conversación con ' + t.biz}
                      />
                    </label>
                  ) : null}
                  <button
                    type="button"
                    className={'bx-item' + (on ? ' is-on' : '') + (t.unread ? ' has-unread' : '')}
                    aria-current={on ? 'true' : undefined}
                    onClick={() => { if (selMode) { toggleCheck(t.key); return; } setSelKey(t.key); setPane('thread'); }}
                    onContextMenu={(e) => { e.preventDefault(); setCtx({ ...ctx98Point(e), items: threadItems(t, bizOf(t)) }); }}
                  >
                    <Avatar name={t.biz} biz={bizOf(t)} />
                    <span className="bx-item-main">
                      <span className="bx-item-top">
                        <b>{t.biz}</b>
                        <time title={fullDate(t.last.ts)}>{relTime(t.last.ts)}</time>
                      </span>
                      <span className="bx-item-prev">
                        {t.last.dir === 'out' ? <span className="bx-you">Tú:</span> : null}
                        {previewText(t.last)}
                      </span>
                      <span className="bx-item-tags">
                        {t.channels.slice(0, 4).map((k) => <ChIcon key={k} k={k} size={12} />)}
                        <span className={'bx-st bx-st--' + t.last.tone}>{t.last.statusText}</span>
                        {(() => {
                          const fw = followFrom(t, {}, now);
                          return fw.st === 'Esperando respuesta' ? <span className="bx-follow" title={fw.tip}>Seguimiento · {fw.days}d</span> : null;
                        })()}
                        {t.errors ? <span className="bx-badge bx-badge--err" title="Envíos con error">{t.errors}</span> : null}
                        {t.unread ? <span className="bx-badge" title="Sin leer">{t.unread}</span> : null}
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="bx-thread">
            {sel ? (
              <ThreadView key={sel.key} t={sel} biz={bizOf(sel)} onBack={() => setPane('list')} onCompose={onCompose} onSelThread={selectThisThread} />
            ) : (
              <div className="bx-empty bx-empty--thread"><b>Elige una conversación</b></div>
            )}
          </div>
        </div>
      )}
      {ctx ? <Ctx98Menu st={ctx} onClose={() => setCtx(null)} /> : null}
    </div>
  );
}
