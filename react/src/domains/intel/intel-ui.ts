import { _crmOpenDetail, _persist, _qs, _refreshAfterEnrich, _safe, _showCompetencia, _showDossier, _showDossierAnalisis, _toast } from './intel-base';
import type { DossierBiz, GoogleEnrichOpts, PlacesDetails } from './intel-base';
import { analyzeWeb, deepAnalyze, renderAnalisis, renderBizIntelProfile, runAnalisis, runEnrichSelected, setAnaModelCount, toggleAnaUnify } from './intel-enrich';
import { dnsLookup, iplCreateInvisible, iplCreateShort, iplIpInfo, iplListDomains, iplListLoggers, runEmailFind, testIploggerKey, verifyBizDomains, verifyDomain } from './intel-net';
import { _bizByIdLoose, _busyState, _csCx, _csKey, _gePlacesKey, _mergeGoogle, osintCrt, osintDns, osintHeaders, osintIp, osintLink, osintMail, osintOpenWhois, osintSubs, osintWayback, renderOsintView } from './intel-osint';
import { anaAIReport, renderScore, scoreApplyConsensus, scoreCascShowBrand, scoreImportToWebs, scorePickCasc, scoreRunAgent, scoreSetModelCount, scoreToggleCasc } from './intel-score';
import type { BizItem } from '../../store/slices/biz';
import { getAnaSel as _getAnaSel, syncAnaSelFromS as _syncAnaSelFromS, setAnaSelSlice as _setAnaSelSlice } from '../../store/slices/anaSel';
import {
googleValidateAddress as _googleValidateAddress,
competenciaZona as _competenciaZona,
competenciaForBiz as _competenciaForBiz,
enrichBizOpenmart as _enrichBizOpenmart,
visionBizPhoto as _visionBizPhoto,
youtubeForBiz as _youtubeForBiz,
yelpReviewsForBiz as _yelpReviewsForBiz,
googlePlaceDetails as _googlePlaceDetails,
googlePhotoUrl as _googlePhotoUrl,
googleStreetView as _googleStreetView,
googlePagespeed as _googlePagespeed,
googleCustomSearch as _googleCustomSearch,
} from '../captura/fuentes';
import { getBiz as _getBiz } from '../../store/slices/biz';
import { bindImgFallbacks as _bindImgFallbacks } from '../../lib/img';
import { jobStart as _jobStartDirect, jobProgress as _jobProgressDirect, jobDone as _jobDoneDirect } from '../../lib/jobs';
import { registerAct } from '../../lib/events';
export function enrichBizGoogle(id?: string, opts?: GoogleEnrichOpts): Promise<DossierBiz> {
opts = opts || {};
  const b: DossierBiz | null = _bizByIdLoose(id);
  if (!b) return Promise.reject(new Error('Negocio no encontrado'));
  let p = Promise.resolve();
  if (b.placeId && _gePlacesKey()) {
p = p
      .then(function () {
        return _googlePlaceDetails(b.placeId);
      })
      .then(function (det: PlacesDetails) {
_mergeGoogle(b, det);
      })
      .catch(function (e: unknown) {
_safe(e, 'google-enrich');
      });
  }
  if (opts.addrVal !== false && b.address && _gePlacesKey() && !b.addressQuality) {
p = p
      .then(function () {
        return _googleValidateAddress(b.address);
      })
      .then(function (v: { formatted?: string; complete?: boolean }) {
b.addressQuality = v;
      })
      .catch(function (e: unknown) {
_safe(e, 'google-enrich');
      });
  }
p = p.then(function () {
    if (b.photoUrl || b.lat == null) return;
    return _googleStreetView(b.lat, b.lng).then(function (u: string) {
      if (u) {
b.streetViewUrl = u;
b.photoUrl = b.photoUrl || u;
      }
    });
  });
  if (opts.pagespeed !== false && b.website) {
p = p.then(function () {
      return _googlePagespeed(b.website)
        .then(function (ps: { score?: number | null; lcp?: string; fcp?: string }) {
b.pagespeed = ps;
        })
        .catch(function (e: unknown) {
_safe(e, 'google-enrich');
        });
    });
  }
  if (opts.presence && b.website && _csKey() && _csCx()) {
p = p.then(function () {
      return _googleCustomSearch(b.name + ' ' + (b.city || ''))
        .then(function (cs: { links?: Array<{ title?: string }> }) {
b.presence = cs;
        })
        .catch(function (e: unknown) {
_safe(e, 'google-enrich');
        });
    });
  }
  return p.then(function () {
    try {
_persist();
    } catch (eP) {
_safe(eP, 'google-enrich');
    }
    return b;
  });
}
function _stopBtnVisible(v?: boolean): void {
  const b = _qs('#btnGoogleStop');
  if (b) b.hidden = !v;
}
export function enrichAllGoogle(opts?: unknown): void {
  const o = (opts || {}) as GoogleEnrichOpts;
  const st = _busyState();
  if (!st) return;
  if (st.busy) {
_toast('Enriquecimiento ya en curso', 'warn');
    return;
  }
  if (!_gePlacesKey()) {
_toast('Añade tu Google Places key en Conexiones 3·Datos', 'warn');
    return;
  }
  const targets: DossierBiz[] = ((_getBiz() || []) as DossierBiz[]).filter(function (b: DossierBiz) {
    return (b.placeId && !(b.google && b.google.reviews)) || (!b.photoUrl && b.lat != null) || (o.pagespeed !== false && b.website && !b.pagespeed);
  });
  if (!targets.length) {
_toast('Cartera al día · nada que enriquecer con Google');
    return;
  }
st.busy = true;
st.stop = false;
_stopBtnVisible(true);
  const jobId = _jobStartDirect('Enriquecer con Google');
  let done = 0,
fotos = 0,
reviewsN = 0,
psi = 0;
  function next(i: number): void {
    if (st.stop || i >= targets.length) {
st.busy = false;
_stopBtnVisible(false);
      const msg = 'Google: ' + done + '/' + targets.length + ' leads · +' + reviewsN + ' con reviews · +' + fotos + ' fotos · +' + psi + ' PageSpeed' + (st.stop ? ' · detenido' : '');
      if (jobId) _jobDoneDirect(jobId, msg);
_toast(msg);
      try {
_persist();
      } catch (eP) {
_safe(eP, 'google-enrich');
      }
_refreshAfterEnrich();
      return;
    }
    const b = targets[i];
    void enrichBizGoogle(b.id, o)
      .then(function (nb: DossierBiz) {
done++;
        if (nb.google && nb.google.reviews) reviewsN++;
        if (nb.photoUrl) fotos++;
        if (nb.pagespeed) psi++;
      })
      .catch(function (e: unknown) {
_safe(e, 'google-enrich');
done++;
      })
      .then(function () {
        if (jobId) _jobProgressDirect(jobId, Math.round((done / targets.length) * 100), b.name || 'lead ' + (i + 1));
setTimeout(function () {
next(i + 1);
        }, 400);
      });
  }
next(0);
}
let _lastStopToast = 0;
export function stopEnrichAllGoogle(): void {
  const now = Date.now();
  if (now - _lastStopToast < 2000) return;
_lastStopToast = now;
  const st = _busyState();
  if (st) st.stop = true;
_toast('Deteniendo lote Google…', 'warn');
}
export function showDossierGoogle(id?: string): void {
  const box = _qs('#crmDetail');
  if (!box) {
_toast('Abre la ficha desde Portfolio', 'warn');
    return;
  }
box.hidden = false;
_showDossier(_bizByIdLoose(id));
  try {
_bindImgFallbacks(box);
  } catch {
    /* noop */
  }
  try {
box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch {
    /* noop */
  }
}
export function showDossierAnalisis(id?: string): void {
  const box = _qs('#anaResults');
  if (!box) return;
_showDossierAnalisis(_bizByIdLoose(id));
  try {
_bindImgFallbacks(box);
  } catch {
    /* noop */
  }
}
export function showDossierAnalisisSel(): void {

  let ana = null;
  try {
    const prev = _getAnaSel();
_syncAnaSelFromS();
ana = _getAnaSel();
    if (prev && !ana) {
      try {
_setAnaSelSlice(prev);
      } catch { /* noop */ }
ana = prev;
    }
  } catch {
ana = null;
  }
  const id = ana || ((_qs('#anaBiz') as HTMLInputElement | null)?.value) || '';
  if (!id) {
_toast('Elige un negocio arriba', 'warn');
    return;
  }
showDossierAnalisis(id);
}
export function enrichBizGoogleUi(id?: string): void {
_toast('Enriqueciendo con Google…');
enrichBizGoogle(id)
    .then(function (b: DossierBiz) {
_toast('Google listo: ' + (b.google && b.google.reviews ? 'reviews ' : '') + (b.photoUrl ? 'foto ' : '') + (b.pagespeed ? 'PageSpeed' : '').trim() || 'sin novedades');
_refreshAfterEnrich();
      try {
_crmOpenDetail(id);
      } catch (eC) {
_safe(eC, 'google-enrich');
      }
    })
    .catch(function (e?) {
_toast('Google: ' + ((e && e.message) || 'error'), 'err');
    });
}
export function uiOpenmartEnrich(id?: string): void {
_toast('Enriqueciendo con Openmart…');
_enrichBizOpenmart(id)
    .then(function (b) {
      const got: string[] = [];
      if (b.openmart?.email) got.push('email');
      if (b.openmart?.phone) got.push('teléfono');
      if (b.openmart?.ownerName) got.push('decisor');
_toast('Openmart: ' + (got.length ? got.join(' + ') : 'sin datos nuevos'), got.length ? 'ok' : 'warn', id);
_refreshAfterEnrich();
    })
    .catch(function (e?) {
_toast('Openmart: ' + ((e && e.message) || 'error'), 'err', id);
    });
}
export function uiVisionPhoto(id?: string): void {
_toast('Analizando foto con Cloud Vision…');
_visionBizPhoto(id)
    .then(function (b) {
      const n = (b.vision?.logos || []).length + (b.vision?.texts || []).length;
_toast('Vision: ' + (n ? n + ' detecciones' : 'sin logos/texto'), n ? 'ok' : 'warn', id);
showDossierGoogle(id);
    })
    .catch(function (e?) {
_toast('Vision: ' + ((e && e.message) || 'error'), 'err', id);
    });
}
export function uiYoutubeBiz(id?: string): void {
_toast('Buscando canal de YouTube…');
_youtubeForBiz(id)
    .then(function (b) {
_toast('YouTube: ' + (b.youtube?.title || ''), 'ok', id);
showDossierGoogle(id);
    })
    .catch(function (e?) {
_toast('YouTube: ' + ((e && e.message) || 'error'), 'err', id);
    });
}
export function uiCompetenciaBiz(id?: string, radiusM?: number, minRating?: number): void {
_toast('Calculando presión competitiva…');
_competenciaForBiz(id, radiusM || 5000, minRating || 0)
    .then(function (r: { count: number }) {
_toast('Competencia: ' + r.count + ' negocios' + (minRating ? ' ≥' + minRating + '★' : ''), 'ok', id);
showDossierGoogle(id);
    })
    .catch(function (e?) {
_toast('Competencia: ' + ((e && e.message) || 'error'), 'err', id);
    });
}
export function uiCompetenciaZona(): void {
_toast('Midiendo densidad competitiva…');
_competenciaZona((parseFloat(((_qs('#radarRadius') as HTMLInputElement | null)?.value) || '') * 1000) || 5000, 4)
    .then(function (c) {
      const el = _qs('#competenciaPanel');
      if (el) {
el.hidden = false;
_showCompetencia(c);
      }
_toast('Presión competitiva: ' + c.count + ' en zona', 'ok');
    })
    .catch(function (e?) {

      const missingId = undefined;
_toast('Competencia: ' + ((e && e.message) || 'error'), 'err', missingId);
    });
}
export function uiYelpReviews(id?: string): void {
_yelpReviewsForBiz(id)
    .then(function (b) {
_toast('Yelp: ' + ((b.yelp?.reviewsText || []).length) + ' reseñas traídas', 'ok', id);
showDossierGoogle(id);
    })
    .catch(function (e?) {
_toast('Yelp: ' + ((e && e.message) || 'error'), 'err', id);
    });
}

registerAct('showDossierAnalisisSel', showDossierAnalisisSel);
registerAct('analyzeWeb', analyzeWeb);
registerAct('runAnalisis', runAnalisis);
registerAct('anaAIReport', anaAIReport);
registerAct('setAnaModelCount', setAnaModelCount);
registerAct('toggleAnaUnify', toggleAnaUnify);
registerAct('runEnrichSelected', runEnrichSelected);
registerAct('enrichAllGoogle', enrichAllGoogle);
registerAct('stopEnrichAllGoogle', stopEnrichAllGoogle);
registerAct('osintDns', osintDns);
registerAct('osintIp', osintIp);
registerAct('osintCrt', osintCrt);
registerAct('osintHeaders', osintHeaders);
registerAct('osintWayback', osintWayback);
registerAct('osintOpenWhois', osintOpenWhois);
registerAct('osintLink', osintLink);
registerAct('osintMail', osintMail);
registerAct('osintSubs', osintSubs);
registerAct('renderOsintView', renderOsintView);
registerAct('runEmailFind', runEmailFind);
registerAct('testIploggerKey', testIploggerKey);
registerAct('iplIpInfo', iplIpInfo);
registerAct('iplCreateShort', iplCreateShort);
registerAct('iplCreateInvisible', iplCreateInvisible);
registerAct('iplListLoggers', iplListLoggers);
registerAct('iplListDomains', iplListDomains);
registerAct('verifyDomain', verifyDomain);
registerAct('verifyBizDomains', verifyBizDomains);
registerAct('dnsLookup', dnsLookup);
registerAct('scoreApplyConsensus', scoreApplyConsensus);
registerAct('scoreCascShowBrand', scoreCascShowBrand);
registerAct('scoreImportToWebs', scoreImportToWebs);
registerAct('scorePickCasc', scorePickCasc);
registerAct('scoreToggleCasc', scoreToggleCasc);
registerAct('scoreRunAgent', scoreRunAgent);
registerAct('scoreSetModelCount', scoreSetModelCount);
registerAct('renderScore', renderScore);
registerAct('renderAnalisis', renderAnalisis);

registerAct('renderBizIntelProfile', renderBizIntelProfile);
registerAct('enrichBizGoogleUi', (...a: unknown[]) => {
enrichBizGoogleUi(typeof a[0] === 'string' ? a[0] : undefined);
});
registerAct('uiOpenmartEnrich', (...a: unknown[]) => {
uiOpenmartEnrich(typeof a[0] === 'string' ? a[0] : undefined);
});
registerAct('showDossierGoogle', (...a: unknown[]) => {
showDossierGoogle(typeof a[0] === 'string' ? a[0] : undefined);
});
registerAct('deepAnalyze', (...a: unknown[]) => deepAnalyze((a[0] ?? null) as BizItem | null));
