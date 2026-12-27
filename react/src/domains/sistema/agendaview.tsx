const TABS = [
  { tab: 'hoy', label: 'Hoy' },
  { tab: 'cal', label: 'Calendario' },
  { tab: 'notes', label: 'Notas' },
  { tab: 'chat', label: 'Chat equipo' },
];

import { useEffect, useRef, useState } from 'react';

import { followsDueData, followsUpcomingData } from './ops-data';
import { visible as visibleData } from '../intel/domain';
import { completeFollowData, snoozeFollowData } from './ops-run';

import { currentUser } from './auth-run';
import { avatarSrcOk } from '../../lib/ai-team';


import { useView } from '../../store/slices/view';

import { useAgendaTab } from '../../store/slices/agendaTab';

import {
setAgendaTab,
calShiftMonth,
calGoToday,
calSelectDay,
calDeleteEvent,
calAddEvent,
selectNotesUser,
saveUserNote,
} from './agenda';
import { weekEnsureData } from './agenda-run';

import { sendTeamChat } from '../comercial/comercial';
import { stageTeamChatFile } from '../comercial/chat-files';
import { supabaseReady } from '../../lib/supabase';
import { loadTeamChatHistory, startTeamChatFeed } from '../../lib/team-chat';
import { useCal } from '../../store/slices/cal';
import { useUsers } from '../../store/slices/users';
import { isoDate, shortDateTimeEs, dateTimeEs } from './dates';
import { CalGrid, DayEvents, UserOptions, NotesUsers, TeamChat, AgendaSummary, AgendaBody } from './agenda';
import { useNotesUserId } from '../../store/slices/notesUserId';
import { useUserNotes } from '../../store/slices/userNotes';
import { useTeamChat } from '../../store/slices/teamChat';

import { useBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { isHotBiz } from './bizpred';
import { callHelpToggle } from './help';

function calParts(ym: string | null): { y: number; m: number } | null {
  if (!ym) return null;
  const p = String(ym).split('-');
  const y = parseInt(p[0], 10), m = parseInt(p[1], 10) - 1;
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 0 || m > 11) return null;
  return { y, m };
}

export function AgendaView(): React.JSX.Element {
  const view = useView();
  const tab = useAgendaTab() || 'hoy';
  const chatRef = useRef<HTMLDivElement | null>(null);
  const cal = useCal();
  const users = useUsers();
  const cp = calParts(cal.ym);
  const now = new Date();
  const today = isoDate(now);
  const monthLabel = cp ? new Date(cp.y, cp.m, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }) : '—';
  const daysIn = cp ? new Date(cp.y, cp.m + 1, 0).getDate() : 0;
  const startPad = cp ? (new Date(cp.y, cp.m, 1).getDay() + 6) % 7 : 0;
  const evs = Array.isArray(cal.events) ? cal.events : [];
  const days = cp
? Array.from({ length: daysIn }, (_, k) => {
        const day = k + 1;
        const iso = cp.y + '-' + String(cp.m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
        const nEv = evs.filter((e) => e && e.date === iso).length;
        return {
iso: iso,
day: day,
cls: 'agx-cal-cell' + (iso === cal.day ? ' on' : '') + (iso === today ? ' today' : ''),
nEv: nEv,
        };
      })
: [];
  const dayEvs = evs
    .filter((e) => e && e.date === cal.day)
    .sort((a, b) => String(a.time).localeCompare(String(b.time)))
    .map((e) => {
      const un = (users || []).find((u) => u && u.id === e.userId);
      return { id: e.id, time: e.time, title: e.title, userName: un ? un.name : '—', note: e.note };
    });
  const activeUsers = (users || []).filter((u) => u && u.active !== false);
  let meId: string | null = null;

  try {
meId = (currentUser() || {}).id || null;
  } catch {
meId = null;
  }
  const userOpts = activeUsers.map((u) => ({ id: u.id, label: u.name || u.email || u.id }));

  const notesUserId = useNotesUserId();
  const userNotes = useUserNotes();
  const teamChat = useTeamChat();
  
  let sbChat = false;
  try {
sbChat = supabaseReady();
  } catch {
sbChat = false;
  }

useBiz();
  let me = null;

  try {
me = currentUser() || null;
  } catch {
me = null;
  }

  const call0 = (name: string, ...args: unknown[]) => {
    try {
      if (name === 'followsDue') return followsDueData() as unknown;
      if (name === 'followsUpcoming') return followsUpcomingData(typeof args[0] === 'number' ? args[0] : undefined) as unknown;
      if (name === 'visible') return visibleData() as unknown;
      return null;
    } catch {
      return null;
    }
  };

  const [, setTick] = useState(0);
  const callAct = (name: string, ...args: unknown[]) => {
    try {

      if (name === 'completeFollow' && typeof args[0] === 'string') completeFollowData(args[0]);
      else if (name === 'snoozeFollow' && typeof args[0] === 'string') snoozeFollowData(args[0], typeof args[1] === 'number' ? args[1] : undefined);
    } catch {
      /* noop */
    }
setTick((t) => t + 1);
  };
  const due = (call0('followsDue') as BizItem[] | null) || [];
  const soon = (call0('followsUpcoming', 48) as BizItem[] | null) || [];
  const w = weekEnsureData() || { id: null, touches: 0, target: 0, props: 0, won: 0 };
  const vis = (call0('visible') as BizItem[] | null) || [];
  const groups: { prop: BizItem[]; seg: BizItem[]; nuevos: BizItem[] } = { prop: [], seg: [], nuevos: [] };
vis.forEach((b) => {
    if (!b) return;
    if (isHotBiz(b)) groups.prop.push(b);
    else if (b.stage === 'propuesta' || b.stage === 'reunion' || b.stage === 'negociacion') groups.seg.push(b);
    else if (b.stage === 'nuevo') groups.nuevos.push(b);
  });
  const sumData = { due: due.length, soon: soon.length, touches: w.touches || 0, target: w.target || 0, props: w.props || 0 };
  const blocks = [
    { title: 'Seguimientos vencidos', kind: 'due', empty: 'Nada vencido. Así se cierra.', rows: due },
    { title: 'Próximas 48 h', kind: 'due', empty: 'Sin seguimientos en 48 h.', rows: soon },
    { title: 'Propuestas prioritarias', kind: 'prop', empty: 'Cola limpia.', rows: groups.prop.slice(0, 15) },
    { title: 'En pipeline (seguimiento)', kind: 'seg', empty: 'Sin deals abiertos.', rows: groups.seg.slice(0, 15) },
    { title: 'Leads nuevos', kind: 'nuevo', empty: 'Lanza el Radar.', rows: groups.nuevos.slice(0, 10) },
  ];
  const notesUsers = activeUsers.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, selected: u.id === notesUserId }));
  const notesUser = activeUsers.find((x) => x && x.id === notesUserId) || null;
  const notesRow = (notesUserId && (userNotes)[notesUserId]) || { text: '', updatedAt: null };
  const chatMsgs = (teamChat || []).slice(-100).map((m) => {
    const un = activeUsers.find((x) => x && x.id === m.userId);
    
    const av = un && un.avatar && avatarSrcOk(un.avatar) ? un.avatar : '';
    return {
userId: m.userId,
userName: un ? un.name : m.userName || 'Usuario',
avatar: av || m.avatar || '',
ts: m.ts,
text: m.text,
file: m.file,
mine: !!(me && m.userId === me.id),
when: shortDateTimeEs(m.ts),
    };
  });

  const chatKey = chatMsgs.length + '|' + (chatMsgs.length ? String(chatMsgs[chatMsgs.length - 1].ts) : '');
useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatKey]);
  
  const chatLive = tab === 'chat';
useEffect(() => {
    if (!chatLive) return;
    try {
      if (!supabaseReady()) return;
    } catch {
      return;
    }
    void loadTeamChatHistory();
    return startTeamChatFeed();
  }, [chatLive]);
  return (
    <section className={view === 'agenda' ? 'view active' : 'view'} id="view-agenda">
<div className="view-head">
<h2>
Agenda{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="agenda"
data-help-key="agenda"
aria-label="Ayuda: Agenda"
aria-expanded="false"
          >
?
          </button>
</h2>
</div>
<div className="agx-tabs" id="agendaTabs">
{TABS.map((t) => (
          <button
key={t.tab}
type="button"
className={'agx-tab' + (t.tab === tab ? ' on' : '')}
aria-pressed={t.tab === tab}
data-agx={t.tab}
data-arg={t.tab}
onClick={() => setAgendaTab(t.tab)}
          >
{t.label}
</button>
        ))}
</div>
<div id="agendaPaneHoy" className="agx-pane" hidden={tab !== 'hoy'}>
<div id="agendaSummary">
<time className="agenda-date" dateTime={today}>
  <span>{now.toLocaleDateString('es-ES', { weekday: 'long' })}</span>
  <strong>{now.getDate()}</strong>
  <span>{now.toLocaleDateString('es-ES', { month: 'long' })}</span>
</time>
<AgendaSummary s={sumData} />
</div>
<div id="agendaBody">
<AgendaBody blocks={blocks.filter(block => block.rows.length)} onComplete={(id) => callAct('completeFollow', id)} onSnooze={(id) => callAct('snoozeFollow', id, 1)} />
</div>
</div>
<div id="agendaPaneCal" className="agx-pane" hidden={tab !== 'cal'}>
<div className="agx-cal-layout">
<div className="card card-pad">
<div className="agx-cal-nav">
<button type="button" className="btn btn-mini" data-arg="-1" onClick={() => calShiftMonth(-1)}>
←
              </button>
<b id="calMonthLabel">{monthLabel}</b>
<button type="button" className="btn btn-mini" data-arg="1" onClick={() => calShiftMonth(1)}>
→
              </button>
<button type="button" className="btn btn-mini" onClick={() => calGoToday()}>
Hoy
              </button>
</div>
<div className="agx-cal-grid" id="calGrid">
<CalGrid pads={startPad} days={days} onSelect={(iso) => calSelectDay(iso)} />
</div>
</div>
<div className="card card-pad">
<div className="card-title">
Día <span id="calDayLabel">{cal.day || '—'}</span>
</div>
<div id="calDayEvents" className="agx-day-list">
<DayEvents evs={dayEvs} onDelete={(id) => calDeleteEvent(id)} />
</div>
<div className="card-title u-mt14">Nuevo evento</div>
<div className="prop-field">
<label htmlFor="calEvTitle">Título</label>
<input
type="text"
id="calEvTitle"
className="input"
placeholder="Llamada, reunión…"
aria-label="Llamada, reunión…"
              />
</div>
<div className="prop-field">
<label htmlFor="calEvTime">Hora</label>
<input type="time" id="calEvTime" className="input" defaultValue="10:00" />
</div>
<div className="prop-field">
<label htmlFor="calEvUser">Asignado a</label>
<select id="calEvUser" className="input" defaultValue={meId || ''}>
<UserOptions users={userOpts} selected={meId} />
</select>
</div>
<div className="prop-field">
<label htmlFor="calEvNote">Nota</label>
<textarea
id="calEvNote"
className="input"
rows={2}
placeholder="Detalle breve"
aria-label="Detalle breve"
              ></textarea>
</div>
<button type="button" className="btn btn-primary" onClick={() => calAddEvent()}>
Save event
            </button>
</div>
</div>
</div>
<div id="agendaPaneNotes" className="agx-pane" hidden={tab !== 'notes'}>
<div className="agx-notes-layout">
<div className="card card-pad">
<div className="card-title">Usuario</div>
<div id="notesUserList" className="agx-user-list">
<NotesUsers users={notesUsers} onSelect={(id) => selectNotesUser(id)} />
</div>
</div>
<div className="card card-pad">
<div className="card-title">
Notas de <span id="notesUserName">{(notesUser && notesUser.name) || '—'}</span>
</div>
<p className="dim small">{sbChat ? 'Notas por usuario, guardadas en tu copia del servidor.' : 'Notas por usuario, guardadas en este navegador.'}</p>
<textarea
key={notesUserId || 'none'}
id="notesEditor"
className="input"
rows={12}
placeholder="Notas de trabajo, recordatorios, acuerdos…"
aria-label="Notas de trabajo, recordatorios, acuerdos…"
defaultValue={notesRow.text || ''}
            ></textarea>
<div className="u-frow8-mt10wc">
<button type="button" className="btn btn-primary" onClick={() => saveUserNote()}>
Save note
              </button>
<span className="dim small" id="notesSavedAt">
{notesRow.updatedAt ? 'Guardado ' + dateTimeEs(notesRow.updatedAt) : 'Sin guardar aún'}
</span>
</div>
</div>
</div>
</div>
<div id="agendaPaneChat" className="agx-pane" hidden={tab !== 'chat'}>
<div className="card card-pad agx-chat-card">
<div className="card-title u-frow-spread">
<span>Chat interno del equipo</span>
<span className="dim small" id="teamChatAs">{me ? 'Sesión: ' + me.name : '—'}</span>
</div>
<p className="dim small">{sbChat ? 'Mensajes del equipo en tiempo real (servidor compartido).' : 'Mensajes entre usuarios MiaLike en este navegador (no es servidor en tiempo real).'}</p>
<div id="teamChatLog" className="agx-chat-log" ref={chatRef}>
<TeamChat msgs={chatMsgs} />
</div>
<div className="agx-chat-compose">
<select id="teamChatFrom" className="input u-maxw160" defaultValue={me ? me.id : ''} hidden={sbChat}>
<UserOptions users={userOpts} selected={me ? me.id : null} />
</select>
<button type="button" className="btn btn-mini" id="teamChatClip" aria-label="Adjuntar archivo" title="Adjuntar imagen o PDF (máx. 10 MB)" onClick={() => { try { (document.getElementById('teamChatFile') as HTMLInputElement | null)?.click(); } catch { /* noop */ } }}>
Adjuntar
</button>
<input type="file" id="teamChatFile" hidden accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; (e.target as HTMLInputElement).value = ''; if (f) void stageTeamChatFile(f); }} />
<span id="teamChatAttach" className="chip" hidden></span>
<input
type="text"
id="teamChatInput"
className="input"
placeholder="Escribe al equipo…"
data-enter-act="sendTeamChat"
data-enter-stop
aria-label="Escribe al equipo…"
            />
<button type="button" className="btn btn-primary" onClick={() => sendTeamChat()}>
Enviar
            </button>
</div>
</div>
</div>
</section>
  );
}
