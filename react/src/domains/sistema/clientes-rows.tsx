
import { safeUrl } from '../../lib/dom';
import { telHref, waRowLink } from '../comercial/wa';
import { trackContact } from '../comercial/contact-log';
import { resolveAct } from '../../lib/events';
import { bizById as _bizById } from '../intel/domain';
import type { BizItem } from '../../store/slices/biz';
import { BizThumb } from '../captura/bizthumb';
import { FlagCc } from '../intel/flagcc';
import { PhoneKind } from './phonekind';
import { UiIcon } from './ui-icons';
import { STAGES } from './stages';

export interface ClientesRow {
id: string;
name: string;
sector: string;
city: string;
country: string;
phone: string;
email: string;
website: string;
reviews: number | null;
source: string;
owner: string;
ud: string;

cc?: string;
stage?: string;
rating?: number | null;
}

const STAGE_NAME: Record<string, string> = Object.fromEntries(STAGES);
const nf = new Intl.NumberFormat('es-ES');

function host(u: string): string {
  try {
    return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
}

function openFicha(id: string): void {
  const biz = _bizById(id);
  if (!biz) return;
  const f = resolveAct('openPlaceCard');
  if (typeof f === 'function') f(biz);
}

function fichaDatosCell(full: BizItem | null | undefined): React.JSX.Element {
  if (!full) return <span className="cl-dim">—</span>;
  const ficha = typeof full.signals?.ficha === 'number' ? (full.signals.ficha as number) : null;
  let redes = 0;
  let redesTxt = '';
  if (full.socialLinks && typeof full.socialLinks === 'object') {
    const entradas = Object.entries(full.socialLinks).filter(([, u]) => typeof u === 'string' && !!u.trim());
    redes = entradas.length;
    if (redes) redesTxt = entradas.map(([k]) => k).join(', ');
  }
  const raw = full.score;
  const nm = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number((raw.match(/^(\d+(?:[.,]\d+)?)/) || ['', ''])[1].replace(',', '.')) : NaN;
  const ia = typeof nm === 'number' && !isNaN(nm) && nm > 0;
  if (ficha == null && !redes && !ia) return <span className="cl-dim">—</span>;
  const src = typeof full.scoreSource === 'string' && full.scoreSource ? full.scoreSource : '';
  return (
    <span className="cl-fchas">
      {ficha != null ? <span className={'cl-fcha' + (ficha >= 4 ? ' cl-fcha--ok' : ' cl-fcha--mid')} title={'Ficha Google: ' + ficha + ' de 5 medidos por el escaneo'}>Ficha {ficha}/5</span> : null}
      {redes ? <span className="cl-fcha" title={'Redes detectadas: ' + redesTxt}>{redes} {redes === 1 ? 'red' : 'redes'}</span> : null}
      {ia ? <span className="cl-fcha cl-fcha--ia" title={src ? 'Consenso IA (' + src + ')' : 'Consenso IA'}>IA {nm.toFixed(1)}</span> : null}
    </span>
  );
}

export function ClientesBody({ rows, onOpen }: { rows: ClientesRow[]; onOpen?: (id: string) => void }): React.JSX.Element {
  return (
    <>
{rows.map((b) => {
        
        const nm = String(b.name || 'el cliente');
        const mailSafe = b.email ? String(b.email).replace(/[\s<>"']/g, '') : '';
        const wa = waRowLink(b.phone, b.cc || b.country || null, nm);
        const full = _bizById(b.id);
        const st = String(b.stage || '');
        const sector = b.sector && b.sector !== '—' ? b.sector : '';
        return (
        <tr key={b.id} data-id={b.id} className="place-card-trigger cl-row" onClick={(e) => { if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return; openFicha(b.id); }}>
<td className="cl-check" data-l="">
<input type="checkbox" className="crm-check" data-id={b.id} aria-label={'Seleccionar ' + (b.name || 'cliente')} />
</td>
<td className="cl-biz" data-l="Negocio">
<span className="cl-ava" aria-hidden="true"><span>{nm.trim().charAt(0).toUpperCase() || '?'}</span>{full ? <BizThumb biz={full} className="cl-ava-img" /> : null}</span>
<span className="cl-biz-txt">
<b>{b.name || '—'}</b>
<span>{sector || 'Sin sector'}</span>
</span>
</td>
<td className="cl-loc" data-l="Ubicación" title={full && (full.formattedAddress || full.address) ? String(full.formattedAddress || full.address) : undefined}>{b.city || b.country ? <>{b.city || '—'} {b.country ? <FlagCc cc={b.country} /> : null}</> : '—'}</td>
<td className="cl-ct" data-l="Contacto">
{b.phone || mailSafe || b.website ? (
<span className="crm-ct">
{b.phone ? <a className="cl-chip cl-chip--tel" href={telHref(b.phone)} aria-label={'Llamar a ' + nm} onClick={() => trackContact(b, 'tel')}><UiIcon name="phone" size={12} />{b.phone}<PhoneKind phone={b.phone} cc={b.cc || b.country || null} className="pk-in" /></a> : null}
{wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="crm-wa cl-chip cl-chip--wa" title="WhatsApp (el número es un móvil real en su país; no verificado en la app)" aria-label={'WhatsApp a ' + nm} onClick={() => trackContact(b, 'whatsapp')}><UiIcon name="wa" size={12} />WA</a> : null}
{mailSafe ? <a className="cl-chip cl-chip--mail" href={'mailto:' + mailSafe} aria-label={'Escribir a ' + nm} onClick={() => trackContact(b, 'email')} title={mailSafe}><UiIcon name="mail" size={12} /><span>{mailSafe}</span></a> : null}
{b.website ? <a className="cl-chip cl-chip--web" href={safeUrl(/^https?:/i.test(b.website) ? b.website : 'https://' + b.website)} target="_blank" rel="noopener" title={b.website}><UiIcon name="globe" size={12} /><span>{host(b.website)}</span></a> : null}
</span>
          ) : '—'}
</td>
<td className="cl-rev" data-l="Reseñas">{b.reviews != null || b.rating ? <>{b.rating ? <span className="cl-rate">★ {Number(b.rating).toFixed(1)}</span> : null}<span className="cl-n">{b.reviews != null ? nf.format(b.reviews) : '—'}</span></> : '—'}</td>
<td className="cl-fich" data-l="Ficha">{fichaDatosCell(full)}</td>
<td data-l="Etapa">{st ? <span className={'cl-stage cl-stage--' + st}>{STAGE_NAME[st] || st}</span> : '—'}</td>
<td data-l="Origen">{b.source ? <span className={'cl-src cl-src--' + b.source}>{b.source}</span> : '—'}</td>
<td className="cl-dim" data-l="Equipo">{b.owner || '—'}</td>
<td className="cl-dim" data-l="Actualizado">{b.ud}</td>
<td className="cl-acts" data-l="">
<button type="button" className="cl-btn" data-arg={b.id} aria-label={'Ver ' + (b.name || 'cliente')} onClick={onOpen ? () => onOpen(b.id) : undefined}>
<UiIcon name="pen" size={13} />Ver
            </button>
{}
<button type="button" className="cl-btn cl-btn--ficha" onClick={() => openFicha(b.id)} aria-label={'Abrir ficha de ' + (b.name || 'cliente')}>
<UiIcon name="info" size={13} />Ficha
          </button>
</td>
</tr>
        );
      })}
</>
  );
}
