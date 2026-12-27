import { termUid } from './term-ops';
import { Fragment } from 'react';
import type { ChatMsg } from '../../store/slices/term';
import { safeUrl } from '../../lib/dom';
import { errText } from '../../lib/utils';
import { extractArtifact } from './termmd';

import { api as MiaChatEngineApi } from './chatengine';
type InlineTok = { t: 'text'; s: string } | { t: 'strong' | 'em' | 'code' | 'price'; s: string };
function inlineToks(s: string): InlineTok[] {

  let toks: InlineTok[] = [{ t: 'text', s: String(s ?? '') }];
  const passes: Array<{ re: RegExp; kind: InlineTok['t'] }> = [
    { re: /\*\*([^*]+)\*\*/g, kind: 'strong' },
    { re: /(^|[^*])\*([^*]+)\*(?!\*)/g, kind: 'em' },
    { re: /`([^`]+)`/g, kind: 'code' },
    { re: /(\d+[.,]?\d*\s*€)/g, kind: 'price' },
  ];
  for (const p of passes) {
    const next: InlineTok[] = [];
    for (const tk of toks) {
      if (tk.t !== 'text') {
next.push(tk);
        continue;
      }
      let last = 0;
      let m: RegExpExecArray | null;
p.re.lastIndex = 0;
      while ((m = p.re.exec(tk.s))) {
        const at = m.index;
        const full = m[0];
        if (p.kind === 'em') {
          const pre = m[1] || '';
          const inner = m[2] || '';
          if (at > 0 || pre) next.push({ t: 'text', s: tk.s.slice(last, at) + pre });
          else if (last < at) next.push({ t: 'text', s: tk.s.slice(last, at) });
next.push({ t: 'em', s: inner });
last = at + full.length;
        } else {
          if (last < at) next.push({ t: 'text', s: tk.s.slice(last, at) });
next.push({ t: p.kind, s: m[1] || '' });
last = at + full.length;
        }
      }
      if (last < tk.s.length) next.push({ t: 'text', s: tk.s.slice(last) });
    }
toks = next;
  }
  return toks;
}
function InlineMd({ text }: { text: string }): React.JSX.Element {
  const toks = inlineToks(text);
  const cls: Record<string, string> = { strong: 'tr-strong', em: 'tr-em', code: 'tr-code', price: 'tr-price' };
  const tag: Record<string, 'strong' | 'em' | 'code' | 'span'> = { strong: 'strong', em: 'em', code: 'code', price: 'span' };
  return (
    <>
{toks.map((tk, i) => {
        if (tk.t === 'text') return <Fragment key={i}>{tk.s}</Fragment>;
        const T = tag[tk.t];
        return (
          <T key={i} className={cls[tk.t]}>
{tk.s}
</T>
        );
      })}
</>
  );
}
function RichText({ text }: { text: string }): React.JSX.Element {

  const lines = String(text ?? '').split('\n');
  return (
    <>
{lines.map((line, i) => {
        const im = line.match(/^!\[([^\]]*)\]\((https?:[^)\s]+)\)\s*$/);
        if (im) {
          const safe = safeUrl(String(im[2]).replace(/"/g, '')) || '';
          if (/\.(mp4|webm|mov)(\?|$)/i.test(safe) || /video/i.test(im[1] || '')) {
            return <video key={i} className="term-gen-vid" src={safe} controls playsInline preload="metadata"></video>;
          }
          return <img key={i} className="term-gen-img" src={safe} alt={im[1] || 'image'} loading="lazy" />;
        }
        if (/^###\s+/.test(line)) {
          return (
            <div key={i} className="tr-h3">
<InlineMd text={line.replace(/^###\s+/, '')} />
</div>
          );
        }
        if (/^##\s+/.test(line)) {
          return (
            <div key={i} className="tr-h2">
<InlineMd text={line.replace(/^##\s+/, '')} />
</div>
          );
        }
        if (/^#\s+/.test(line)) {
          return (
            <div key={i} className="tr-h1">
<InlineMd text={line.replace(/^#\s+/, '')} />
</div>
          );
        }
        if (/^[-*]\s+/.test(line)) {
          return (
            <div key={i} className="tr-li">
<span className="tr-bullet">•</span>
<span>
<InlineMd text={line.replace(/^[-*]\s+/, '')} />
</span>
</div>
          );
        }
        const numM = line.match(/^(\d+)/);
        if (/^\d+[.)]\s+/.test(line)) {
          return (
            <div key={i} className="tr-li tr-num">
<span className="tr-n">{(numM && numM[1]) || '1'}</span>
<span>
<InlineMd text={line.replace(/^\d+[.)]\s+/, '')} />
</span>
</div>
          );
        }
        if (/^---+$/.test(line.trim())) return <hr key={i} className="tr-hr" />;
        if (!line.trim()) return <div key={i} className="tr-gap"></div>;
        return (
          <div key={i} className="tr-p">
<InlineMd text={line} />
</div>
        );
      })}
</>
  );
}
function ThreadArt({ safeId, lang, code, isHtml, model }: { safeId: string; lang: string; code: string; isHtml: boolean; model: string }): React.JSX.Element {
  const capped = code.slice(0, 3500);
  return (
    <div className="chat-artifact" id={safeId}>
<div className="chat-art-head">
<span className="chip">
{lang}
{model ? ' · ' + model : ''}
</span>
<div className="chat-art-btns">
<button type="button" className="btn btn-mini" data-act="copyChatArt" data-arg={safeId}>
Copiar
          </button>
<button type="button" className="btn btn-mini btn-primary" data-act="termDownloadArtifact" data-arg={safeId}>
↓ Descargar
          </button>
{isHtml ? (
            <button type="button" className="btn btn-mini" data-act="openArtifactPreview" data-arg={safeId}>
Vista previa
            </button>
          ) : null}
<button type="button" className="btn btn-mini" data-act="termOpenArtifact" data-arg={safeId}>
Abrir
          </button>
</div>
</div>
{isHtml ? (
        <div className="chat-art-preview">
<iframe sandbox="allow-scripts" srcDoc={code}></iframe>
</div>
      ) : null}
<pre className="chat-art-code">
{capped}
{code.length > 3500 ? '\n…' : ''}
</pre>
</div>
  );
}
export function ThreadMsg({ m, artId, mode }: { m: ChatMsg; artId?: string | null; mode: string }): React.JSX.Element {
  const raw = (m && m.content) || '';
  const content = typeof raw === 'string' ? raw : errText(raw, 'Error');
  if (!m || m.role === 'user') {
    return (
      <div className="claude-msg user-msg">
<div className="claude-role">Tú</div>
<div className="claude-bubble">
{content.split('\n').map((ln, i) => (
            <Fragment key={i}>
{i > 0 ? <br /> : null}
{ln}
</Fragment>
          ))}
</div>
</div>
    );
  }
  if (m.role === 'sys') {
    return (
      <div className="claude-msg ai">
<div className="claude-role">Sistema</div>
<div className="claude-bubble u-tri-fs125">{content}</div>
</div>
    );
  }
  if (m.role === 'err') {
    return (
      <div className="claude-msg err">
<div className="claude-role">Error</div>
<div className="claude-bubble">{content}</div>
</div>
    );
  }
  const roleBrand = mode === 'normal' ? 'Chat IA' : 'MiaLike';
  const art = extractArtifact(content);
  if (art) {
    const safeId = artId || termUid();
    const textOnly = content
      .replace(/```[\s\S]*?```/g, '')
      .replace(/<!DOCTYPE[\s\S]*<\/html>/i, '')
      .trim();
    return (
      <div className="claude-msg ai">
<div className="claude-role">
{roleBrand}
{m.model ? (
            <>
{' '}
<span className="chip u-plaincaps">{m.model}</span>
</>
          ) : null}
</div>
{textOnly ? (
          <div className="claude-bubble">
{textOnly.split('\n').map((ln, i) => (
              <Fragment key={i}>
{i > 0 ? <br /> : null}
{ln}
</Fragment>
            ))}
</div>
        ) : null}
<ThreadArt safeId={safeId} lang={String(art.lang || 'code')} code={String(art.code)} isHtml={!!art.isHtml} model={m.model || ''} />
</div>
    );
  }
  return (
    <div className="claude-msg ai">
<div className="claude-role">
{roleBrand}
{m.model ? (
          <>
{' '}
<span className="chip u-plaincaps">{m.model}</span>
</>
        ) : null}
</div>
<div className="claude-bubble term-rich">
<RichText text={content} />
</div>
</div>
  );
}

export function termModeTitle(mode: string): string {
  try {
    const eng = MiaChatEngineApi as { modeMeta?: (...a: unknown[]) => unknown } | undefined;
    if (eng && typeof eng.modeMeta === 'function') {
      const meta = (eng.modeMeta(mode) as { title?: unknown } | null | undefined) || {};
      if (meta.title) return String(meta.title);
    }
  } catch {
    /* noop */
  }
  return mode === 'normal' ? 'Chat IA' : 'MiaLike Chat';
}
