
import { useState } from 'react';
import { useView } from '../../store/slices/view';
import { useProspectos, removeProspectosSlice, prospectoToBiz, ProspectItem } from '../../store/slices/prospectos';
import { pushBizSlice } from '../../store/slices/biz';
import { resolveAct } from '../../lib/events';
import { telHref, waRowLink } from '../comercial/wa';
import { trackContact } from '../comercial/contact-log';
import { copyText, toast } from '../../lib/dom';
import { FlagCc } from '../intel/flagcc';
import { PhoneKind } from '../sistema/phonekind';
import { UiIcon } from '../sistema/ui-icons';
import { BizThumb } from './bizthumb';
import { openMailCompose } from '../comercial/mail-send';

export function ProspectosView(): React.JSX.Element {
    const view = useView();
    const prosp = useProspectos();
    const [sel, setSel] = useState<Set<string>>(new Set());

    const ids = prosp.map((p) => p.id || '');
    const nTel = prosp.filter((p) => !!p.phone).length;
    const nMail = prosp.filter((p) => !!p.email).length;

    const openPros = (p: ProspectItem): void => {
        try {
            const f = resolveAct('openPlaceCard');
            if (typeof f === 'function') f(p);
        } catch { /* noop */ }
    };
    const promoteOne = (p: ProspectItem): void => {
        if (!p || !p.id) return;
        pushBizSlice(prospectoToBiz(p));
        removeProspectosSlice([p.id]);
        sel.delete(p.id);
        setSel(new Set(sel));
        toast('A Cartera: «' + String(p.name || '') + '»', 'ok');
    };
    const discardOne = (p: ProspectItem): void => {
        if (!p || !p.id) return;
        removeProspectosSlice([p.id]);
        sel.delete(p.id);
        setSel(new Set(sel));
        toast('Descartado: «' + String(p.name || '') + '»', 'warn');
    };

    const selItems = (): ProspectItem[] => prosp.filter((p) => p.id && sel.has(p.id));
    const promoteSel = (): void => {
        const items = selItems();
        if (!items.length) return;
        items.forEach((p) => {
            pushBizSlice(prospectoToBiz(p));
            sel.delete(p.id as string);
        });
        removeProspectosSlice(items.map((p) => p.id as string));
        setSel(new Set(sel));
        toast('A Cartera: ' + items.length + (items.length === 1 ? ' lead' : ' leads'), 'ok');
    };
    const discardSel = (): void => {
        const items = selItems();
        if (!items.length) return;
        removeProspectosSlice(items.map((p) => p.id as string));
        setSel(new Set());
        toast('Descartados: ' + items.length, 'warn');
    };
    const copyTels = (): void => {
        const vals = prosp.filter((p) => p.phone).map((p) => String(p.phone));
        if (!vals.length) return;
        void copyText(vals.join('\n')).then((ok) => {
            if (ok) toast(String(vals.length) + ' teléfonos copiados', 'ok');
        });
    };
    const copyEmails = (): void => {
        const vals = prosp.filter((p) => p.email).map((p) => String(p.email));
        if (!vals.length) return;
        void copyText(vals.join('\n')).then((ok) => {
            if (ok) toast(String(vals.length) + ' emails copiados', 'ok');
        });
    };
    const toggleRow = (id: string): void => {
        const next = new Set(sel);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSel(next);
    };
    const selAll = (): void => setSel(new Set(ids.filter(Boolean)));
    const noneSel = (): void => setSel(new Set());

    return (
        <section className={view === 'prospectos' ? 'view active' : 'view'} id="view-prospectos">
<div className="view-head">
<h2>Leads</h2>
<span className="dim small" id="prospCount">
{prosp.length} de barridos · {nTel} con teléfono · {nMail} con email
                    </span>
                </div>
<p className="dim small">Leads contactables del Radar/Scanners, separados de la Cartera hasta que los promociones (teléfono, ficha y contacto en su fila).</p>
<div className="prosp-bulk" role="toolbar" aria-label="Acciones masivas de Leads">
<button type="button" className="btn btn-mini" onClick={selAll} disabled={!prosp.length} aria-label="Seleccionar todos los leads">Todos</button>
<button type="button" className="btn btn-mini" onClick={noneSel} disabled={!sel.size} aria-label="Ninguno: quitar la selección">Ninguno</button>
<span className="dim small">{sel.size ? sel.size + ' elegidos' : '—'}</span>
<button type="button" className="btn btn-mini btn-primary" onClick={promoteSel} disabled={!sel.size} aria-label="Promocionar los elegidos a Cartera">A Cartera ({sel.size})</button>
<button type="button" className="btn btn-mini" onClick={copyTels} disabled={!nTel} aria-label="Copiar teléfonos de la lista">Copiar teléfonos</button>
<button type="button" className="btn btn-mini" onClick={copyEmails} disabled={!nMail} aria-label="Copiar emails de la lista">Copiar emails</button>
<button type="button" className="btn btn-danger btn-mini" onClick={discardSel} disabled={!sel.size} aria-label="Descartar los elegidos">Descartar ({sel.size})</button>
                </div>

                <div id="prospList">
                    {prosp.length ? (
prosp.map((p) => {
                            const pnm = String(p.name || 'lead');
                            const mailSafe = p.email ? String(p.email).replace(/[\s<>"']/g, '') : '';
                            const wa = waRowLink(p.phone, p.cc || p.country || null, pnm);
                            const srcK = String(p.source || '');
                            const srcLabel = srcK === 'google' ? 'Google' : srcK === 'osm' ? 'OSM' : srcK;
                            return (
<div key={p.id || pnm} className="prosp-row" data-id={p.id} onClick={(e) => { if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return; openPros(p); }}>
<input type="checkbox" className="prosp-check" checked={!!p.id && sel.has(p.id)} onChange={() => p.id && toggleRow(p.id)} aria-label={'Seleccionar ' + pnm} />
<div className="prosp-id">
<BizThumb biz={p} />
<div className="prosp-main">
<b>{p.name}</b>
<span className="prosp-sub dim small">{p.sector || '—'} · {p.city || '—'} <FlagCc cc={p.country} /></span>
                                    </div>
                                </div>
                                {(srcLabel || p.reviews != null || p.zone) ? (
<span className="prosp-meta dim small">
                                        {srcLabel ? <span className={'ct-src ct-src-' + srcK}>{srcLabel}</span> : null}
                                        {srcLabel && (p.reviews != null || p.zone) ? ' · ' : ''}
                                        {p.reviews != null ? p.reviews + ' reseñas' : ''}
                                        {p.reviews != null && p.zone ? ' · ' : ''}
                                        {String(p.zone || '')}
                                    </span>
                                ) : null}
<div className="prosp-ct" aria-label={'Acciones de ' + pnm}>
<div className="ct-rail" role="group" aria-label={'Canales de contacto de ' + pnm}>
{p.phone ? (
<a className="opp-ct opp-ct-tel" href={telHref(p.phone)} aria-label={'Llamar a ' + pnm} onClick={() => trackContact(p, 'tel')}>
<UiIcon name="phone" size={13} />{p.phone}<PhoneKind phone={p.phone} cc={p.cc || p.country || null} className="pk-in" />
                                            </a>
                                        ) : null}
                                        {wa ? (
<a className="opp-ct opp-ct-wa" href={wa} target="_blank" rel="noopener noreferrer" title="WhatsApp (el número es un móvil real en su país; no verificado en la app)" aria-label={'WhatsApp a ' + pnm} onClick={() => trackContact(p, 'whatsapp')}>
<UiIcon name="wa" size={13} />WhatsApp
                                            </a>
                                        ) : null}
                                        {mailSafe ? (
<a className="opp-ct" href={'mailto:' + mailSafe} aria-label={'Escribir a ' + pnm} onClick={(e) => { e.preventDefault(); openMailCompose(p, 'fila'); }}>
<UiIcon name="mail" size={13} /><span className="opp-ct-mail">{mailSafe}</span>
                                            </a>
                                        ) : null}
                                        {p.website ? (
<a className="opp-ct" href={p.website} target="_blank" rel="noopener noreferrer" aria-label={'Web de ' + pnm}>
<UiIcon name="globe" size={13} /><span className="opp-ct-mail">web</span>
                                            </a>
                                        ) : null}
                                        {!p.phone && !mailSafe && !p.website ? <span className="opp-ct-nd" title="Sin vías de contacto reales en el registro">N/D</span> : null}
</div>
                                        {}
                                        <button type="button" className="ct-ghost" onClick={() => openPros(p)} aria-label={'Abrir ficha de ' + pnm} title="Abrir ficha">
<UiIcon name="info" size={14} />
                                        </button>
                                    </div>
<div className="prosp-acts">
<button type="button" className="btn btn-mini btn-primary prosp-promote" onClick={() => promoteOne(p)} aria-label={'Promocionar ' + pnm + ' a Cartera'}>A cartera</button>
<button type="button" className="btn btn-mini ct-danger" onClick={() => discardOne(p)} aria-label={'Descartar ' + pnm}>Descartar</button>
                                </div>
                                </div>
                            );
                        })
                    ) : (
<div className="empty" id="prospEmpty">
<b>Sin leads por triar</b>
Los barridos del Radar y los Scanners dejan aquí los negocios contactables (teléfono, email o web) para mirarlos con calma: promociona a Cartera lo que te interese y descarta lo que no.
                        </div>
                    )}
                </div>
        </section>
    );
}
