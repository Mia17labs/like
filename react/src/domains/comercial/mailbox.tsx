
import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { useConn } from '../../store/slices/conn';
import { useBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { useOutbox } from '../../store/slices/outbox';
import { useInbox } from '../../store/slices/inbox';
import { useServerKey } from '../../lib/use-server-key';
import { sbOn } from '../../lib/prov-fetch';
import { toast } from '../../lib/dom';
import { UiIcon } from '../sistema/ui-icons';
import { BizThumb } from '../captura/bizthumb';
import { fetchMailbox, matchMailToBiz, type InMail } from './mail-route';
import { linkMailToBizData } from './mensajeria-run';
import { initials, relTime } from './bandeja-model';

const MailSetup = lazy(() => import('./mailsetup').then((m) => ({ default: m.MailSetup })));

const WINDOW_DAYS = 30;
type MbFilter = 'all' | 'leads' | 'other';

function fullDate(ts: number): string {
  return ts ? new Date(ts).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
}

function Sender({ m, biz }: { m: InMail; biz: BizItem | null }): React.JSX.Element {
  return (
    <span className="bx-ava" aria-hidden="true">
      <span className="bx-ava-txt">{initials(biz?.name || m.fromName || m.from)}</span>
      {biz ? <BizThumb biz={biz} className="bx-ava-img" /> : null}
    </span>
  );
}

export function Mailbox({ onCompose }: { onCompose?: (bizId: string) => void }): React.JSX.Element {
  const c = useConn();
  const hasBox = useServerKey('mailbox');
  const bizList = useBiz();
  const outbox = useOutbox();
  const inbox = useInbox();
  const connected = sbOn() && hasBox && !!c.inHost;
  const [msgs, setMsgs] = useState<InMail[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MbFilter>('all');
  const [pane, setPane] = useState<'list' | 'thread'>('list');
  const [setup, setSetup] = useState(false);
  const [linkTo, setLinkTo] = useState('');
  const alive = useRef(true);

  const load = (): void => {
    if (busy) return;
    setBusy(true);
    setErr('');
    fetchMailbox(Date.now() - WINDOW_DAYS * 86400000, 40)
      .then((list) => {
        if (!alive.current) return;
        setMsgs(list.slice().sort((a, b) => (b.date || 0) - (a.date || 0)));
      })
      .catch((e: unknown) => {
        if (alive.current) setErr(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (alive.current) setBusy(false);
      });
  };

  
  const firstLoad = useRef(false);
  const watch = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    alive.current = true;
    if (!firstLoad.current) {
      firstLoad.current = true;
      load();
    }
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!connected) {
    return (
      <div className="mb">
        <div className="bx-empty mb-empty">
          <span className="bx-empty-ico" aria-hidden="true"><UiIcon name="mail" size={26} /></span>
          <b>Tu correo, aquí dentro</b>
          <p>
            Conecta tu buzón (Gmail, Zoho, Hostinger…) y verás los emails que te llegan, con los de tu cartera
            señalados para pasarlos a su conversación. {sbOn() ? '' : 'Necesita el modo servidor (sesión con tu cuenta MiaLike).'}
          </p>
          {setup ? null : (
            <button type="button" className="btn btn-primary btn-mini" onClick={() => setSetup(true)}>
              <UiIcon name="plug" size={13} />Conectar buzón
            </button>
          )}
        </div>
        {setup ? (
          <Suspense fallback={<div className="ms ms--loading" role="status">Cargando conexión de correo…</div>}>
            <MailSetup onClose={() => setSetup(false)} />
          </Suspense>
        ) : null}
      </div>
    );
  }

  const linked = new Set(inbox.map((i) => String(i.msgId || '')).filter(Boolean));
  const rows = (msgs || []).map((m) => {
    const bizId = matchMailToBiz(m, bizList, outbox);
    const biz = bizId ? bizList.find((b) => String(b.id) === bizId) || null : null;
    return { m, biz, inThread: linked.has(m.id) };
  });
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => {
    if (filter === 'leads' && !r.biz) return false;
    if (filter === 'other' && r.biz) return false;
    if (!q) return true;
    return [r.m.from, r.m.fromName, r.m.subject, r.m.snippet, r.biz?.name].some((v) => String(v || '').toLowerCase().includes(q));
  });
  const nLeads = rows.filter((r) => r.biz).length;
  const cur = shown.find((r) => r.m.id === sel) || shown[0] || null;

  const link = (bizId: string, m: InMail): void => {
    const r = linkMailToBizData(bizId, m);
    if (!r.ok) toast('No se pudo pasar a la conversación', 'warn');
    else toast(r.dup ? 'Ya estaba en la conversación' : 'Email añadido a la conversación', 'ok');
  };

  return (
    <div className="bx mb" data-pane={pane} ref={watch}>
      <div className="bx-top">
        <div className="bx-seg" role="group" aria-label="Filtrar correo">
          {([['all', 'Todo', rows.length], ['leads', 'De tu cartera', nLeads], ['other', 'Otros', rows.length - nLeads]] as Array<[MbFilter, string, number]>).map(([id, label, n]) => (
            <button key={id} type="button" className={filter === id ? 'is-on' : undefined} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span className="mb-n">{n}</span>
            </button>
          ))}
        </div>
        <div className="bx-tools">
          <label className="bx-search">
            <UiIcon name="search" size={14} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar remitente o asunto" aria-label="Buscar en el correo" />
          </label>
          <button type="button" className="btn btn-mini" onClick={load} disabled={busy} title={'Leer ' + String(c.inUser || '') + ' (' + String(c.inProto || '').toUpperCase() + ')'}>
            <UiIcon name="refresh" size={13} />{busy ? 'Leyendo…' : 'Actualizar'}
          </button>
        </div>
      </div>
      <p className="mb-meta">
        <UiIcon name="inbox" size={13} />
        {String(c.inUser || c.smtpFrom || 'Tu buzón')} · {String(c.inProto || '').toUpperCase()} · últimos {WINDOW_DAYS} días
      </p>
      {err ? <p className="bx-why mb-err" role="alert">Buzón: {err}</p> : null}
      {msgs === null && busy ? (
        <div className="bx-empty" role="status"><b>Leyendo tu buzón…</b></div>
      ) : rows.length === 0 && !err ? (
        <div className="bx-empty"><b>Bandeja vacía</b><p>No hay emails en los últimos {WINDOW_DAYS} días.</p></div>
      ) : (
        <div className="bx-body">
          <div className="bx-list" role="list" aria-label="Emails">
            {shown.length === 0 ? <p className="bx-none">Nada coincide con el filtro.</p> : null}
            {shown.map((r) => {
              const on = !!cur && cur.m.id === r.m.id;
              return (
                <div key={r.m.id} role="listitem">
                  <button type="button" className={'bx-item' + (on ? ' is-on' : '')} aria-current={on ? 'true' : undefined} onClick={() => { setSel(r.m.id); setPane('thread'); setLinkTo(''); }}>
                    <Sender m={r.m} biz={r.biz} />
                    <span className="bx-item-main">
                      <span className="bx-item-top">
                        <b>{r.m.fromName || r.m.from}</b>
                        <time title={fullDate(r.m.date)}>{relTime(r.m.date)}</time>
                      </span>
                      <span className="mb-subj">{r.m.subject || '(sin asunto)'}</span>
                      <span className="bx-item-prev">{r.m.snippet || r.m.text.slice(0, 140)}</span>
                      {r.biz ? <span className="mb-lead">{r.biz.name}{r.inThread ? ' · en conversación' : ''}</span> : null}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="bx-thread">
            {cur ? (
              <>
                <div className="bx-th-head">
                  <button type="button" className="bx-back" onClick={() => setPane('list')} aria-label="Volver a la lista de emails">
                    <UiIcon name="back" size={16} />
                  </button>
                  <Sender m={cur.m} biz={cur.biz} />
                  <div className="bx-th-id">
                    <b>{cur.m.fromName || cur.m.from}</b>
                    <span>{cur.m.from}{cur.biz ? ' · ' + cur.biz.name : ''}</span>
                  </div>
                  <div className="bx-th-acts">
                    {cur.biz && !cur.inThread ? (
                      <button type="button" className="btn btn-mini btn-primary" onClick={() => link(String(cur.biz?.id), cur.m)}>
                        <UiIcon name="inbox" size={13} />Pasar a la conversación
                      </button>
                    ) : null}
                    {cur.biz && onCompose ? (
                      <button type="button" className="btn btn-mini" onClick={() => onCompose(String(cur.biz?.id))}>
                        <UiIcon name="send" size={13} />Responder
                      </button>
                    ) : null}
                  </div>
                </div>
                <article className="mb-read" aria-label={'Email: ' + (cur.m.subject || 'sin asunto')}>
                  <header>
                    <h4>{cur.m.subject || '(sin asunto)'}</h4>
                    <time dateTime={cur.m.date ? new Date(cur.m.date).toISOString() : undefined}>{fullDate(cur.m.date)}</time>
                  </header>
                  <div className="mb-text">{cur.m.text || cur.m.snippet || 'Sin texto legible.'}</div>
                </article>
                {!cur.biz ? (
                  <div className="bx-compose mb-link">
                    <label htmlFor="mbLinkBiz">¿Es de un negocio de tu cartera?</label>
                    <div className="bx-compose-row">
                      <select id="mbLinkBiz" className="input" value={linkTo} onChange={(e) => setLinkTo(e.target.value)}>
                        <option value="">Elige el negocio…</option>
                        {bizList.filter((b) => b && b.id != null).map((b) => <option key={String(b.id)} value={String(b.id)}>{b.name}</option>)}
                      </select>
                      <button type="button" className="btn btn-primary btn-mini" disabled={!linkTo} onClick={() => link(linkTo, cur.m)}>
                        Vincular
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="bx-empty bx-empty--thread"><b>Elige un email</b></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
