import { callTermArt } from './term-ops';
import type { ArtPanelData } from './term-ops';
import { copyChatArt } from '../io/io';

export function ArtPanel({ d }: { d: ArtPanelData }): React.JSX.Element {
  return (
    <>
<div className="term-art-card">
<div className="term-art-head">
<b>{d.title}</b>
<button type="button" className="btn btn-mini" onClick={() => callTermArt('termCloseArtPanel')}>
Cerrar
          </button>
</div>
<div className="term-art-actions">
<button type="button" className="btn btn-mini" data-arg={d.id} onClick={() => copyChatArt(d.id)}>
Copiar
          </button>
<button type="button" className="btn btn-mini btn-primary" data-arg={d.id} onClick={() => callTermArt('termDownloadArtifact', d.id)}>
↓ Descargar
          </button>
{d.isHtml ? (
            <button type="button" className="btn btn-mini" data-arg={d.id} onClick={() => callTermArt('openArtifactPreview', d.id)}>
Vista previa
            </button>
          ) : null}
{d.isHtml ? (
            <button type="button" className="btn btn-mini" data-arg={d.id} onClick={() => callTermArt('termUseArtInWeb', d.id)}>
Usar en Webs
            </button>
          ) : null}
</div>
{d.isHtml ? (
          <div className="term-art-iframe-wrap">
<iframe sandbox="allow-scripts" srcDoc={d.code} />
</div>
        ) : null}
<pre className="term-art-pre">{d.preHtml}</pre>
</div>
</>
  );
}

export function termArtState(v: unknown): ArtPanelData | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || typeof o.title !== 'string' || typeof o.code !== 'string' || typeof o.preHtml !== 'string') return null;
  return { id: o.id, title: o.title, isHtml: o.isHtml === true, code: o.code, preHtml: o.preHtml };
}
export { showWin98Menu } from './win98menu';
