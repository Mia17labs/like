import { _qs, _safe, _syncApiGateUI, _toast } from './intel-base';
import type { CrtEntry, DossierBiz, PlacesDetails } from './intel-base';
import { _isAdmin } from './intel-net';
import { openExternal } from '../../lib/dom';
import type { BizItem } from '../../store/slices/biz';
import { osintNormDomain as _osintNormDomain } from './osint';
import { isoDayUTC } from '../sistema/dates';
import { getConn as _getConn, syncConnFromS as _syncConnFromS } from '../../store/slices/conn';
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
import { setGoogleEnrichSlice as _setGoogleEnrichSlice, syncGoogleEnrichFromS as _syncGoogleEnrichFromS, getGoogleEnrich as _getGoogleEnrich } from '../../store/slices/misc';

import { setOsintOutSlice as _setOsintOut } from '../../store/slices/misc';
import { getBiz as _getBiz } from '../../store/slices/biz';
import { safeCatch as _safeCatchDirect, isoTLD as _isoTLDDirect, errText as errTextH } from '../../lib/utils';
import { showView as _showViewDirect } from '../sistema/hub-run';
import { accessKeyForData as _accessKeyForData } from '../../lib/access';
import { fetchJson as _fetchJson, fetchWithTimeout as _fetchWithTimeout } from '../../lib/utils';
import { modFetch as _modFetch } from '../../lib/utils';
import { provJson as _provJson, sbOn as _sbOn } from '../../lib/prov-fetch';
export async function osintDns(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const host = _osintNormDomain((_qs('#osintDnsQ') as HTMLInputElement | null)?.value);
  const type = (((_qs('#osintDnsType') as HTMLInputElement | null)?.value) || 'A');
_setOsintOut('dns', '…');
  if (!host) {
_toast('Introduce dominio', 'warn');
    return;
  }
  try {
    const d = await _modFetch('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(host) + '&type=' + encodeURIComponent(type), { headers: { Accept: 'application/dns-json' } });
_setOsintOut('dns', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('dns', errTextH(e));
  }
}

export async function osintIp(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const q= String(((_qs('#osintIpQ') as HTMLInputElement | null)?.value) || '').trim();
_setOsintOut('ip', '…');
  if (!q) {
_toast('Enter IP or host', 'warn');
    return;
  }
  try {
    const d = await _modFetch('https://ip-api.com/json/' + encodeURIComponent(q) + '?fields=status,message,country,regionName,city,zip,lat,lon,isp,org,as,query,reverse,mobile,proxy,hosting');
_setOsintOut('ip', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('ip', errTextH(e));
  }
}

export async function osintCrt(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const host = _osintNormDomain((_qs('#osintCrtQ') as HTMLInputElement | null)?.value);
_setOsintOut('crt', '…');
  if (!host) {
_toast('Introduce dominio', 'warn');
    return;
  }
  try {
    const d = await _modFetch('https://crt.sh/?q=' + encodeURIComponent('%.' + host) + '&output=json');
    const slim = (d || []).slice(0, 40).map(function (x: CrtEntry) {
      return { id: x.id, name: x.name_value, issuer: x.issuer_name, nb: x.not_before };
    });
_setOsintOut('crt', JSON.stringify(slim, null, 2));
  } catch (e) {
_setOsintOut('crt', errTextH(e) + '\nIf CORS blocks, use Operator links → Certificates site.');
  }
}

export async function osintHeaders(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  let url= String(((_qs('#osintHdrQ') as HTMLInputElement | null)?.value) || '').trim();
_setOsintOut('hdr', '…');
  if (!url) {
_toast('Enter URL', 'warn');
    return;
  }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  try {
    const r = await _fetchWithTimeout(url, { method: 'GET', mode: 'cors' });
    const headers: Record<string, string> = {};
r.headers.forEach(function (v: string, k: string) {
headers[k] = v;
    });
_setOsintOut('hdr', JSON.stringify({ status: r.status, ok: r.ok, headers: headers }, null, 2));
  } catch (e) {
_setOsintOut('hdr', 'Blocked by CORS or network: ' + errTextH(e) + '\nUse urlscan / browser devtools for full headers.');
  }
}

export async function osintWayback(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const q= String(((_qs('#osintWbQ') as HTMLInputElement | null)?.value) || '').trim();
_setOsintOut('wb', '…');
  if (!q) {
_toast('Enter URL', 'warn');
    return;
  }
  try {
    const d = await _modFetch('https://web.archive.org/cdx/search/cdx?url=' + encodeURIComponent(q) + '&output=json&limit=25&fl=timestamp,original,statuscode,mimetype');
_setOsintOut('wb', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('wb', errTextH(e));
  }
}

export function osintOpenWhois(kind?: unknown): void {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const host = _osintNormDomain((_qs('#osintWhoisQ') as HTMLInputElement | null)?.value);
  if (!host) {
_toast('Introduce dominio', 'warn');
    return;
  }
  let url = '';
  if (kind === 'rdap') url = 'https://rdap.org/domain/' + encodeURIComponent(host);
  else if (kind === 'icann') url = 'https://lookup.icann.org/en/lookup?q=' + encodeURIComponent(host);
  else url = 'https://who.is/whois/' + encodeURIComponent(host);
  try {

openExternal(url);
  } catch {
    /* noop */
  }
}

export function osintLink(kind?: unknown): void {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const q= String(((_qs('#osintLinkQ') as HTMLInputElement | null)?.value) || '').trim();
  if (!q) {
_toast('Enter target', 'warn');
    return;
  }
  const host = _osintNormDomain(q);
  const map: Record<string, string> = {
google: 'https://www.google.com/search?q=' + encodeURIComponent(q),
duck: 'https://duckduckgo.com/?q=' + encodeURIComponent(q),
shodan: 'https://www.shodan.io/search?query=' + encodeURIComponent(host || q),
censys: 'https://search.censys.io/search?resource=hosts&q=' + encodeURIComponent(host || q),
urlscan: 'https://urlscan.io/search/#' + encodeURIComponent(host || q),
vt: 'https://www.virustotal.com/gui/search/' + encodeURIComponent(host || q),
gh: 'https://github.com/search?type=code&q=' + encodeURIComponent(q),
linkedin: 'https://www.linkedin.com/search/results/all/?keywords=' + encodeURIComponent(q),
hunterweb: 'https://hunter.io/search/' + encodeURIComponent(host || q),
archive: 'https://web.archive.org/web/*/' + encodeURIComponent(host || q),
bn: 'https://builtwith.com/' + encodeURIComponent(host || q),
wappy: 'https://www.wappalyzer.com/lookup/' + encodeURIComponent(host || q),
  };
  const url: string = map[String(kind ?? '')];
  if (url) {
    try {

openExternal(url);
    } catch {
      /* noop */
    }
  }
}

export async function osintMail(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const domain = _osintNormDomain((_qs('#osintMailQ') as HTMLInputElement | null)?.value);
_setOsintOut('mail', '…');
  if (!domain) {
_toast('Introduce dominio', 'warn');
    return;
  }
  
  if (_sbOn()) {
    try {
      const d = await _provJson({ provider: 'hunter', method: 'GET', path: '/v2/domain-search', query: { domain: domain, limit: 10 } });
_setOsintOut('mail', JSON.stringify(d, null, 2));
    } catch (e) {
_setOsintOut('mail', errTextH(e));
    }
    return;
  }
_syncConnFromS();
  const key = ((_getConn() || {}).hunter || '').trim();
  if (!key) {
_setOsintOut('mail', 'No Hunter key in Connections. Connect Hunter to list emails.\nDomain syntax only: * @' + domain);
    return;
  }
  try {
    const d = await _modFetch('https://api.hunter.io/v2/domain-search?domain=' + encodeURIComponent(domain) + '&api_key=' + encodeURIComponent(key));
_setOsintOut('mail', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('mail', errTextH(e));
  }
}

export async function osintSubs(): Promise<void> {
  if (!_isAdmin()) {
_toast('Solo admin', 'warn');
    return;
  }
  const host = _osintNormDomain((_qs('#osintSubQ') as HTMLInputElement | null)?.value);
_setOsintOut('subs', '…');
  if (!host) {
_toast('Introduce dominio', 'warn');
    return;
  }
  try {
    const d = await _modFetch('https://crt.sh/?q=' + encodeURIComponent('%.' + host) + '&output=json');
    const set: Record<string, number> = {};
    (d || []).forEach(function (x: CrtEntry) {
String(x.name_value || '').split(/[\n\s]+/).forEach(function (n: string) {
n = n.trim().toLowerCase();
        if (n && n.indexOf(host) >= 0) set[n] = 1;
      });
    });
    const list = Object.keys(set).sort();
_setOsintOut('subs', list.length ? list.join('\n') : 'No names returned (or CORS blocked).');
  } catch (e) {
_setOsintOut('subs', errTextH(e));
  }
}

export function renderOsintView(): void {
  if (!_isAdmin()) {
_toast('Osint is admin-only', 'warn');
_showViewDirect('panel');
    return;
  }
  try {
_syncApiGateUI('iplogger');
  } catch (e) {
_safe(e, 'osint');
  }
}

export function _gePlacesKey() {
  try {
    return _accessKeyForData('places');
  } catch {
    return '';
  }
}
export function _csKey() {
_syncConnFromS();
  return ((_getConn() || {}).csKey) || '';
}
export function _csCx() {
_syncConnFromS();
  return ((_getConn() || {}).csCx) || '';
}
export function _busyState() {
_syncGoogleEnrichFromS();

  let ge = null;
  try {
ge = _getGoogleEnrich() || null;
  } catch {
ge = null;
  }
  if (ge) {
    return ge;
  }
  try {
_setGoogleEnrichSlice({ busy: false, stop: false });
  } catch {
    /* noop */
  }
  return { busy: false, stop: false };
}
export function _bizByIdLoose(id?: string) {
  return (_getBiz() || []).find(function (x: BizItem) {
    return String(x.id) === String(id);
  }) || null;
}
export function _mergeGoogle(b?: DossierBiz | null, det?: PlacesDetails | null): void {
  if (!b || !det) return;
b.google = b.google || {};
  if (det.rating != null) b.rating = Number(det.rating) || b.rating || null;
  if (det.userRatingCount != null) b.reviews = Number(det.userRatingCount) || b.reviews;
  if (det.websiteUri && !b.website) b.website = det.websiteUri;
  if (det.nationalPhoneNumber && !b.phone) b.phone = det.nationalPhoneNumber;
  if (det.editorialSummary && det.editorialSummary.text) b.google.editorial = det.editorialSummary.text;
  if (Array.isArray(det.regularOpeningHours) && det.regularOpeningHours.weekdayDescriptions) {
b.google.hours = (det.regularOpeningHours.weekdayDescriptions || []).slice(0, 7);
  }
  if (Array.isArray(det.reviews)) {
b.google.reviews = det.reviews.slice(0, 5).map(function (rv: { authorAttribution?: { displayName?: string }; rating?: number | null; text?: { text?: string }; relativePublishTimeDescription?: string }) {
      return { autor: (rv.authorAttribution && rv.authorAttribution.displayName) || '?', rating: rv.rating || null, texto: (rv.text && rv.text.text) || '', fecha: rv.relativePublishTimeDescription || '' };
    });
  }
  if (Array.isArray(det.photos) && det.photos.length) {
b.google.photoName = det.photos[0].name || '';
b.photoUrl = _googlePhotoUrl(det.photos[0].name || '', 800);
  }
b.google.enrichedAt = isoDayUTC();
b.google.source = 'Google Places API (New)';
}
