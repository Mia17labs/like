import { DsIcon } from '../sistema/icons';
import { callExtKey } from './genera-dispatch';
import { QrBox } from './genera-booking';

export interface ProtoCardData {
name: string;
tag: string;
kb: string;
trimmed: boolean;
final: boolean;
error: boolean;
errorMsg: string;
model: string;
srcdoc: string;
bizId: string;
idx: number;
argsJson: string;
}

export type ProtosState =
  | { kind: 'none' }
  | { kind: 'pending-pro' }
  | { kind: 'pending-list'; names: string[]; c1: string; c2: string }
  | { kind: 'cards'; pro: boolean; cards: ProtoCardData[] };

function ProtoActions({ c }: { c: ProtoCardData }): React.JSX.Element {
  return (
    <div className="proto-actions u-row">
<button type="button" className="btn btn-mini btn-primary" data-arg={c.bizId} onClick={() => callExtKey('goProposalFor', c.bizId)}>
Usar en propuesta
      </button>
<button type="button" className="btn btn-mini" data-act="downloadWebProto" data-args={c.argsJson}>
Descargar
      </button>
<button type="button" className="btn btn-mini" data-act="openProtoApple" data-args={c.argsJson}>
Vista previa
      </button>
<button type="button" className="btn btn-mini" data-act="openProtoFullscreen" data-args={c.argsJson}>
Pantalla completa
      </button>
</div>
  );
}

export function ProtosView({ state }: { state: ProtosState }): React.JSX.Element {
  if (state.kind === 'none') {
    return <></>;
  }
  if (state.kind === 'pending-pro') {
    return (
      <>
<div className="proto-card proto-card-pending proto-card-pro-empty proto-card-compact">
<div className="proto-head">
<b>Web PRO</b>
<span>Elige 2–10 modelos y Generar</span>
</div>
</div>
</>
    );
  }
  if (state.kind === 'pending-list') {
    return (
      <>
{state.names.map((name, i) => (
          <div key={i} className="proto-card proto-card-pending">
<div className="proto-head">
<b>Prototipo {name}</b>
<span>Pulsa Analizar y generar</span>
</div>
<div className="proto-iframe-wrap proto-placeholder" data-dyn={'background:linear-gradient(140deg,' + state.c1 + ',' + state.c2 + ')'}></div>
</div>
        ))}
</>
    );
  }
  if (!state.pro) {
    return (
      <>
{state.cards.map((v, idx) => (
          <div key={idx} className={'proto-card' + (v.error || !v.srcdoc ? ' proto-card-error' : ' proto-card-real')}>
{v.error || !v.srcdoc ? (
              <>
<div className="proto-head">
<b>{v.name}</b>
<span className="err-tag">Sin HTML</span>
</div>
<div className="proto-error-body">
<p>{v.errorMsg}</p>
<p className="dim">Cambia el modelo en el picker y vuelve a generar.</p>
</div>
</>
            ) : (
              <>
<div className="proto-head">
<b>{v.name}</b>
<span>
HTML real · {v.model}
{v.trimmed ? ' · truncado por cuota' : null}
</span>
</div>
<div className="proto-iframe-wrap">
<iframe className="proto-iframe" sandbox="allow-scripts" srcDoc={v.srcdoc} title={'Proto ' + v.name} />
</div>
<ProtoActions c={v} />
</>
            )}
</div>
        ))}
</>
    );
  }
  return (
    <>
{state.cards.map((v, idx) => (
        <div key={idx} className={'proto-card proto-card-real' + (v.final ? ' proto-card-final' : '')}>
<div className={v.final ? 'proto-head proto-head-final' : 'proto-head'}>
<b>{v.name}</b>
<span>
{v.tag} · {v.kb} KB{v.trimmed ? ' · truncado por cuota' : null}
</span>
</div>
<div className={'proto-iframe-wrap' + (v.final ? ' proto-iframe-final' : '')}>
<iframe className="proto-iframe" sandbox="allow-scripts" srcDoc={v.srcdoc} title={'Proto ' + v.name} />
</div>
<ProtoActions c={v} />
</div>
      ))}
</>
  );
}

export function WchatMsg({ label, loading, content }: { label: string; loading: boolean; content: string }): React.JSX.Element {
  const lines = String(content ?? '').split('\n');
  return (
    <>
<b>{label}</b>
{loading ? (
        <span className="wchat-dots">
<i></i>
<i></i>
<i></i>
</span>
      ) : (
        <span>
{lines.map((ln, i) => (
            <span key={i}>
{i > 0 ? <br /> : null}
{ln}
</span>
          ))}
</span>
      )}
</>
  );
}

export type WchatState =
  | { kind: 'steps'; model: string; step?: number }
  | { kind: 'generated'; model: string }
  | { kind: 'text'; model: string }
  | { kind: 'error'; model: string; message: string };

function stepCls(step: number | undefined, n: number): string {
  const s = typeof step === 'number' ? step : 1;
  return 'web-step' + (s === n ? ' on' : '') + (s > n ? ' done' : '');
}

export function WchatStateView({ state }: { state: WchatState }): React.JSX.Element {
  if (state.kind === 'steps') {
    const step = state.step;
    return (
      <>
<b>IA · {state.model}</b>
<div className="web-steps" id="webStepsBox">
<div className={stepCls(step, 1)} data-s="1">
<span className="web-step-num">1</span> Analizando prompt y negocio…
          </div>
<div className={stepCls(step, 2)} data-s="2">
<span className="web-step-num">2</span> Diseñando estructura y paleta…
          </div>
<div className={stepCls(step, 3)} data-s="3">
<span className="web-step-num">3</span> Generando HTML con <b>{state.model}</b>…
          </div>
<div className={stepCls(step, 4)} data-s="4">
<span className="web-step-num">4</span> Empaquetando prototipo…
          </div>
</div>
</>
    );
  }
  if (state.kind === 'generated') {
    return (
      <>
<b> Web generada · {state.model}</b>
<p className="dim small u-mt6">Puedes verla a la derecha, copiar el HTML o pedir refinamientos.</p>
</>
    );
  }
  if (state.kind === 'text') {
    return (
      <>
<b>Respuesta de texto · {state.model}</b>
</>
    );
  }
  return (
    <>
<b>Error · {state.model}</b>
<p className="u-mt6">{state.message}</p>
</>
  );
}

export interface WchatFile {
name: string;
idx: number;
}

export function WchatFiles({ files }: { files: WchatFile[] }): React.JSX.Element {
  if (!files.length) {
    return <></>;
  }
  return (
    <>
{files.map((f) => (
        <span key={f.idx} className="term-attach-chip">
<span>{f.name}</span>{' '}
<button type="button" className="btn btn-mini" data-arg={f.idx} aria-label="Quitar archivo" onClick={() => callExtKey('webMktRemoveFile', f.idx)}>
×
          </button>
</span>
      ))}
</>
  );
}

export type TallerPreviewState =
  | { kind: 'frame'; html: string }
  | { kind: 'pre'; plain: string }
  | { kind: 'qr'; url: string; data: string }
  | { kind: 'empty' };

export function TallerPreview({ state }: { state: TallerPreviewState }): React.JSX.Element {
  if (state.kind === 'frame') {
    return (
      <>
<iframe className="taller-preview-frame" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={state.html} title="Taller preview" />
</>
    );
  }
  if (state.kind === 'pre') {
    return (
      <>
<pre className="taller-pre">{state.plain}</pre>
</>
    );
  }

  if (state.kind === 'qr') {
    return <QrBox url={state.url} data={state.data} size={240} cls="u-breakall-c" link={false} />;
  }
  return (
    <>
<p className="empty">La preview aparecerá aquí al generar.</p>
</>
  );
}

export interface TallerHistItem {
title: string;
delivered: boolean;
bizName: string;
when: string;
ai: boolean;
}

export function TallerHist({ list }: { list: TallerHistItem[] | null }): React.JSX.Element {
  if (!list || !list.length) {
    return (
      <>
<p className="empty u-fs12">Aún no hay packs generados.</p>
</>
    );
  }
  return (
    <>
{list.map((h, i) => (
        <div key={i} className="taller-hist-item" data-act="tallerLoadHist" data-arg={i}>
<b>
{h.title || 'Pack'}
{h.delivered ? (
              <>
{' '}
<span className="taller-badge done">Entregado</span>
</>
            ) : null}
</b>
<span>
{h.bizName || 'Sin negocio'} · {h.when || ''}
{h.ai ? ' · IA' : null}
</span>
</div>
      ))}
</>
  );
}

export interface TallerBizOpt {
id: string;
label: string;
}

export function TallerBizOptions({ first, opts }: { first: string; opts: TallerBizOpt[] }): React.JSX.Element {
  return (
    <>
<option value="">{first}</option>
{opts.map((b) => (
        <option key={b.id} value={b.id}>
{b.label}
</option>
      ))}
</>
  );
}

export interface TallerCardData {
name: string;
sector: string;
city: string;

rating: string | number;
reviews: string | number;
phone: string;
lang: string;
}

export function TallerCard({ c }: { c: TallerCardData }): React.JSX.Element {
  return (
    <>
<b>{c.name}</b>
{c.sector ? ' · ' + c.sector : null}
{c.city ? ' · ' + c.city : null}
<div className="dim small u-mt4">
{c.rating ? (
          <>
★ {c.rating} · {c.reviews} reseñas ·{' '}
</>
        ) : null}
{c.phone ? <>{c.phone} · </> : null}
Idioma: {c.lang}
</div>
</>
  );
}

export interface TallerFormData {
id: string;
cat: string;
title: string;
desc: string;
ai: boolean;
hasB: boolean;
name: string;
city: string;
phone: string;
sector: string;
}

function AtField({ label, children }: { label: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="at-field">
<label className="atelier-field-label">{label}</label>
{children}
</div>
  );
}

export function TallerForm({ d }: { d: TallerFormData }): React.JSX.Element {
  const id = d.id;
  return (
    <>
<div className="at-sheet" data-pack={d.id}>
<header className="at-head">
<p className="at-kicker">{d.cat}</p>
<h1 className="at-title">{d.title}</h1>
<p className="at-lead">{d.desc}</p>
</header>
{d.hasB ? null : (
          <div className="at-field">
<label className="atelier-field-label">Datos del negocio (sin ficha en cartera)</label>
<div className="atelier-meta-row">
<input id="tallerName" className="input" defaultValue={d.name} placeholder="Nombre" aria-label="Nombre" />
<input id="tallerCity" className="input" defaultValue={d.city} placeholder="Ciudad" aria-label="Ciudad" />
<input id="tallerPhone" className="input" defaultValue={d.phone} placeholder="Teléfono" aria-label="Teléfono" />
<input id="tallerSector" className="input" defaultValue={d.sector} placeholder="Sector" aria-label="Sector" />
</div>
</div>
        )}
{id === 'pack-ficha' ? (
          <>
<AtField label="Diferenciadores reales">
<textarea id="tallerStrengths" className="input" rows={3} placeholder="Antigüedad, especialidad, zona, equipo…" />
</AtField>
<AtField label="Servicios a destacar">
<textarea id="tallerServices" className="input" rows={3} placeholder="Uno por línea" />
</AtField>
<p className="at-deliver">Salida: descripción GBP, posts, QR de reseñas y guión de respuesta.</p>
</>
        ) : null}
{id === 'pack-resenas' ? (
          <>
<AtField label="Cómo vais a pedir la reseña">
<input id="tallerReviewGoal" className="input" placeholder="Mostrador, WhatsApp tras el servicio…" />
</AtField>
<ol className="at-timeline">
<li>
<b>Día 0</b> QR y texto de mostrador
              </li>
<li>
<b>Día 2</b> Seguimiento por WhatsApp
              </li>
<li>
<b>Día 7</b> Recordatorio breve
              </li>
<li>
<b>Día 14</b> Cierre del sprint
              </li>
</ol>
</>
        ) : null}
{id === 'pack-wa' ? (
          <>
<AtField label="Mensaje al abrir WhatsApp">
<textarea id="tallerWaMsg" className="input" rows={4} placeholder="Hola, escribo por…" />
</AtField>
<p className="at-deliver">Se genera el enlace wa.me y el QR con el teléfono del cliente.</p>
</>
        ) : null}
{id === 'pack-horarios' ? (
          <AtField label="Horario tal como debe figurar en Maps">
<textarea id="tallerHours" className="input" rows={5} placeholder={'L–V 09:00–14:00 y 17:00–20:00\nS 10:00–14:00\nD cerrado'} />
</AtField>
        ) : null}
{id === 'pack-posts' ? (
          <>
<AtField label="Temas del mes (opcionales)">
<textarea id="tallerPostThemes" className="input" rows={3} placeholder="Promociones reales, equipo, novedades…" />
</AtField>
<p className="at-deliver">Salida: 8 textos listos para Google Business.</p>
</>
        ) : null}
{id === 'pack-carta' ? (
          <>
<AtField label="Carta o tarifas">
<textarea id="tallerMenu" className="input at-mono" rows={8} placeholder={'Corte mujer — 18€\nTinte — 35€'} />
</AtField>
<p className="at-deliver">Una línea = un ítem. Se exporta HTML móvil con botón WhatsApp.</p>
</>
        ) : null}
{id === 'pack-nap' ? (
          <>
<AtField label="NAP exacto">
<textarea id="tallerNap" className="input" rows={3} placeholder={'Nombre\nDirección\nTeléfono'} />
</AtField>
<p className="at-deliver">Incluye lista de directorios prioritarios para homogeneizar datos.</p>
</>
        ) : null}
{id === 'pack-fotos' ? (
          <>
<AtField label="Qué hay en el local">
<textarea id="tallerPhotoNotes" className="input" rows={3} placeholder="Fachada, interior, producto, equipo…" />
</AtField>
<p className="at-deliver">Lista de tomas ordenada para subir a Maps.</p>
</>
        ) : null}
{id === 'pack-citas' ? (
          <>
<AtField label="Reglas de reserva">
<textarea id="tallerSlotNotes" className="input" rows={3} placeholder="Duración, anticipación, señal, cancelación…" />
</AtField>
<p className="at-deliver">Guión de conversación y FAQs para WhatsApp o bot.</p>
</>
        ) : null}
{id === 'pack-lsa' ? (
          <AtField label="Zonas de servicio">
<input id="tallerLsaZones" className="input" placeholder="Barrios o municipios reales" />
</AtField>
        ) : null}
{id === 'pack-callads' ? (
          <AtField label="Keywords">
<textarea id="tallerKeywords" className="input" rows={4} placeholder="servicio + ciudad" />
</AtField>
        ) : null}
{id === 'pack-entrega' ? (
          <AtField label="Entregables del contrato">
<textarea id="tallerDeliverables" className="input" rows={4} placeholder="Lista acordada con el cliente" />
</AtField>
        ) : null}
{id === 'pack-propuesta' ? (
          <>
<AtField label="Oferta (precio real)">
<input id="tallerOffer" className="input" placeholder="Ej.: Pack ficha Google — 249 €" />
</AtField>
<AtField label="Alcance y plazo">
<textarea id="tallerNotes" className="input" rows={3} placeholder="Qué incluye, sin promesas de ROI inventadas" />
</AtField>
</>
        ) : null}
{id !== 'pack-ficha' &&
id !== 'pack-resenas' &&
id !== 'pack-wa' &&
id !== 'pack-horarios' &&
id !== 'pack-posts' &&
id !== 'pack-carta' &&
id !== 'pack-nap' &&
id !== 'pack-fotos' &&
id !== 'pack-citas' &&
id !== 'pack-lsa' &&
id !== 'pack-callads' &&
id !== 'pack-entrega' &&
id !== 'pack-propuesta' ? (
          <p className="dim">Completa el contexto y genera.</p>
        ) : null}
<div className="at-cta">
{d.ai ? (
            <button type="button" className="btn btn-primary" data-arg="true" onClick={() => callExtKey('tallerGenerate', true)}>
Generar con IA
            </button>
          ) : (
            <button type="button" className="btn btn-primary" data-arg="false" onClick={() => callExtKey('tallerGenerate', false)}>
Generar plantilla
            </button>
          )}
{d.ai ? (
            <button type="button" className="btn" data-arg="false" onClick={() => callExtKey('tallerGenerate', false)}>
Solo plantilla
            </button>
          ) : null}
</div>
</div>
</>
  );
}

export interface TallerPackItem {
id: string;
accent: string;
icon: string;
title: string;
desc: string;
}

export function TallerPacks({ cats }: { cats: { cat: string; packs: TallerPackItem[] }[] }): React.JSX.Element {
  return (
    <>
{cats.map((g, i) => (
        <div key={i} className="liq-cat">
<div className="liq-cat-h">{g.cat}</div>
<div className="liq-cat-grid">
{g.packs.map((p) => (
              <button key={p.id} type="button" className="liq-card" data-act="tallerEnterMotor" data-arg={p.id}>
<span className="liq-card-ico"><DsIcon name={p.icon} /></span>
<span className="liq-card-body">
<b>{p.title}</b>
<em>{p.desc}</em>
</span>
<span className="liq-card-go">Abrir motor →</span>
</button>
            ))}
</div>
</div>
      ))}
</>
  );
}
