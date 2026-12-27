import { ArtPanel, termArtState } from './term-art';

import { extractArtifact } from './termmd';
import { callTermPlus, callTermNew, callTermEffort, termModelLabel, termEffortOk, termArtCode, termArtIds } from './term-art-helpers';
import { AIP } from './term-ops';
import { ThreadMsg, termModeTitle } from './term-thread';
import { useEffect, useRef, useState } from 'react';
import { useView } from '../../store/slices/view';
import { useTerm, syncTermFromS, setTermSlice, getTerm } from '../../store/slices/term';
import type { ChatMsg, ChatThread, ArtifactItem, FileRef } from '../../store/slices/term';
import type { AipRow } from '../../store/types';
import type { MpickShellData } from './mpickshell';
import type { MpickPrefs } from '../../store/slices/mpickPrefs';
import { useMpickPrefs } from '../../store/slices/mpickPrefs';

import { useBodyFlag } from '../../store/slices/bodyFlags';

import {   AttachBar,   SkillsBar,   FilesRail,   FileBodyView,   FileActs,   ClaudeBubble } from './genera';
import {   TermWelcomeView,   termWelcomeCopy,   TermChats,   TermArts } from './termcomps';
import { TERM_PROJECTS } from './termprojects';
import { SKILLS_CATALOG, SKILL_SVG } from './tallerskills';
import { resolveMpickShell, MpickShellDirect } from './mpick';
import { getChatArtData, setChatArtData } from './term-run';
import { isMediaModel } from './models';
import { setTermArtViewSlice as _setTermArtViewSlice, useTermArtView } from '../../store/slices/misc';

export interface OcTurn { id?: string; q?: unknown; txt?: unknown; err?: unknown }

export function TermView(): React.JSX.Element {
  const view = useView();
  const term: ReturnType<typeof useTerm> = useTerm();

  const art = termArtState(useTermArtView());

useEffect(() => {
syncTermFromS();
  });
  const busy = !!(term && term.busy);

  const statusLeft = busy ? 'generating…' : term && term.termErr ? 'error' : term && term.abort ? 'stopped' : 'listo';
  const statusRight = termModelLabel(term && term.model) || '—';
  const effortCur = (term && term.effort) || 'medium';

  const [sideShut, setSideShut] = useState(false);
  const [sideOpenCls, setSideOpenCls] = useState(false);
  const toggleSide = () => {
setSideOpenCls(sideShut);
setSideShut((s) => !s);
  };
  const effortOk = termEffortOk(term && term.model);
  const mode = term && term.mode === 'normal' ? 'normal' : 'agency';
  const agency = mode === 'agency';
  const brandTitle = agency ? 'MiaLike Chat' : 'Chat IA';
  const brandSub = agency ? 'Agency' : 'Native';

  const msgs: ChatMsg[] = (term && Array.isArray(term.msgs) && term.msgs) || [];
  const thinking = (term && term.thinking) || null;
  const termErr = (term && term.termErr) || null;
  const chatsAll: ChatThread[] = (term && Array.isArray(term.chats) && term.chats) || [];
  const artIds = msgs.length ? termArtIds(msgs, (term && term.artifacts) || []) : [];

  const copy = termWelcomeCopy();

  const proj = (term && term.project) || 'ventas';

  const filesOpen = useBodyFlag('term-files-open');
  const filesWide = useBodyFlag('term-files-wide');
  const chatId = term && term.chatId;
  const chatSearchOpen = !!(term && term.chatSearchOpen);
  const chatSearchQ = (term && typeof term.chatSearchQ === 'string' && term.chatSearchQ) || '';
  const chatItems = ((term && Array.isArray(term.chats) && term.chats) || [])
    .filter((c: ChatThread) => (agency ? (c.project || 'ventas') === proj : true))
    .filter(
      (c: ChatThread) =>
        !chatSearchQ.trim() || String(c.title || '').toLowerCase().indexOf(chatSearchQ.trim().toLowerCase()) >= 0,
    )
    .slice()
    .sort((a: ChatThread, b: ChatThread) => (b.updated || 0) - (a.updated || 0))
    .map((c: ChatThread) => ({ id: String(c.id).replace(/"/g, ''), title: c.title || 'Chat', on: c.id === chatId }));
  const artsAll: ArtifactItem[] = (term && Array.isArray(term.artifacts) && term.artifacts) || [];
  const artItems = artsAll.map((a: ArtifactItem) => {
    let when = '';
    try {
when = a.at ? new Date(a.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    } catch {
when = '';
    }
    return {
id: String(a.id).replace(/"/g, ''),
title: a.title || '',
ext: a.isHtml ? 'HTML' : String(a.type || 'code').toUpperCase(),
when,
model: a.model || '',
    };
  });
  const projCollapsed = !!(term && term.projectsCollapsed);
  const pending: FileRef[] = (term && Array.isArray(term.pendingFiles) && term.pendingFiles) || [];
  const attachFiles = pending.map((f: FileRef) => ({ isImg: f.isImg, isVid: f.isVid, isAud: f.isAud, name: f.name }));
  const activeSkills: string[] = (term && Array.isArray(term.skills) && term.skills) || [];
  const skillItems = SKILLS_CATALOG.map((s) => ({
id: s.id,
name: s.name,
desc: s.desc,
icon: (SKILL_SVG)[s.icon] ? s.icon : 'copy',
on: activeSkills.indexOf(s.id) >= 0,
  }));
  const skillsN = activeSkills.length ? String(activeSkills.length) : '0';

  const filesFolder = (term && term._filesFolder) || 'all';
  const filesSel = (term && term._filesSel) || null;
  const railItems = artsAll
    .filter((a: ArtifactItem) => (filesFolder === 'html' ? !!a.isHtml : filesFolder === 'code' ? !a.isHtml : true))
    .map((a: ArtifactItem) => ({
id: String(a.id).replace(/"/g, ''),
safe: String(a.id).replace(/"/g, ''),
ext: a.isHtml ? 'HTML' : String(a.type || 'code').toUpperCase(),
title: a.title || '',
on: filesSel === a.id,
    }));
  let filesCode: string | null = null;
  let filesIsHtml = false;
  if (filesSel) {
    const found = artsAll.find((x: ArtifactItem) => x && x.id === filesSel) || null;
    if (found && found.content != null) {
filesCode = String(found.content);
filesIsHtml = !!found.isHtml;
setChatArtData(filesSel, filesCode);
    } else {
      try {
        const cached = getChatArtData(filesSel);
        if (cached != null) {
filesCode = String(cached);
filesIsHtml = /<html[\s>]|<!DOCTYPE/i.test(filesCode);
        }
      } catch {
        /* noop */
      }
    }
  }
  const filesTitle = !filesSel
? 'Selecciona un archivo'
: filesCode != null
? ((artsAll.find((x: ArtifactItem) => x && x.id === filesSel) || null)?.title ||
        (filesIsHtml ? 'Landing HTML' : 'Code'))
: 'Archivo no encontrado';
  const filesBodyState: { kind: 'empty-select' } | { kind: 'empty-content' } | { kind: 'code'; code: string; limit: number } | { kind: 'preview'; code: string; limit: number } =
    !filesSel
? { kind: 'empty-select' }
: filesCode == null
? { kind: 'empty-content' }
: filesIsHtml
? { kind: 'preview', code: filesCode, limit: 16000 }
: { kind: 'code', code: filesCode, limit: 20000 };

  const ocTurns: OcTurn[] = (term && Array.isArray(term.ocTurns) ? term.ocTurns as OcTurn[] : []) || [];

  const activeChat = chatsAll.find((c: ChatThread) => c && String(c.id) === String(chatId)) || null;
  const titleHint = (term && term.titleHint) || null;
  const modeTitle = termModeTitle(mode);
  const chatTitle =
activeChat && activeChat.title && activeChat.title !== 'Nuevo chat'
? String(activeChat.title)
: !msgs.length
? titleHint === 'project'
? String(((TERM_PROJECTS)[proj] || {}).label || modeTitle)
: modeTitle
: (activeChat && activeChat.title) || 'Nuevo chat';

  const mprefs: MpickPrefs = useMpickPrefs();
  const mpickCur =
    (term && term.model) || (mprefs && mprefs.defaults && mprefs.defaults.term) || 'puter-auto';
  let mpickData: MpickShellData | null = null;
  try {
mpickData = resolveMpickShell('term', mpickCur, true, { compact: false });
  } catch {
mpickData = null;
  }

useEffect(() => {
    try {
      const m = term && term.model;
      if (!m) return;
      const hit = AIP.find(function (p: AipRow) {
        return p && p[0] === m;
      });
      if (hit && isMediaModel(hit)) {
setTermSlice({ model: 'puter-auto' });
      }
    } catch {
      /* noop */
    }
  });
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const threadKey = msgs.length + '|' + (thinking ? '1' : '0') + '|' + (termErr ? '1' : '0') + '|' + ocTurns.length;
useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [threadKey]);

useEffect(() => {
    if (!chatSearchOpen) return;
    const el = searchRef.current;
    if (el) {
      try {
el.focus();
      } catch {
        /* noop */
      }
    }
  }, [chatSearchOpen]);

useEffect(() => {
  try {
    if (!msgs.length) return;
      const cur: ArtifactItem[] = (getTerm().artifacts || []).slice();
      const haveId = new Set(cur.map((a: ArtifactItem) => a && a.id));
      const haveCode = new Set(cur.map((a: ArtifactItem) => a && a.content));
      let added = false;
msgs.forEach((m: ChatMsg, i: number) => {
        const id = artIds[i];
        if (!id || haveId.has(id)) return;
        const code = termArtCode(m);
        if (!code || haveCode.has(code)) return;
haveId.add(id);
haveCode.add(code);
setChatArtData(id, code);
        let art: { isHtml?: unknown; lang?: unknown } | null = null;
        try {

art = extractArtifact(m.content as string) as { isHtml?: unknown; lang?: unknown } | null;
        } catch {
art = null;
        }
cur.unshift({
id,
title: (art && art.isHtml ? 'Landing HTML' : String((art && art.lang) || 'code').toUpperCase()) + (m.model ? ' · ' + m.model : ''),
type: String((art && art.lang) || 'code'),
isHtml: !!(art && art.isHtml),
content: code,
model: m.model || '',
at: Date.now(),
        });
added = true;
      });
      if (added) setTermSlice({ artifacts: cur.slice(0, 40) });
    } catch {
      /* noop */
    }
  });
  return (
    <section className={view === 'term' ? 'view active' : 'view'} id="view-term">
<div className={'claude-shell claude-shell-pro mia-chat-fx' + (sideOpenCls ? ' side-open' : '')}>
<aside className={'claude-side' + (sideShut ? ' collapsed' : '')} id="claudeSide" aria-hidden={sideShut ? 'true' : 'false'}>
<div className="claude-side-brand">
<img src="assets/branding/logo3-256.png?v=7" alt="MiaLike" className="mia-chat-logo-ia" width="36" height="36" />
<div className="mia-chat-brand-txt">
<b id="termBrandTitle">{brandTitle}</b>
<span id="termBrandSub">{brandSub}</span>
</div>
<button type="button" className="claude-back" data-action="exit" title="Volver" aria-label="Volver">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
<path d="M15 18l-6-6 6-6" />
</svg>
</button>
</div>
<nav className="claude-side-nav" aria-label="Chat">
<button type="button" className="claude-nav-item" data-action="search-chats" title="Buscar">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<circle cx="11" cy="11" r="7" />
<path d="M20 20l-3-3" />
</svg>
<span>Buscar</span>
</button>
<button type="button" className="claude-nav-item" data-action="new-chat" title="Nuevo chat">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<path d="M12 20h9" />
<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
</svg>
<span>Nuevo chat</span>
</button>
<button type="button" className="claude-nav-item" data-action="go-imagine" title="Imagine">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<rect x="3" y="5" width="18" height="14" rx="2" />
<circle cx="8.5" cy="10.5" r="1.5" />
<path d="M21 16l-5-5-8 8" />
</svg>
<span>Imagine</span>
</button>
<button type="button" className="claude-nav-item" data-action="go-auto" title="Automatizaciones">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
</svg>
<span>Automatizaciones</span>
</button>
<button type="button" className="claude-nav-item" data-action="toggle-skills" title="Habilidades">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<rect x="3" y="3" width="7" height="7" rx="1.5" />
<rect x="14" y="3" width="7" height="7" rx="1.5" />
<rect x="3" y="14" width="7" height="7" rx="1.5" />
<rect x="14" y="14" width="7" height="7" rx="1.5" />
</svg>
<span>Habilidades y Conectores</span>
</button>
</nav>
<div
className={'claude-side-sec' + (projCollapsed ? ' is-collapsed' : '')}
id="termProjectsSec"
hidden={!agency}
          >
<button
type="button"
className="claude-proj-head"
data-action="toggle-projects"
title="Mostrar / ocultar proyectos"
aria-expanded={projCollapsed ? 'false' : 'true'}
            >
<span className="claude-side-label">Proyectos</span>
<span className="claude-proj-chev" aria-hidden="true">
▸
              </span>
</button>
<div className="claude-side-body" id="termProjectsBody">
{['ventas', 'webs', 'copy'].map((id) => (
                <button
key={id}
type="button"
className={'claude-side-item' + (proj === id ? ' on' : '')}
data-action="project"
data-project={id}
                >
<span className="mia-side-dot"></span>
{(TERM_PROJECTS)[id].label}
</button>
              ))}
</div>
</div>
<div className="claude-side-sec u-flex1-col0">
<div className="claude-side-label">Chats</div>
<div className="claude-side-search" id="termChatSearchWrap" hidden={!chatSearchOpen}>
<input
type="search"
id="termChatSearch"
className="input"
placeholder="Buscar chats…"
autoComplete="off"
aria-label="Buscar chats…"
value={chatSearchQ}
ref={searchRef}
onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTermSlice({ chatSearchQ: e.target.value })}
              />
</div>
<div className="claude-side-list" id="termChatList">
<TermChats chats={chatItems} />
</div>
</div>
<div className="claude-side-sec mia-artifacts-sec">
<button type="button" className="mia-files-trigger" id="termFilesBtn" data-action="toggle-files" title="Archivos">
<span className="claude-side-label u-pad0-m0">Archivos · artefactos</span>
<span className="mia-files-chev">▸</span>
</button>
<div className="claude-side-list mia-artifact-list" id="termArtifactList" hidden aria-hidden="true">
<TermArts arts={artItems} />
</div>
</div>
</aside>
<div className="claude-main">
<header className="claude-top">
<div className="claude-top-left">
<button type="button" className="claude-icon-btn" title="Menú" aria-label="Menú" onClick={toggleSide}>
☰
              </button>
<img
src="assets/branding/logo3-256.png?v=7"
alt="MiaLike"
className="mia-chat-logo-ia-sm"
width="22"
height="22"
              />
<span className="claude-title" id="termChatTitle">
{chatTitle}
</span>
</div>
<div className="claude-top-center" id="termModelWrap">
{mpickData ? <MpickShellDirect key={mpickData.selected} uid="term" d={mpickData} /> : null}
</div>
<div className="claude-top-right">
<button type="button" className="claude-icon-btn" id="termNewBtn" onClick={() => callTermNew()}>
New
              </button>
</div>
</header>
<div className="claude-scroll" id="termBody" ref={bodyRef}>
{msgs.length || thinking || termErr || ocTurns.length ? (
              <div className="claude-thread">
{msgs.map((m, i) => (
                  <ThreadMsg key={(m && m.id) || artIds[i] || 'm' + i} m={m} artId={artIds[i]} mode={mode} />
                ))}
{thinking ? (
                  <div className="claude-msg ai term-thinking-msg" id="termThinking">
<div className="term-thinking-line">
<span className="term-think-pulse"></span>
<span>Generando con {String(thinking)}…</span>
</div>
</div>
                ) : null}
{termErr ? <ThreadMsg m={{ role: 'err', content: termErr }} mode={mode} /> : null}
{ocTurns.map((t: OcTurn) => (
                  <div key={t.id} className="oc-turn">
<div className="claude-msg user-msg">
<div className="claude-role">Tú · OpenCode</div>
<div className="claude-bubble">{String(t.q ?? '')}</div>
</div>
<div className="claude-msg ai">
{t.txt != null ? (
                        <ClaudeBubble rich={true} text={String(t.txt)} />
                      ) : (
                        <ClaudeBubble rich={false} text={t.err != null ? String(t.err) : 'Pensando…'} />
                      )}
</div>
</div>
                ))}
</div>
            ) : (
              <TermWelcomeView copy={copy} />
            )}
</div>
<div className="claude-composer-wrap">
<div id="termAttachBar" className="term-attach-bar" hidden={!pending.length}>
{pending.length ? <AttachBar files={attachFiles} /> : null}
</div>
<div className="claude-composer">
<textarea
id="termInput"
className="claude-input"
rows={1}
placeholder="Escribe un mensaje…"
autoComplete="off"
spellCheck="false"
aria-label="Escribe un mensaje…"
              ></textarea>
<div className="claude-composer-bar">
<div className="term-plus-wrap">
<button
type="button"
className={'claude-plus' + (activeSkills.length ? ' has-skills' : '')}
id="termPlusBtn"
onClick={(e: React.MouseEvent) => callTermPlus('termTogglePlusMenu', e)}
title="Adjuntar"
aria-label="Adjuntar"
                  >
+
                  </button>
<div className="term-plus-menu" id="termPlusMenu" hidden role="menu">
<div className="term-plus-section">
<div className="term-plus-label">Adjuntar al mensaje</div>
<button type="button" className="term-plus-item" data-arg="image" onClick={() => callTermPlus('termPickKind', 'image')}>
<span className="term-plus-ico">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<rect x="3" y="5" width="18" height="14" rx="2" />
<circle cx="8.5" cy="10.5" r="1.5" />
<path d="M21 16l-5-5-8 8" />
</svg>
</span>
<span className="term-plus-txt">
<b>Imagen</b>
<em>Referencia visual · JPG PNG WebP</em>
</span>
</button>
<button type="button" className="term-plus-item" data-arg="text" onClick={() => callTermPlus('termPickKind', 'text')}>
<span className="term-plus-ico">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
<path d="M14 3v5h5M9 13h6M9 17h4" />
</svg>
</span>
<span className="term-plus-txt">
<b>Documento</b>
<em>TXT · MD · PDF · HTML · código</em>
</span>
</button>
<button type="button" className="term-plus-item" data-arg="audio" onClick={() => callTermPlus('termPickKind', 'audio')}>
<span className="term-plus-ico">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
<path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
</svg>
</span>
<span className="term-plus-txt">
<b>Audio</b>
<em>Nota de voz · MP3 WAV M4A</em>
</span>
</button>
<button type="button" className="term-plus-item" onClick={() => callTermPlus('termPasteHint')}>
<span className="term-plus-ico">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
<rect x="8" y="4" width="12" height="16" rx="2" />
<path d="M4 8h4M4 12h4M4 16h4" />
</svg>
</span>
<span className="term-plus-txt">
<b>Pegar brief</b>
<em>Texto largo desde el portapapeles</em>
</span>
</button>
</div>
<div className="term-plus-divider"></div>
<div className="term-plus-section">
<div className="term-plus-label">Modelo IA</div>
<div className="win98-cascade" id="termPlusModels"></div>
</div>
<div className="term-plus-divider"></div>
<div className="term-plus-section" hidden={!agency}>
<div className="term-plus-label">
Skills <span id="termSkillsCountMenu" className="term-plus-count">{skillsN}</span>
</div>
<div className="term-plus-skills" id="termPlusSkills">
<SkillsBar skills={skillItems} />
</div>
</div>
</div>
</div>
<input
type="file"
id="termFileInputVideo"
className="term-file-input sr-only"
tabIndex={-1}
aria-hidden="true"
accept="video/*,.mp4,.webm,.mov,.mkv"
multiple
data-change-act="termOnFilesVideo"
data-change-event
                />
<input
type="file"
id="termFileInputImg"
className="term-file-input sr-only"
tabIndex={-1}
aria-hidden="true"
accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
multiple
data-change-act="termOnFilesImage"
data-change-event
                />
<input
type="file"
id="termFileInputText"
className="term-file-input sr-only"
tabIndex={-1}
aria-hidden="true"
accept=".txt,.md,.csv,.json,.html,.css,.js,.pdf,text/*"
multiple
data-change-act="termOnFilesText"
data-change-event
                />
<input
type="file"
id="termFileInputAudio"
className="term-file-input sr-only"
tabIndex={-1}
aria-hidden="true"
accept="audio/*,.mp3,.wav,.m4a,.ogg"
multiple
data-change-act="termOnFilesAudio"
data-change-event
                />
<div
className="term-effort"
title={effortOk ? 'Esfuerzo del modelo (temperature + tokens)' : 'Este modelo no expone esfuerzo/temperature'}
hidden={!effortOk}
                >
<button
type="button"
className={'term-effort-btn' + (effortCur === 'low' ? ' on' : '')}
data-effort="low"
data-arg="low"
onClick={() => callTermEffort('low')}
                  >
Bajo
                  </button>
<button
type="button"
className={'term-effort-btn' + (effortCur === 'medium' ? ' on' : '')}
data-effort="medium"
data-arg="medium"
onClick={() => callTermEffort('medium')}
                  >
Medio
                  </button>
<button
type="button"
className={'term-effort-btn' + (effortCur === 'high' ? ' on' : '')}
data-effort="high"
data-arg="high"
onClick={() => callTermEffort('high')}
                  >
Alto
                  </button>
</div>
<span className="claude-status" id="termStatusLeft">
{statusLeft}
</span>
<span className="claude-status dim" id="termStatusRight">
{statusRight}
</span>
<button
type="button"
className="btn btn-mini u-noshrink"
data-act="termOpenCodeSend"
title="Enviar ESTE mensaje al agente OpenCode (una vez; el envío normal es Enter)"
                >
<svg
className="ico"
width="14"
height="14"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="1.8"
strokeLinecap="round"
strokeLinejoin="round"
aria-hidden="true"
                  >
<rect x="5" y="8" width="14" height="11" rx="3" />
<path d="M12 8V5M9.5 5h5" />
<circle cx="9.5" cy="13" r="1.1" fill="currentColor" stroke="none" />
<circle cx="14.5" cy="13" r="1.1" fill="currentColor" stroke="none" />
<path d="M9.5 16.2h5" />
</svg>{' '}
Agente
                </button>
<div className="claude-send-group">
{}
<button
type="button"
className={'claude-stop-sq' + (busy ? ' on' : '')}
id="termStopBtn"
data-act="termStop"
title="Parar"
aria-label="Parar"
hidden={!busy}
aria-hidden={!busy ? 'true' : 'false'}
                  >
<span className="claude-stop-sq-ico" aria-hidden="true"></span>
</button>
<button type="button" className="claude-send" id="termSendBtn" data-act="termSend" title="Enviar" aria-label="Enviar">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
<path d="M12 19V5M5 12l7-7 7 7" />
</svg>
</button>
</div>
</div>
</div>
<p className="claude-hint">+ archivos & skills · artefactos descargables · sesión local</p>
</div>
</div>
</div>

<div id="termFilesPanel" className="term-files-panel" aria-hidden={filesOpen ? 'false' : 'true'}>
<button
type="button"
className="term-files-expand"
id="termFilesExpand"
data-act="termToggleFilesExpand"
title="Ampliar / reducir"
aria-label="Ampliar o reducir panel de archivos"
        >
<span className="term-files-expand-ico">{filesWide ? '›' : '‹'}</span>
</button>
<div className="term-files-shell">
<aside className="term-files-rail">
<div className="term-files-rail-h">Archivos</div>
{(
              [
                ['all', 'Todos'],
                ['html', 'HTML'],
                ['code', 'Código'],
              ] as [string, string][]
            ).map(([id, label]) => (
              <button
key={id}
type="button"
className={'term-files-folder' + (filesFolder === id ? ' on' : '')}
data-files-folder={id}
              >
{label}
</button>
            ))}
<div className="term-files-rail-list" id="termFilesRailList">
<FilesRail items={railItems} />
</div>
</aside>
<div className="term-files-main">
<div className="term-files-toolbar">
<b id="termFilesTitle">{filesTitle}</b>
<div className="term-files-actions" id="termFilesActions">
{filesSel && filesCode != null ? <FileActs id={filesSel} isHtml={filesIsHtml} /> : null}
</div>
<button type="button" className="claude-icon-btn" onClick={() => callTermPlus('termCloseFilesPanel')} title="Cerrar" aria-label="Cerrar">
✕
              </button>
</div>
<div className="term-files-body" id="termFilesBody">
<FileBodyView state={filesBodyState} />
</div>
</div>
</div>
</div>
{}
<div id="termArtPanel" className="term-art-panel" hidden={!art}>
{art ? <ArtPanel d={art} /> : null}
</div>
</section>
  );
}

export * from './term-thread';
export * from './term-art';
export * from './term-art-helpers';
export * from './term-ops';
