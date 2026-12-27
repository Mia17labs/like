import { getTerm, syncTermFromS, type TermState } from '../../store/slices/term';

import { welcomeCopy as welcomeCopyDirect } from './chatengine';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

export interface TermSugg {
label: string;
sub: string;
text: string;
}

export interface TermWelcome {
h2: string;
p: string;
suggs: TermSugg[];
}

export function termWelcomeCopy(): TermWelcome {
  let tm: TermState = {};
  try {
syncTermFromS();
tm = getTerm() || {};
  } catch { /* noop */ }
  const mode = tm.mode || 'agency';
  let copy = null;
  try {
copy = welcomeCopyDirect(mode);
  } catch (e) {
safeCatchDirect(e, 'term');
  }
  if (!copy) {
copy = {
h2: mode === 'normal' ? 'How can I help?' : '¿Qué cerramos hoy?',
p: mode === 'normal' ? 'Chat IA · native signal' : 'MiaLike Chat · agencia',
suggs: [
        { label: 'Email pack ficha', sub: '249 €', text: 'Escribe un email de prospección ofreciendo el Pack Ficha que vende a 249€' },
        { label: 'Landing HTML', sub: 'Milano', text: 'Genera una landing HTML completa para un restaurante italiano en Milano' },
        { label: 'Explain', sub: 'Clear steps', text: 'Explícame de forma clara cómo funciona un CRM local' },
        { label: 'Code sample', sub: 'HTML card', text: 'Escribe un ejemplo corto de HTML + CSS de una tarjeta de producto responsive' },
      ],
    };
  }
  return copy;
}

export function TermWelcomeView({ copy }: { copy: TermWelcome }): React.JSX.Element {
  return (
    <div className="claude-welcome" id="claudeWelcome">
<div className="mia-welcome-glow" aria-hidden="true"></div>
<div className="cw-hero">
<div className="chat-ia-mark" aria-hidden="true">
<img src="assets/branding/logo3-256.png?v=7" alt="MiaLike" width="56" height="56" />
</div>
<h2>{copy.h2}</h2>
<p>{copy.p}</p>
</div>
<div className="cw-label">Empieza por aquí</div>
<div className="claude-suggs">
{copy.suggs.map((s, i) => (
          <button key={i} type="button" className="claude-sugg" data-act="termSuggest" data-arg={s.text}>
<span className="csg-ico">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
<path d="M12 3l2 6.2L20.5 11l-6.5 1.8L12 19l-2-6.2L3.5 11 10 9.2z" />
</svg>
</span>
<span className="csg-txt">
<b>{s.label}</b>
<span>{s.sub || ''}</span>
</span>
</button>
        ))}
</div>
</div>
  );
}

export interface ChatItem {
id: string;
title: string;
on: boolean;
}

export function TermChats({ chats }: { chats: ChatItem[] }): React.JSX.Element {
  if (!chats.length) {
    return <div className="dim small u-pad8">Los chats se guardan aquí (local)</div>;
  }
  return (
    <>
{chats.map((c) => (
        <div key={c.id} className="claude-side-row">
<button type="button" className={'claude-side-item' + (c.on ? ' on' : '')} data-action="load-chat" data-chat={c.id} title={c.title || 'Chat'}>
{c.title || 'Chat'}
</button>
<button type="button" className="claude-side-x" title="Borrar" aria-label="Borrar" data-action="del-chat" data-chat={c.id}>
×
          </button>
</div>
      ))}
</>
  );
}

export interface ArtItem {
id: string;
title: string;
ext: string;
when: string;
model: string;
}

export function TermArts({ arts }: { arts: ArtItem[] }): React.JSX.Element {
  if (!arts.length) {
    return <div className="dim small u-pad810-lh14">Los HTML y código generados aparecen aquí · descargables</div>;
  }
  return (
    <>
{arts.map((a) => (
        <div key={a.id} className="mia-artifact-card" data-action="open-art" data-art={a.id}>
<div className="mia-art-row">
<span className="mia-art-ext">{a.ext}</span>
<b title={a.title}>{(a.title || 'Artifact').split(' · ')[0]}</b>
</div>
<em>{a.when ? a.when + ' · ' : ''}{(a.model || '').slice(0, 28)}</em>
<div className="mia-artifact-actions">
<button type="button" data-action="dl-art" data-art={a.id} title="Descargar">
↓ Descargar
            </button>
<button type="button" data-action="open-art" data-art={a.id} title="Abrir">
Abrir
            </button>
</div>
</div>
      ))}
</>
  );
}
