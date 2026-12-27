
import { eur } from '../../lib/dom';
import type { BizItem } from '../../store/slices/biz';
import { svcById } from '../comercial/svcatalog';
import { toggleService, anaToProposal, applyAnaPack } from '../comercial/comercial';
import { UiIcon } from '../sistema/ui-icons';
import type { AnaChannel, AnaDeep, AnaService } from './intel-base';

export type ChTone = 'ok' | 'gap' | 'nd';

export function channelTone(st: string): ChTone {
  const s = String(st || '');
  if (s === 'presente' || s === 'con-datos' || s === 'detectada' || s === 'verificado-parcial') return 'ok';
  if (s === 'no-detectada' || s === 'sin-reseñas') return 'gap';
  const m = /^ficha (\d)\/5/.exec(s);
  if (m) return Number(m[1]) >= 4 ? 'ok' : 'gap';
  return 'nd';
}

const ST_LABEL: Record<string, string> = {
  presente: 'Detectada',
  'no-detectada': 'No detectada',
  'con-datos': 'Con datos',
  'sin-reseñas': 'Sin reseñas',
  detectada: 'Detectada',
  'no-verificada': 'Sin verificar',
  'verificado-parcial': 'Perfil detectado',
  'no-verificado': 'Sin verificar',
  'n/d': 'Sin herramienta',
};
function stLabel(st: string): string {
  if (ST_LABEL[st]) return ST_LABEL[st];
  return st ? st.charAt(0).toUpperCase() + st.slice(1) : 'N/D';
}

const CH_ICON: Record<string, string> = { web: 'web', gbp: 'pin', reputacion: 'star', social: 'hash', seo: 'search', competencia: 'chart' };

const CH_SVC: Record<string, string> = { web: 'web-pro', gbp: 'gbp', reputacion: 'repu', seo: 'seo-local' };

function setupOf(id: string): number {
  const s = svcById(id);
  return Number((s && s[3]) ?? 0) || 0;
}

function Fact({ label, v }: { label: string; v: unknown }): React.JSX.Element {
  const has = v != null && v !== '';
  return (
    <div className="a3-fact">
      <span>{label}</span>
      {has ? <b>{String(v)}</b> : <b className="a3-nd">N/D</b>}
    </div>
  );
}

export function AnaHero({ b, deep, services }: { b?: BizItem | null; deep: AnaDeep; services: AnaService[] }): React.JSX.Element {
  const ch = deep.channels || [];
  const gbp = ch[1] && ch[1].status && ch[1].status.startsWith('ficha ') ? ch[1].status : null;
  const mrr = Number(deep.packCost) || 0;
  const setup = services.reduce((a, s) => a + setupOf(s.id), 0);
  const gaps = ch.filter((c) => channelTone(c.status) === 'gap').length;
  const name = (b && b.name) || '—';
  const where = [b && (b.sector || b.category), b && b.city].filter(Boolean).join(' · ');
  const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('') || '·';
  return (
    <div className="a3-hero">
      <div className="a3-id">
        <div className="a3-id-top">
          <span className="a3-ava" aria-hidden="true">{ini}</span>
          <div className="a3-id-txt">
            <span className="a3-kicker">Radiografía comercial · 360</span>
            <b className="a3-name">{name}</b>
            {where ? <span className="a3-where">{where}</span> : null}
          </div>
          <span className={'a3-gaps' + (gaps ? ' is-hot' : '')}>
            <b>{gaps}</b> {gaps === 1 ? 'hueco vendible' : 'huecos vendibles'}
          </span>
        </div>
        <div className="a3-facts" aria-label="Datos observados">
          <span className="a3-facts-h">Datos observados</span>
          <Fact label="Reputación" v={ch[2] && ch[2].value} />
          <Fact label="Teléfono" v={deep.brandDossier && deep.brandDossier.phone} />
          <Fact label="Web" v={deep.brandDossier && deep.brandDossier.domain} />
          <Fact label="Ficha Google" v={gbp} />
        </div>
        <p className="a3-src">Fuente: OSM/APIs/usuario. Lo no medido aparece como N/D.</p>
      </div>
      <div className="a3-money">
        <span className="a3-kicker">Coste del pack recomendado</span>
        <div className="a3-mrr"><b>{eur(mrr)}</b><span>/mes</span></div>
        <div className="a3-money-rows">
          <div><span>Puesta en marcha</span><b>{eur(setup)}</b></div>
          <div><span>Primer año (setup + 12 meses)</span><b>{eur(setup + mrr * 12)}</b></div>
          <div><span>Servicios en el pack</span><b>{services.length}</b></div>
        </div>
        <p className="a3-note">Tarifas publicadas del catálogo para los servicios recomendados. No es una previsión de ingresos.</p>
      </div>
    </div>
  );
}

export function AnaChannels({ channels, services }: { channels: AnaChannel[]; services: AnaService[] }): React.JSX.Element {
  const tones = channels.map((c) => channelTone(c.status));
  const n = { ok: tones.filter((t) => t === 'ok').length, gap: tones.filter((t) => t === 'gap').length, nd: tones.filter((t) => t === 'nd').length };
  return (
    <div className="card card-pad u-mb16 a3-card">
      <div className="a3-card-head">
        <div>
          <div className="card-title">Estado por canal</div>
          <div className="card-sub">Hechos observados por las fuentes conectadas. Los canales sin herramienta muestran n/d.</div>
        </div>
        <div className="a3-legend">
          <span className="a3-lg a3-lg--ok"><i aria-hidden="true"></i>{n.ok} en orden</span>
          <span className="a3-lg a3-lg--gap"><i aria-hidden="true"></i>{n.gap} huecos</span>
          <span className="a3-lg a3-lg--nd"><i aria-hidden="true"></i>{n.nd} sin medir</span>
        </div>
      </div>
      <div className="a3-meter" aria-hidden="true">
        {tones.map((t, i) => <span key={i} className={'a3-seg a3-seg--' + t}></span>)}
      </div>
      <div className="a3-signals">
        {channels.map((c, i) => {
          const tone = tones[i];
          const sid = c.key ? CH_SVC[c.key] : undefined;
          const fix = tone === 'gap' && sid ? services.find((s) => s.id === sid) : undefined;
          return (
            <div key={i} className={'a3-sig a3-sig--' + tone}>
              <div className="a3-sig-top">
                <span className="a3-sig-ico" aria-hidden="true"><UiIcon name={(c.key && CH_ICON[c.key]) || 'grid'} size={15} /></span>
                <span className="a3-sig-label">{c.label}</span>
                <span className="a3-sig-st">{stLabel(c.status)}</span>
              </div>
              {}
              {c.value && c.key !== 'gbp' ? <b className="a3-sig-val">{String(c.value)}</b> : null}
              <p className="a3-sig-detail">{c.detail}</p>
              {fix ? (
                <div className="a3-sig-fix">
                  <span>Oportunidad</span>
                  <b>{fix.name}</b>
                  <em>{eur(fix.mrr)}/mes</em>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AnaPlan({ services }: { services: AnaService[] }): React.JSX.Element {
  const inPack = services.filter((s) => s.inPack).length;
  return (
    <div className="card card-pad a3-card a3-plan">
      <div className="a3-card-head">
        <div>
          <div className="card-title">Servicios recomendados · basados en hechos observados</div>
          <div className="card-sub">Cada recomendación cita el hecho que la motiva. Puedes añadirlos al pack uno a uno o todos a la vez.</div>
        </div>
        <span className="a3-plan-count">{inPack} de {services.length} en el pack</span>
      </div>
      {services.length ? (
        <ol className="a3-steps">
          {services.map((s, i) => (
            <li key={s.id + i} className={'a3-step' + (s.inPack ? ' is-in' : '')}>
              <span className="a3-step-n" aria-hidden="true">{i + 1}</span>
              <div className="a3-step-main">
                <b>{s.name}</b>
                <span>{s.reason}</span>
              </div>
              <div className="a3-step-price">
                <b>{eur(s.mrr)}/mes</b>
                <span>Setup {eur(setupOf(s.id))}</span>
              </div>
              <button type="button" className={'btn btn-mini' + (s.inPack ? ' a3-in' : '')} data-arg={s.id} onClick={() => toggleService(s.id)} aria-pressed={s.inPack}>
                {s.inPack ? <><UiIcon name="check" size={13} />Quitar</> : 'Añadir'}
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="a3-empty">Sin servicios recomendados con los hechos observados.</p>
      )}
      <div className="a3-cta">
        <button type="button" className="btn btn-primary" onClick={() => applyAnaPack()}>
          Aplicar pack completo
        </button>
        <button type="button" className="btn" onClick={() => anaToProposal()}>
          Crear propuesta con este pack →
        </button>
      </div>
    </div>
  );
}

const SOCIALS: Array<[string, string]> = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['youtube', 'YouTube']];

export function AnaIdentity({ deep }: { deep: AnaDeep }): React.JSX.Element {
  return (
    <div className="card card-pad a3-card a3-ident">
      <div className="card-title">Identidad digital</div>
      <span className="a3-kicker">Dominio candidato</span>
      <b className="a3-domain">{deep.domain || 'N/D'}</b>
      <p className="a3-note">Sugerencia de nombre — verifícalo en Datos → DNS antes de incluirlo en la propuesta.</p>
      <span className="a3-kicker">Redes</span>
      <ul className="a3-soc">
        {SOCIALS.map(([k, lbl]) => {
          const on = !!(deep.social && deep.social[k]);
          return (
            <li key={k} className={'a3-soc-i a3-soc--' + k + (on ? ' is-on' : '')}>
              <span>{lbl}</span>
              <em title={on ? undefined : 'Sin fuente de redes conectada'}>{on ? 'Perfil detectado' : 'N/D · no verificado'}</em>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
