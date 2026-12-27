import { BrandSvg, BrandImg } from '../sistema/icons';

export interface MediaCatRow {

id?: string;
need: string;
name: string;
kind: string;
on: boolean;
brandKey: string;
}

export function MediaCatalog({ rows }: { rows: MediaCatRow[] }): React.JSX.Element {
  return (
    <>
{rows.map((r) => (
        <button
key={r.id || r.need}
type="button"
className={'media-cat-item' + (r.on ? ' is-connected' : '')}
data-act="focusMediaProvider"
data-arg={r.need}
title={r.on ? 'Conectado · abrir en Connections' : 'Abrir Connections para conectar'}
        >
<div className="media-cat-top">
<span>
<BrandImg brand={r.brandKey} size={18} className="media-cat-ico" />
</span>
<div className="media-cat-meta">
<b>{r.name}</b>
<em>{(r.kind === 'video' ? 'Vídeo' : 'Imagen') + ' · ' + r.need}</em>
</div>
</div>
{r.on ? <span className="media-cat-status is-on">Activado</span> : <span className="media-cat-status is-off">Desactivado</span>}
</button>
      ))}
</>
  );
}

export interface MediaMenuProv {
prov: string;
label: string;
count: number;
hasCur: boolean;
ci: number;
models: { id: string; title: string; free: boolean; selected: boolean }[];
}

export function MediaMenu({ keys, mode, openProv, onProvEnter, onProvClick, onPickModel }: { keys: MediaMenuProv[]; mode: string; openProv?: string | null; onProvEnter?: (prov: string) => void; onProvClick?: (prov: string, isOpen: boolean) => void; onPickModel?: (id: string) => void }): React.JSX.Element {
  if (!keys.length) {
    return <div className="win98-empty">No hay modelos de {mode === 'video' ? 'vídeo' : 'imagen'} conectados. Activa Puter, Gemini u OpenRouter en Conexiones.</div>;
  }
  return (
    <div className="win98-cascade">
{keys.map((k) => (
        <div
key={k.prov}
className={'win98-item' + (k.hasCur ? ' on' : '') + (openProv === k.prov ? ' open' : '')}
data-win98={'m' + k.ci}
data-prov={k.prov}
onMouseEnter={(e) => {
            if (onProvEnter) onProvEnter(k.prov);
            else (e.currentTarget as HTMLElement).classList.add('open');
          }}
onClick={(e) => {
e.stopPropagation();
            if (onProvClick) onProvClick(k.prov, openProv === k.prov);
          }}
        >
<span className="win98-brand">
<BrandSvg name={k.prov} />
</span>
<span className="win98-label">
{k.label} <em className="win98-count">{k.count}</em>
</span>
<span className="win98-arrow">▸</span>
<div className="win98-flyout" hidden>
<div className="win98-fly-head">
<BrandSvg name={k.prov} /> <b>{k.label}</b>
</div>
{k.models.map((p) => (
              <button
key={p.id}
type="button"
className={'win98-model' + (p.selected ? ' selected' : '')}
data-model={p.id}
onMouseDown={(e) => {
e.preventDefault();
e.stopPropagation();
                  if (onPickModel) onPickModel(p.id);
                }}
              >
<span>{p.title}</span>
{p.free ? <em className="win98-free">FREE</em> : null}
</button>
            ))}
</div>
</div>
      ))}
</div>
  );
}

export interface MediaItem {
kind?: string;
url?: string;
safeUrl?: string;
model?: string;
prompt?: string;
}

export function MediaGallery({ items }: { items: MediaItem[] }): React.JSX.Element {
  return (
    <>
{items.map((it, i) =>
        !it.safeUrl ? (
          <div key={i} className="media-item">
<div className="media-item-meta">
<b>{it.model || 'media'}</b>
<span className="dim">URL no segura</span>
</div>
</div>
        ) : (
          <div key={i} className="media-item">
{it.kind === 'video' ? (
              <video controls src={it.safeUrl}></video>
            ) : (
              <img src={it.safeUrl} alt={it.prompt || ''} />
            )}
<div className="media-item-meta">
<b title={it.model || ''}>{it.model || 'media'}</b>
<a href={it.safeUrl} download={'mialike-media-' + i + (it.kind === 'video' ? '.mp4' : '.png')} rel="noopener">
Descargar
              </a>
</div>
</div>
        ),
      )}
</>
  );
}
