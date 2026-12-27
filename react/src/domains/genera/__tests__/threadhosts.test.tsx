// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ThreadMsg } from '../termview';

function norm(s: string): string {
  return s
    .replace(/&#(?:39|x27);/g, "'")
    .replace(/&quot;/g, '"')

    .replace(/<([a-zA-Z][\w-]*)(\s[^<>]*)>/g, (_t: string, name: string, attrs: string) => {
      const list = attrs.match(/[\w-:]+(?:="[^"]*")?/g) || [];
list.sort();
      return '<' + name + (list.length ? ' ' + list.join(' ') : '') + '>';
    })
    .replace(/srcdoc="([^"]*)"/g, (_m: string, v: string) => 'srcdoc="' + v.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '"')
    .replace(/<(img|br|hr|input|source|link|meta|video)([^>]*?)\s*\/?>/g, '<$1$2>')
    .replace(/ (controls|playsinline|hidden|checked|selected|disabled)=""/g, ' $1')
    .replace(/<br\/>/g, '<br>')
    .replace(/ \/>/g, '/>')
    .replace(/srcDoc=/g, 'srcdoc=')
    .replace(/u-tri-fs125" >/g, 'u-tri-fs125">')
    .replace(/u-plaincaps" >/g, 'u-plaincaps">');
}

function mountedHtml(node: ReactElement): string {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  const out = el.innerHTML;
act(() => { root.unmount(); });
el.remove();
  return out;
}

const CASES: Array<{ m: { role?: string; content?: unknown; model?: string }; artId?: string | null; golden: string }> = [
  {
m: { role: 'user', content: 'Hola\nmundo' },
golden:
'<div class="claude-msg user-msg"><div class="claude-role">Tú</div><div class="claude-bubble">Hola<br>mundo</div></div>',
  },
  {
m: { role: 'sys', content: 'sesión <lista> & ya' },
golden:
'<div class="claude-msg ai"><div class="claude-role">Sistema</div><div class="claude-bubble u-tri-fs125" >sesión &lt;lista&gt; &amp; ya</div></div>',
  },
  {
m: { role: 'err', content: 'falló "x" <y>' },
golden:
'<div class="claude-msg err"><div class="claude-role">Error</div><div class="claude-bubble">falló &quot;x&quot; &lt;y&gt;</div></div>',
  },
  {
m: { role: 'assistant', content: '# Título\n## Sub\ntexto **negrita** y *cursiva* y `code` y 249€', model: 'M1' },
golden:
'<div class="claude-msg ai"><div class="claude-role">MiaLike <span class="chip u-plaincaps" >M1</span></div><div class="claude-bubble term-rich"><div class="tr-h1">Título</div><div class="tr-h2">Sub</div><div class="tr-p">texto <strong class="tr-strong">negrita</strong> y <em class="tr-em">cursiva</em> y <code class="tr-code">code</code> y <span class="tr-price">249€</span></div></div></div>',
  },
  {
m: { role: 'assistant', content: '- uno\n- dos\n1. primero\n2. segundo\n---\n\n![alt](https://a.com/i.png)\n![v](https://a.com/v.mp4)' },
golden:
'<div class="claude-msg ai"><div class="claude-role">MiaLike</div><div class="claude-bubble term-rich"><div class="tr-li"><span class="tr-bullet">•</span><span>uno</span></div><div class="tr-li"><span class="tr-bullet">•</span><span>dos</span></div><div class="tr-li tr-num"><span class="tr-n">1</span><span>primero</span></div><div class="tr-li tr-num"><span class="tr-n">2</span><span>segundo</span></div><hr class="tr-hr"/><div class="tr-gap"></div><img class="term-gen-img" src="https://a.com/i.png" alt="alt" loading="lazy" /><video class="term-gen-vid" src="https://a.com/v.mp4" controls playsinline preload="metadata"></video></div></div>',
  },
  {
m: { role: 'assistant', content: 'mira:\n```python\nprint("<hola>")\n```\nfin', model: 'M2' },
artId: 'tmX',
golden:
'<div class="claude-msg ai"><div class="claude-role">MiaLike <span class="chip u-plaincaps" >M2</span></div><div class="claude-bubble">mira:<br><br>fin</div><div class="chat-artifact" id="tmX"><div class="chat-art-head"><span class="chip">python · M2</span><div class="chat-art-btns"><button type="button" class="btn btn-mini" data-act="copyChatArt" data-arg="tmX">Copiar</button><button type="button" class="btn btn-mini btn-primary" data-act="termDownloadArtifact" data-arg="tmX">↓ Descargar</button><button type="button" class="btn btn-mini" data-act="termOpenArtifact" data-arg="tmX">Abrir</button></div></div><pre class="chat-art-code">print(&quot;&lt;hola&gt;&quot;)</pre></div></div>',
  },
  {
m: { role: 'assistant', content: '<!DOCTYPE html><html><body><h1>H</h1></body></html>' },
artId: 'tmY',
golden:
'<div class="claude-msg ai"><div class="claude-role">MiaLike</div><div class="chat-artifact" id="tmY"><div class="chat-art-head"><span class="chip">html</span><div class="chat-art-btns"><button type="button" class="btn btn-mini" data-act="copyChatArt" data-arg="tmY">Copiar</button><button type="button" class="btn btn-mini btn-primary" data-act="termDownloadArtifact" data-arg="tmY">↓ Descargar</button><button type="button" class="btn btn-mini" data-act="openArtifactPreview" data-arg="tmY">Vista previa</button><button type="button" class="btn btn-mini" data-act="termOpenArtifact" data-arg="tmY">Abrir</button></div></div><div class="chat-art-preview"><iframe sandbox="allow-scripts" srcdoc="&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;&lt;h1&gt;H&lt;/h1&gt;&lt;/body&gt;&lt;/html&gt;"></iframe></div><pre class="chat-art-code">&lt;!DOCTYPE html&gt;&lt;html&gt;&lt;body&gt;&lt;h1&gt;H&lt;/h1&gt;&lt;/body&gt;&lt;/html&gt;</pre></div></div>',
  },
];

describe('threadhosts', () => {
  for (let i = 0; i < CASES.length; i++) {
it(`ThreadMsg 1:1 con builder (caso ${i})`, () => {
      const c = CASES[i];
expect(norm(mountedHtml(<ThreadMsg m={c.m} artId={c.artId ?? null} mode="agency" />))).toBe(norm(c.golden));
    });
  }
});
