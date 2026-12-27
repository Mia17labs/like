import { useRef, useState, useEffect } from 'react';
import type { BizItem } from '../../store/slices/biz';
import { getBiz, setBizSlice } from '../../store/slices/biz';
import { googlePlaceDetails, googlePlacePhotoB64, googleVisionOcr } from './fuentes';
import { waMeLink, probableMobile, waFichaIntro } from '../comercial/wa';
import { PhoneKind } from '../sistema/phonekind';
import { trackContact } from '../comercial/contact-log';
import { resolvePlacesCandidates, buildResolveText, type PlaceCandidate } from './ficha-places';
import { useOutbox } from '../../store/slices/outbox';
import { copyText, toast } from '../../lib/dom';
import { safeCatch } from '../../lib/utils';
import { sbOn } from '../../lib/prov-fetch';
import { persistDebounced } from '../../lib/persist';
import { UiIcon } from '../sistema/ui-icons';
import { openMailCompose } from '../comercial/mail-send';
import { photoNames, placeIdOf } from './place-photo';
import { PhotoImg } from './photoimg';
import { typeTags } from './place-types';
import { SOCIAL_KEYS, SOCIAL_NAME, type SocialKey } from './social-keys';
import { socialAiNote } from './social-ai';
import { consensusOf } from '../../lib/iascore';
import { bizById } from '../intel/domain';
import { PlaceAnalisisPanel } from './placecard-analisis';

interface PlaceCardProps {
  biz: BizItem | null;
  onClose: () => void;
}

interface PlaceDetails {
  photos?: Array<{ name?: string }>;
  reviews?: Array<{ text?: { text?: string }; rating?: number; authorAttribution?: { displayName?: string }; relativePublishTimeDescription?: string }>;
  editorialSummary?: { text?: string };
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[]; periods?: Array<{ open?: { day?: number; hour?: number; minute?: number }; close?: { day?: number; hour?: number; minute?: number } }> };
  formattedAddress?: string;
  plusCode?: { compoundCode?: string; globalCode?: string } | null;
  internationalPhoneNumber?: string | null;
  nationalPhoneNumber?: string | null;
  primaryTypeDisplayName?: { text?: string } | null;
  googleMapsLinks?: { photosUri?: string; placeUri?: string; directionsUri?: string; writeAReviewUri?: string; reviewUri?: string };
}

type OcrState = 'idle' | 'loading' | 'done' | 'error';
type ResState = 'idle' | 'searching' | 'done' | 'error';
type Tab = 'resumen' | 'resenas' | 'contacto' | 'analisis';

function fmtTs(ts?: unknown): string {
  const n = Number(ts);
  if (!n) return '';
  const d = new Date(n);
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function openNowLabel(h?: PlaceDetails['currentOpeningHours']): string {
  if (!h || typeof h.openNow !== 'boolean') return '';
  if (h.openNow === false) return 'Cerrado ahora';
  const today = new Date().getDay();
  const p = (h.periods || []).find(function (x) {
    return x && x.open && x.open.day === today && x.close && x.close.hour != null;
  });
  if (!p || !p.close) return 'Abierto ahora';
  const hh = String(p.close.hour).padStart(2, '0');
  const mm = String(p.close.minute ?? 0).padStart(2, '0');
  return 'Abierto · cierra a las ' + hh + ':' + mm;
}

function Stars({ value, size }: { value: number; size?: 'sm' }): React.JSX.Element {
  const full = Math.max(0, Math.min(5, value));
  return (
    <span className={'pc-stars' + (size ? ' pc-stars--' + size : '')} aria-hidden="true">
      <span className="pc-stars-bg">★★★★★</span>
      <span className="pc-stars-fg" data-pct={Math.round((full / 5) * 20) * 5}>★★★★★</span>
    </span>
  );
}

const SOCIAL_ICON: Record<SocialKey, string> = { instagram: 'IG', facebook: 'f', tiktok: 'TT', linkedin: 'in', x: 'X', youtube: '▶' };

export function PlaceCard({ biz, onClose }: PlaceCardProps): React.JSX.Element {
  const [details, setDetails] = useState<PlaceDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [ocrTexts, setOcrTexts] = useState<string[]>([]);
  const [ocrState, setOcrState] = useState<OcrState>('idle');
  const [selPhoto, setSelPhoto] = useState<string>('');
  const [zoom, setZoom] = useState(false);
  const [tab, setTab] = useState<Tab>('resumen');
  const [resState, setResState] = useState<ResState>('idle');
  const [resErr, setResErr] = useState('');
  const [cands, setCands] = useState<PlaceCandidate[]>([]);
  const [socBusy, setSocBusy] = useState(false);
  const [socMsg, setSocMsg] = useState('');
  const cacheRef = useRef<Record<string, PlaceDetails>>({});
  const bizId = biz ? String(biz.id || '') : '';
  const pid = placeIdOf(biz);
  const clog = useOutbox().filter((m) => bizId && String(m.bizId) === bizId).slice(0, 4);

  useEffect(() => {
    if (!pid) { setDetails(null); return; }
    const cached = cacheRef.current[pid];
    if (cached) { setDetails(cached); setSelPhoto(''); return; }
    setLoading(true);
    googlePlaceDetails(pid)
      .then((d) => {
        const pd = (d || {}) as PlaceDetails;
        cacheRef.current[pid] = pd;
        setDetails(pd);
        setSelPhoto('');
      })
      .catch(() => setDetails(null))
      .finally(() => setLoading(false));
  }, [pid]);

  if (!biz) return <></>;

  const names = photoNames(details?.photos && details.photos.length ? details.photos : biz.photos, 10);
  const hero = selPhoto && names.indexOf(selPhoto) >= 0 ? selPhoto : names[0] || '';
  const heroIdx = Math.max(0, names.indexOf(hero));
  const hours = details?.regularOpeningHours?.weekdayDescriptions || details?.currentOpeningHours?.weekdayDescriptions || [];
  const reviews = details?.reviews || [];
  const editorial = details?.editorialSummary?.text || biz.editorialSummary || '';
  const priceSymbols = typeof biz.priceLevel === 'number' && biz.priceLevel >= 1 ? '€'.repeat(Math.min(biz.priceLevel, 4)) : '';
  const statusLabel = biz.businessStatus === 'OPERATIONAL' ? 'Operativo' : biz.businessStatus === 'CLOSED_TEMPORARILY' ? 'Cerrado temporalmente' : biz.businessStatus === 'CLOSED_PERMANENTLY' ? 'Cerrado definitivamente' : '';
  const closed = biz.businessStatus === 'CLOSED_TEMPORARILY' || biz.businessStatus === 'CLOSED_PERMANENTLY';
  
  const waLink = probableMobile(biz.phone, biz.cc || biz.country || 'ES') ? waMeLink(biz.phone || null, waFichaIntro(biz.source, biz.name)) : '';
  const addr = details?.formattedAddress || biz.formattedAddress || biz.address || '';
  const plusCode = details?.plusCode?.compoundCode || details?.plusCode?.globalCode || '';
  const nowLbl = openNowLabel(details?.currentOpeningHours);
  const openNow = details?.currentOpeningHours?.openNow;
  const phoneTxt = biz.phone || details?.nationalPhoneNumber || details?.internationalPhoneNumber || '';
  const gml = details?.googleMapsLinks;
  const placeUri = (gml && gml.placeUri) || biz.mapsUri || '';
  const dirUri = (gml && gml.directionsUri) || (biz.lat != null && biz.lng != null ? 'https://www.google.com/maps/dir/?api=1&destination=' + biz.lat + ',' + biz.lng : '');
  const writeReviewUri = (gml && gml.writeAReviewUri) || '';
  const primaryType = (details?.primaryTypeDisplayName && details.primaryTypeDisplayName.text) || '';
  const tags = typeTags([primaryType, biz.sector, ...(biz.types || [])]);
  const typeLbl = tags[0] || '';
  const website = biz.websiteUri || biz.website || '';
  const webHost = (() => {
    try {
      return website ? new URL(/^https?:/i.test(website) ? website : 'https://' + website).hostname.replace(/^www\./, '') : '';
    } catch {
      return '';
    }
  })();
  const mailSafe = biz.email ? String(biz.email).replace(/[\s<>"']/g, '') : '';
  const socials = (biz.socialLinks || {}) as Record<string, string>;
  const socialKeys = SOCIAL_KEYS.filter((k) => socials[k]);
  
  const socNote = socialAiNote(biz.socialAi);
  const ia = consensusOf(biz);
  
  const hasDeep = !!((biz && biz.id ? bizById(String(biz.id)) || biz : biz) || {}).deep;
  const todayIdx = (new Date().getDay() + 6) % 7;
  const nm = biz.name || 'el negocio';

  function patchBiz(patch: Partial<BizItem>): void {
    if (!biz || !biz.id) return;
    const list = getBiz();
    setBizSlice(list.map((b) => (b && String(b.id) === String(biz.id) ? { ...b, ...patch } : b)));
    try {
      persistDebounced();
    } catch {
      /* noop */
    }
  }
  
  function adoptPlace(c: PlaceCandidate): void {
    if (!biz || !biz.id || !c.id) return;
    try {
      patchBiz({ placeId: c.id });
      toast('Ficha oficial adoptada: ' + (c.name || 'Places'));
      setResState('idle');
      setCands([]);
    } catch (e) {
      safeCatch(e, 'placecard:adopt');
    }
  }
  function buscarPlaces(): void {
    if (!biz) return;
    setResState('searching');
    setResErr('');
    setCands([]);
    resolvePlacesCandidates(buildResolveText(biz.name, biz.city, biz.formattedAddress || biz.address), biz.lat, biz.lng)
      .then((list) => {
        setCands(list);
        setResState('done');
      })
      .catch((e: unknown) => {
        setResErr(String((e instanceof Error && e.message) || 'Places no responde'));
        setResState('error');
      });
  }
  
  function runOcr(): void {
    if (!hero || ocrState === 'loading') return;
    setOcrState('loading');
    setOcrTexts([]);
    googlePlacePhotoB64(hero, 800)
      .then((p) => {
        if (!p.b64) throw new Error('sin foto');
        return googleVisionOcr(p.b64);
      })
      .then((texts) => {
        setOcrTexts(texts);
        setOcrState('done');
      })
      .catch(() => setOcrState('error'));
  }
  async function buscarRedes(): Promise<void> {
    if (!biz || socBusy) return;
    setSocBusy(true);
    setSocMsg('');
    try {
      
      const { findSocialsAi } = await import('./social-ai');
      const r = await findSocialsAi({ name: biz.name || '', city: biz.city, country: biz.country, address: addr, website, phone: phoneTxt });
      const found = Object.keys(r.links).length;
      if (biz.id) patchBiz({ socialLinks: { ...socials, ...r.links }, socialAi: { model: r.model, provider: r.provider, at: Date.now(), sources: r.sources } });
      
      setSocMsg(found ? found + ' perfil' + (found === 1 ? '' : 'es') + ' encontrado' + (found === 1 ? '' : 's') + ' por ' + r.provider + ' · modelo ' + (r.model || 'N/D') : 'La IA (' + (r.provider || 'motor') + ' · modelo ' + (r.model || 'N/D') + ') no encontró perfiles oficiales con certeza');
      setTab('contacto');
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      setSocMsg(m === 'sin-motor' ? 'Conecta Perplexity, OpenRouter o Google (Gemini) en Conexiones para buscar con IA' : 'No se pudo buscar: ' + m);
    } finally {
      setSocBusy(false);
    }
  }
  function quitarRed(k: SocialKey): void {
    const next = { ...socials };
    delete next[k];
    patchBiz({ socialLinks: next });
  }
  function copyFicha(): void {
    const t = [biz?.name, typeLbl, addr, phoneTxt, website, placeUri].filter(Boolean).join('\n');
    void copyText(t).then((ok) => toast(ok ? 'Datos de la ficha copiados' : 'No se pudo copiar', ok ? 'ok' : 'warn'));
  }
  const step = (d: number): void => {
    if (!names.length) return;
    setSelPhoto(names[(heroIdx + d + names.length) % names.length]);
  };

  return (
    <div id="placeCardModal" className="preview-modal pc-modal" role="dialog" aria-modal="true" aria-label={biz.name || 'Ficha de negocio'} onKeyDown={(e) => { if (e.key === 'Escape') { if (zoom) setZoom(false); else onClose(); } }}>
      <div className="preview-backdrop" onClick={onClose}></div>
      <div className="preview-sheet place-card-sheet pc-sheet">
        <div className="preview-toolbar pc-toolbar">
          <span className="pc-toolbar-title">
            <b>Ficha</b>
            {pid ? <span className="pc-src">Ficha oficial · Google</span> : biz.source ? <span className="pc-src">Origen · {String(biz.source).charAt(0).toUpperCase() + String(biz.source).slice(1)}</span> : null}
          </span>
          <div className="preview-toolbar-actions">
            <button type="button" className="btn btn-mini" onClick={onClose} autoFocus><UiIcon name="x" />Cerrar</button>
            <button type="button" className="pc-iconbtn" onClick={copyFicha} aria-label="Copiar datos de la ficha" title="Copiar datos"><UiIcon name="copy" size={15} /></button>
          </div>
        </div>
        <div className="preview-body place-card-body pc-body">
          {names.length > 0 ? (
            <div className="pc-gallery">
              <button type="button" className="place-card-photo pc-hero" onClick={() => setZoom(true)} aria-label={'Ver foto ' + (heroIdx + 1) + ' de ' + nm + ' en grande'}>
                <PhotoImg key={hero} name={hero} w={800} alt={biz.name || 'Foto del negocio'} className="pc-hero-img" />
                <span className="pc-hero-shade" aria-hidden="true"></span>
                {names.length > 1 ? <span className="pc-photo-count">{(heroIdx + 1) + ' / ' + names.length}</span> : null}
              </button>
              {names.length > 1 ? (
                <>
                  <button type="button" className="pc-nav pc-nav--prev" onClick={() => step(-1)} aria-label="Foto anterior"><UiIcon name="back" size={16} /></button>
                  <button type="button" className="pc-nav pc-nav--next" onClick={() => step(1)} aria-label="Foto siguiente"><UiIcon name="back" size={16} /></button>
                  <div className="place-card-thumbs pc-strip">
                    {names.map((n, i) => (
                      <button key={n} type="button" className={'place-card-thumb' + (i === heroIdx ? ' is-on' : '')} aria-pressed={i === heroIdx} aria-label={'Foto ' + (i + 1) + ' de ' + nm} onClick={() => setSelPhoto(n)}>
                        <PhotoImg name={n} w={160} />
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            <div className="pc-cover" aria-hidden="true">
              <span className="pc-cover-ini">{(biz.name || '?').trim().charAt(0).toUpperCase()}</span>
            </div>
          )}
          <div className="place-card-info pc-info">
            <div className="pc-head">
              <h2 className="pc-title">{biz.name || 'Negocio'}</h2>
              {biz.rating != null || biz.reviews != null ? (
                <div className="place-card-rating pc-rating">
                  {biz.rating != null ? <span className="pc-rating-num">{biz.rating.toFixed(1)}</span> : null}
                  {biz.rating != null ? <Stars value={biz.rating} /> : null}
                  {biz.reviews != null ? <span className="pc-rating-n">({biz.reviews} reseñas)</span> : null}
                </div>
              ) : null}
              <div className="pc-sub">
                {typeLbl ? <span>{typeLbl}</span> : null}
                {priceSymbols ? <span>{priceSymbols}</span> : null}
                {nowLbl ? <span className={openNow === true ? 'pc-open' : 'pc-closed'}>{nowLbl}</span> : null}
                {biz.dist != null ? <span>{String(biz.dist)} km</span> : null}
              </div>
            </div>
            {statusLabel && closed ? <div className="pc-banner" role="note"><UiIcon name="clock" size={15} />{statusLabel} según Google</div> : null}
            {ia ? (
              <div className="pc-ia">
                <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span>
              </div>
            ) : null}
            <div className="place-card-contact pc-actions">
              {phoneTxt ? (
                <a className="pc-act" href={'tel:' + phoneTxt.replace(/\s/g, '')} onClick={() => trackContact(biz, 'tel')} aria-label={'Llamar a ' + nm + ' · ' + phoneTxt}>
                  <span className="pc-act-ico"><UiIcon name="phone" size={18} /></span><span>Llamar</span>
                </a>
              ) : null}
              {waLink ? (
                <a className="pc-act pc-act--wa" href={waLink} target="_blank" rel="noopener" onClick={() => trackContact(biz, 'whatsapp')} aria-label={'WhatsApp a ' + nm}>
                  <span className="pc-act-ico"><UiIcon name="wa" size={18} /></span><span>WhatsApp</span>
                </a>
              ) : null}
              {mailSafe ? (
                <a className="pc-act" href={'mailto:' + mailSafe} onClick={(e) => { e.preventDefault(); openMailCompose(biz, 'ficha'); }} aria-label={'Email a ' + nm}>
                  <span className="pc-act-ico"><UiIcon name="mail" size={18} /></span><span>Email</span>
                </a>
              ) : null}
              {website ? (
                <a className="pc-act" href={website} target="_blank" rel="noopener" aria-label={'Web de ' + nm}>
                  <span className="pc-act-ico"><UiIcon name="globe" size={18} /></span><span>Web</span>
                </a>
              ) : null}
              {dirUri ? (
                <a className="pc-act" href={dirUri} target="_blank" rel="noopener" aria-label={'Cómo llegar a ' + nm}>
                  <span className="pc-act-ico"><UiIcon name="route" size={18} /></span><span>Cómo llegar</span>
                </a>
              ) : null}
              {placeUri ? (
                <a className="pc-act" href={placeUri} target="_blank" rel="noopener" aria-label={'Ver ' + nm + ' en Google Maps'}>
                  <span className="pc-act-ico"><UiIcon name="map" size={18} /></span><span>Maps</span>
                </a>
              ) : null}
              <button type="button" className="pc-act pc-act--ai" onClick={() => { void buscarRedes(); }} disabled={socBusy} aria-label={'Buscar redes sociales de ' + nm + ' con IA'}>
                <span className="pc-act-ico"><UiIcon name="spark" size={18} /></span><span>{socBusy ? 'Buscando…' : 'Redes IA'}</span>
              </button>
            </div>
            <div className="pc-tabs" role="tablist" aria-label="Secciones de la ficha">
              {([['resumen', 'Resumen'], ['resenas', 'Reseñas' + (reviews.length ? ' · ' + reviews.length : '')], ['contacto', 'Contacto y redes' + (socialKeys.length ? ' · ' + socialKeys.length : '')], ['analisis', 'Análisis' + (hasDeep ? ' · ✓' : '')]] as Array<[Tab, string]>).map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-on' : undefined} onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>

            <div className="pc-panel" role="tabpanel" hidden={tab !== 'resumen'}>
              {editorial ? <p className="place-card-editorial pc-editorial">{editorial}</p> : null}
              {tags.length || priceSymbols || statusLabel ? (
                <div className="place-card-meta pc-tags">
                  {statusLabel ? <span className={'pc-tag ' + (closed ? 'pc-tag--bad' : 'pc-tag--ok')}><span className="pc-tag-dot" aria-hidden="true"></span>{statusLabel}</span> : null}
                  {priceSymbols ? <span className="pc-tag pc-tag--price">{priceSymbols}</span> : null}
                  {tags.map((t) => <span key={t} className="pc-tag"><UiIcon name="tag" size={12} />{t}</span>)}
                </div>
              ) : null}
              <ul className="pc-rows">
                {addr ? <li><UiIcon name="pin" /><span>{addr}</span></li> : null}
                {plusCode ? <li><UiIcon name="hash" /><span className="dim">Plus code · {plusCode}</span></li> : null}
                {phoneTxt ? <li><UiIcon name="phone" /><span>{phoneTxt}{phoneTxt !== '—' ? <PhoneKind phone={phoneTxt} cc={biz.cc || biz.country || null} /> : null}</span></li> : null}
                {webHost ? <li><UiIcon name="globe" /><span>{webHost}</span></li> : null}
              </ul>
              {hours.length > 0 && (
                <details className="place-card-hours pc-hours" open>
                  <summary>
                    <UiIcon name="clock" />
                    <b>Horario</b>
                    {nowLbl ? <span className={openNow === true ? 'pc-open' : 'pc-closed'}>{nowLbl}</span> : null}
                  </summary>
                  <ul>
                    {hours.slice(0, 7).map((h, i) => <li key={i} className={i === todayIdx && hours.length === 7 ? 'is-today' : undefined}>{h}</li>)}
                  </ul>
                </details>
              )}
              {loading ? <p className="pc-loading"><span className="pc-skel-line" aria-hidden="true"></span>Cargando la ficha de Google…</p> : null}
              {}
              {!pid && (
                <div className="pc-resolve">
                  <div>
                    <b>Buscar ficha en Google Places</b>
                    <span>Fotos, horario y reseñas oficiales para este negocio.</span>
                  </div>
                  {resState !== 'searching' ? (
                    <button type="button" className="btn btn-mini" onClick={buscarPlaces} aria-label={'Buscar ficha en Places de ' + nm}><UiIcon name="search" size={13} />Buscar</button>
                  ) : <span className="dim small">Buscando en Places…</span>}
                  {resState === 'error' ? <p className="dim small">{resErr}</p> : null}
                  {resState === 'done' && cands.length === 0 ? <p className="dim small">Sin coincidencias en Places.</p> : null}
                  {cands.length ? (
                    <div className="pc-cands">
                      {cands.map((c) => (
                        <button key={c.id} type="button" className="pc-cand" onClick={() => adoptPlace(c)} aria-label={'Adoptar la ficha de ' + (c.name || '')}>
                          <b>{c.name}</b>
                          <span>{c.formattedAddress || ''}{c.rating != null ? ' · ' + c.rating.toFixed(1) + '★' : ''}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
              {sbOn() && hero ? (
                <details className="place-card-ocr pc-ocr" open={ocrState !== 'idle'}>
                  <summary>Texto en fotos (OCR)</summary>
                  {ocrState === 'idle' ? <button type="button" className="btn btn-mini" onClick={runOcr}><UiIcon name="search" size={13} />Leer texto de la foto {heroIdx + 1}</button> : null}
                  {ocrState === 'loading' ? <p className="dim small">Analizando foto…</p> : null}
                  {ocrState === 'error' ? <p className="dim small">OCR no disponible.</p> : null}
                  {ocrState === 'done' ? (ocrTexts.length > 0 ? ocrTexts.map((t, i) => <pre key={i}>{t}</pre>) : <p className="dim small">No se detectó texto.</p>) : null}
                </details>
              ) : null}
            </div>

            <div className="pc-panel" role="tabpanel" hidden={tab !== 'resenas'}>
              {reviews.length > 0 ? (
                <div className="place-card-reviews">
                  {reviews.slice(0, 5).map((r, i) => {
                    const who = r.authorAttribution?.displayName || 'Anónimo';
                    return (
                      <div key={i} className="place-card-review">
                        <span className="pc-avatar" aria-hidden="true">{who.trim().charAt(0).toUpperCase() || '?'}</span>
                        <div className="pc-review-main">
                          <div className="pc-review-head">
                            <span className="place-card-review-author">{who}</span>
                            <Stars value={r.rating || 0} size="sm" />
                            {r.relativePublishTimeDescription && <span className="dim small">{r.relativePublishTimeDescription}</span>}
                          </div>
                          <p>{r.text?.text || ''}</p>
                        </div>
                      </div>
                    );
                  })}
                  {writeReviewUri ? (
                    <a className="btn btn-mini" href={writeReviewUri} target="_blank" rel="noopener"><UiIcon name="star" />Escribir reseña en Google</a>
                  ) : null}
                </div>
              ) : (
                <p className="pc-empty">{loading ? 'Cargando reseñas…' : pid ? 'Google no devolvió reseñas para esta ficha.' : 'Sin ficha de Google: busca la ficha en Places para ver reseñas.'}</p>
              )}
            </div>

            <div className="pc-panel" role="tabpanel" hidden={tab !== 'contacto'}>
              <div className="pc-social">
                <div className="pc-social-head">
                  <b>Redes sociales</b>
                  <button type="button" className="btn btn-mini" onClick={() => { void buscarRedes(); }} disabled={socBusy}><UiIcon name="spark" size={13} />{socBusy ? 'Buscando…' : socialKeys.length ? 'Volver a buscar' : 'Buscar con IA'}</button>
                </div>
                {socialKeys.length ? (
                  <div className="pc-social-list">
                    {socialKeys.map((k) => (
                      <span key={k} className={'pc-soc pc-soc--' + k}>
                        <a href={socials[k]} target="_blank" rel="noopener noreferrer"><span className="pc-soc-ico" aria-hidden="true">{SOCIAL_ICON[k]}</span>{SOCIAL_NAME[k]}<span className="pc-soc-url">{socials[k].replace(/^https:\/\/(www\.)?/, '')}</span></a>
                        <button type="button" onClick={() => quitarRed(k)} aria-label={'Quitar ' + SOCIAL_NAME[k]}><UiIcon name="x" size={12} /></button>
                      </span>
                    ))}
                  </div>
                ) : <p className="pc-empty">Aún no hay redes guardadas para este negocio.</p>}
                {socNote ? <p className="pc-src-note" role="note">{socNote}</p> : null}
                {socMsg ? <p className="pc-soc-msg" role="status">{socMsg}</p> : null}
              </div>
              <ul className="pc-rows">
                {phoneTxt ? (
                  <li><UiIcon name="phone" /><span>
                    {phoneTxt !== '—' ? (
                      
                      <a href={'tel:' + phoneTxt.replace(/\s/g, '')} onClick={() => trackContact(biz, 'tel')} aria-label={'Llamar a ' + nm + ' · ' + phoneTxt}>{phoneTxt}</a>
                    ) : phoneTxt}
                    {phoneTxt !== '—' ? <PhoneKind phone={phoneTxt} cc={biz.cc || biz.country || null} /> : null}
                  </span></li>
                ) : null}
                {mailSafe ? (
                  <li><UiIcon name="mail" /><a href={'mailto:' + mailSafe} onClick={(e) => { e.preventDefault(); openMailCompose(biz, 'ficha'); }} aria-label={'Escribir a ' + nm + ' · ' + mailSafe}>{mailSafe}</a></li>
                ) : null}
                {webHost ? (
                  <li><UiIcon name="globe" /><a href={website} target="_blank" rel="noopener" aria-label={'Web de ' + nm + ' · ' + webHost}>{webHost}</a></li>
                ) : null}
                {!phoneTxt && !mailSafe && !webHost ? <li><UiIcon name="info" /><span className="dim">Sin teléfono, email ni web en el registro</span></li> : null}
              </ul>
              {clog.length > 0 && (
                <div className="pc-log">
                  <b>Contactos registrados</b>
                  <ul>
                    {clog.map((m) => (
                      <li key={String(m.id || m.ts)}><span className="pc-log-ch">{String(m.channel || '')}</span><span>{fmtTs(m.ts)}</span><span className="dim">{String(m.status || '')}</span></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {}
            <div className="pc-panel" role="tabpanel" hidden={tab !== 'analisis'}>
              <PlaceAnalisisPanel biz={biz} />
            </div>
          </div>
        </div>
        {zoom && hero ? (
          <div className="pc-zoom" role="dialog" aria-label={'Foto de ' + nm}>
            <button type="button" className="pc-zoom-bg" onClick={() => setZoom(false)} aria-label="Cerrar foto"></button>
            <PhotoImg key={'z' + hero} name={hero} w={1600} alt={biz.name || 'Foto del negocio'} className="pc-zoom-img" />
            {names.length > 1 ? (
              <>
                <button type="button" className="pc-nav pc-nav--prev" onClick={() => step(-1)} aria-label="Foto anterior"><UiIcon name="back" size={18} /></button>
                <button type="button" className="pc-nav pc-nav--next" onClick={() => step(1)} aria-label="Foto siguiente"><UiIcon name="back" size={18} /></button>
              </>
            ) : null}
            <button type="button" className="pc-zoom-x" onClick={() => setZoom(false)} aria-label="Cerrar foto"><UiIcon name="x" size={18} /></button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
