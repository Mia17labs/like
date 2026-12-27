import type { ActName } from '../../lib/actNames';
import { useEffect, useState } from 'react';
import { stageLabel } from '../sistema/stages';
import { teamFileUrl } from '../../lib/team-chat';

import { goProposalFor as callGoProp } from '../comercial/comercial';
import { consensusOf } from '../../lib/iascore';
import { shortDateTimeEs } from './dates';

import { resolveAct } from '../../lib/events';
function callDiag(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export interface CalDay {
iso: string;
day: number;
cls: string;
nEv: number;
}

export interface DayEvent {
id?: string;
time?: string;
title?: string;
userName?: string;
note?: string;
}

export interface NotesUser {
id?: string;
name?: string;
email?: string;
role?: string;
selected?: boolean;
}

export interface ChatMsg {
userId?: string;
userName?: string;
avatar?: string;
ts?: number;
text?: string;
mine?: boolean;
when?: string;
file?: { path: string; name: string; mime: string; size: number };
}

export function DayEvents({ evs, onDelete }: { evs: DayEvent[]; onDelete?: (id: string) => void }): React.JSX.Element {
  if (!evs.length) {
    return <p className="empty">Sin eventos este día.</p>;
  }
  return (
    <>
{evs.map((e, i) => (
        <div key={i} className="agx-ev">
<div>
<b>{e.time || ''}{' · ' + e.title}</b>
<span className="dim">{e.userName}{e.note ? ' · ' + e.note : ''}</span>
</div>
<button type="button" className="btn btn-mini" data-arg={e.id} onClick={onDelete ? () => onDelete(e.id as string) : undefined}>
Quitar
          </button>
</div>
      ))}
</>
  );
}

export interface AgendaBiz {
id?: string;
name?: string;
city?: string;
stage?: string;
prob?: number | null;
followNote?: string;
nextFollowAt?: number;

rating?: number | null;
score?: unknown;
scoreSource?: unknown;
}

export interface AgendaBlock {
title: string;
kind: string;
empty: string;
rows: AgendaBiz[];
}

const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function CalGrid({ pads, days, onSelect }: { pads: number; days: CalDay[]; onSelect?: (iso: string) => void }): React.JSX.Element {
  return (
    <>
{DOW.map((d) => (
        <div key={d} className="agx-cal-dow">
{d}
</div>
      ))}
{Array.from({ length: pads }, (_, i) => (
        <div key={'p' + i} className="agx-cal-cell empty"></div>
      ))}
{days.map((d) => (
        <button key={d.iso} type="button" className={d.cls} data-arg={d.iso} onClick={onSelect ? () => onSelect(d.iso) : undefined}>
<span>{d.day}</span>
{d.nEv ? <i>{d.nEv}</i> : null}
</button>
      ))}
</>
  );
}

export function NotesUsers({ users, onSelect }: { users: NotesUser[]; onSelect?: (id: string) => void }): React.JSX.Element {
  if (!users.length) {
    return <p className="empty">Sin usuarios</p>;
  }
  return (
    <>
{users.map((u, i) => (
        <button key={i} type="button" className={'agx-user-item' + (u.selected ? ' on' : '')} data-arg={u.id} onClick={onSelect ? () => onSelect(u.id as string) : undefined}>
<b>{u.name || u.id}</b>
<em>{u.role || ''}</em>
</button>
      ))}
</>
  );
}

export function TeamChat({ msgs }: { msgs: ChatMsg[] }): React.JSX.Element {
  if (!msgs.length) {
    return <p className="empty">Aún no hay mensajes. Escribe el primero.</p>;
  }
  return (
    <>
{msgs.map((m, i) => (
        <div key={i} className={'agx-msg' + (m.mine ? ' mine' : '')}>
<div className="agx-msg-h">
{m.avatar ? <img src={m.avatar} alt="" width="20" height="20" loading="lazy" /> : null}
<b>{m.userName}</b>
<span>{m.when}</span>
</div>
<p>{m.text}</p>
{m.file && m.file.path ? <ChatFileView file={m.file} /> : null}
        </div>
      ))}
</>
  );
}

export function ChatFileView({ file }: { file: NonNullable<ChatMsg['file']> }): React.JSX.Element {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let alive = true;
    void teamFileUrl(file.path).then((u) => {
      if (alive && u) setUrl(u);
    });
    return () => { alive = false; };
  }, [file.path]);
  const isImg = (file.mime || '').indexOf('image/') === 0;
  const kb = file.size > 0 ? ' · ' + formatFileSize(file.size) : '';
  if (!url) {
    return <span className="dim small">{file.name}{kb} (cargando…)</span>;
  }
  if (isImg) {
    return (
      <a href={url} target="_blank" rel="noopener">
        <img src={url} alt={file.name} className="agx-msg-img" loading="lazy" />
      </a>
    );
  }
  return (
    <span>
      <a href={url} target="_blank" rel="noopener">
        {file.name}
      </a>
      <span className="dim small">{kb}</span>
    </span>
  );
}

function formatFileSize(n: number): string {
  try {
    if (n >= 1048576) return (Math.round((n / 1048576) * 10) / 10) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  } catch {
    return '';
  }
}

export interface SummaryData {
due: number;
soon: number;
touches: number;
target: number;
props: number;
}

export function AgendaSummary({ s }: { s: SummaryData }): React.JSX.Element {
  return (
    <>
      <div className="agenda-outlook">
        <p>{s.due ? <><b>{s.due}</b> {s.due === 1 ? 'seguimiento vencido' : 'seguimientos vencidos'}</> : 'Seguimientos al día'}</p>
        <span>{s.soon ? `${s.soon} en las próximas 48 h` : 'Ninguno previsto en las próximas 48 h'}</span>
      </div>
      <div className="agenda-week">
        <h3>Esta semana</h3>
        <div><span>Toques</span><b>{s.touches}/{s.target}</b></div>
        {s.target > 0 && <progress aria-label="Objetivo semanal de toques" max={s.target} value={s.touches} />}
        <div><span>Propuestas</span><b>{s.props}</b></div>
      </div>
    </>
  );
}

function AgendaRow({ b, kind, onComplete, onSnooze }: { b: AgendaBiz; kind: string; onComplete?: (id: string) => void; onSnooze?: (id: string) => void }): React.JSX.Element {
  const overdue = b.nextFollowAt && b.nextFollowAt <= Date.now();
  const when = b.nextFollowAt
? shortDateTimeEs(b.nextFollowAt)
: '—';
  const ia = consensusOf(b);
  return (
    <div className={'agenda-row' + (overdue ? ' overdue' : '')}>
<div className="agenda-main">
<b>{b.name}</b>
<span className="dim">{b.city || ''}{' · ' + String(stageLabel(b.stage))}</span>
{ia ? <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span> : b.rating ? <span className="kan-rate" title="Rating real medido">{b.rating} ★</span> : null}
{b.followNote ? <span className="agenda-note">{b.followNote}</span> : null}
<span className="agenda-when">
{overdue ? 'Vencido ' : null}
{when}
</span>
</div>
<div className="agenda-actions">
<button type="button" className="btn btn-mini btn-primary" data-arg={b.id} onClick={() => callDiag('openDiagnosis', b.id)}>
Diagnóstico
        </button>
<button type="button" className="btn btn-mini" data-arg={b.id} onClick={() => callGoProp(b.id)}>
Propuesta
        </button>
{kind === 'due' || kind === 'seg' ? (
          <>
<button type="button" className="btn btn-mini" data-arg={b.id} onClick={onComplete && b.id ? () => (onComplete as (id: string) => void)(b.id as string) : undefined}>
Hecho
            </button>
<button type="button" className="btn btn-mini" data-args={'["' + b.id + '",1]'} onClick={onSnooze && b.id ? () => (onSnooze as (id: string) => void)(b.id as string) : undefined}>
+1 día
            </button>
</>
        ) : null}
</div>
</div>
  );
}

export function AgendaBody({ blocks, onComplete, onSnooze }: { blocks: AgendaBlock[]; onComplete?: (id: string) => void; onSnooze?: (id: string) => void }): React.JSX.Element {
  return (
    <>
{blocks.map((bl, i) => (
        <div key={i} className="agenda-block">
<div className="agenda-block-h">
<span>{bl.title}</span>
{bl.rows.length ? <i className="agx-count">{bl.rows.length}</i> : null}
</div>
{bl.rows.length ? (
            <>
{bl.rows.map((b, j) => (
                <AgendaRow key={j} b={b} kind={bl.kind} onComplete={onComplete} onSnooze={onSnooze} />
              ))}
</>
          ) : (
            <p className="empty">{bl.empty}</p>
          )}
</div>
      ))}
</>
  );
}

export function UserOptions({ users }: { users: { id?: string; label?: string }[]; selected?: string | null }): React.JSX.Element {
  if (!users.length) {
    return <option value="">—</option>;
  }

  return (
    <>
{users.map((u, i) => (
        <option key={i} value={u.id}>
{u.label}
</option>
      ))}
</>
  );
}

import {
agendaCountData as _agendaCountData,
agendaEnsureData as _agendaEnsureData,
setAgendaTabData as _setAgendaTabData,
agendaActionData as _agendaActionData,
weekEnsureData as _weekEnsureData,
weekBumpData as _weekBumpData,
calShiftMonthData as _calShiftMonthData,
calGoTodayData as _calGoTodayData,
calSelectDayData as _calSelectDayData,
usersForSelect as _usersForSelect,
calAddEventData as _calAddEventData,
calDeleteEventData as _calDeleteEventData,
selectNotesUserData as _selectNotesUserData,
saveUserNoteData as _saveUserNoteData,
} from './agenda-run';
import { getAgendaTab as _getAgendaTab } from '../../store/slices/agendaTab';
import { getNotesUserId as _getNotesUserId } from '../../store/slices/notesUserId';

function _qs(sel: string): HTMLInputElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) as HTMLInputElement | null : null;
  } catch {
    return null;
  }
}

import { persist as _persistDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { currentUser as _currentUserDirect } from './auth-run';

function _persist(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

export function agendaCount(): number {
  return _agendaCountData();
}
export function agendaEnsure(): void {
_agendaEnsureData();
}
export function weekEnsure() {
  return _weekEnsureData();
}
export function weekBump(kind?: string): void {
_weekBumpData(kind as string);
}
export function agendaAction(id?: unknown, action?: unknown): void {
_agendaActionData(id as string, action as string);
}

export function setAgendaTab(tab?: string, _btn?: unknown): void {
_setAgendaTabData(tab);
_persist();
renderAgenda();
}
export function renderCalendar(): void {
agendaEnsure();
}
export function renderUserNotes(): void {
agendaEnsure();
  const users = _usersForSelect();
  let nid = null;
  try {
nid = _getNotesUserId();
  } catch {
nid = null;
  }
  const u = users.find(function (x) {
    return String(x.id) === String(nid);
  }) || null;
  if (u) {
_selectNotesUserData(u.id ?? null);
  } else {
    const u2 = _currentUserDirect();
_selectNotesUserData((u2 && u2.id) || null);
  }
}
export function renderTeamChat(): void {
agendaEnsure();
}
export function renderAgenda(): void {
agendaEnsure();
  let tab = null;
  try {
tab = _getAgendaTab() || 'hoy';
  } catch {
tab = 'hoy';
  }
  if (tab === 'cal') {
renderCalendar();
    return;
  }
  if (tab === 'notes') {
renderUserNotes();
    return;
  }
  if (tab === 'chat') {
renderTeamChat();
    return;
  }

}

export function calShiftMonth(delta?: number): void {
_calShiftMonthData(delta);
_persist();
renderCalendar();
}
export function calGoToday(): void {
_calGoTodayData();
_persist();
renderCalendar();
}
export function calSelectDay(iso?: string): void {
_calSelectDayData(iso as string);
_persist();
renderCalendar();
}
export function calAddEvent(): void {
  const title = ((_qs('#calEvTitle')?.value) || '').trim();
  const r = _calAddEventData({
title: title,
time: ((_qs('#calEvTime')?.value) || '10:00'),
userId: ((_qs('#calEvUser')?.value) || ''),
note: ((_qs('#calEvNote')?.value) || '').trim(),
  });
  if (!r.ok) return;
  if (_qs('#calEvTitle')) (_qs('#calEvTitle') as HTMLInputElement).value = '';
  if (_qs('#calEvNote')) (_qs('#calEvNote') as HTMLInputElement).value = '';
renderCalendar();
}
export function calDeleteEvent(id?: string): void {
_calDeleteEventData(id);
renderCalendar();
}
export function selectNotesUser(id?: string): void {
_selectNotesUserData(id ?? null);
renderUserNotes();
}
export function saveUserNote(): void {
  const r = _saveUserNoteData(((_qs('#notesEditor')?.value) || ''));
  if (!r.ok) return;
renderUserNotes();
}
