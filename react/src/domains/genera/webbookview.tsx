interface Plat {
bk: string;
brand: string;
domain: string;
alt: string;
bg: string;
name: string;
desc: string;
}

const PLATS: Plat[] = [
  { bk: 'standalone', brand: 'standalone', domain: '', alt: 'ST', bg: '#E34F26', name: 'Standalone', desc: 'HTML + form / WA · generate here' },
  { bk: 'calendly', brand: 'calendly', domain: 'calendly.com', alt: 'CL', bg: '#006BFF', name: 'Calendly', desc: 'Native app · embed link' },
  { bk: 'calcom', brand: 'calcom', domain: 'cal.com', alt: 'CA', bg: '#0A66FF', name: 'Cal.com', desc: 'Open-source · self or cloud' },
  { bk: 'simplybook', brand: 'simplybook', domain: 'simplybook.me', alt: 'SB', bg: '#0EA5E9', name: 'SimplyBook', desc: 'Bookings · beauty & services' },
  { bk: 'acuity', brand: 'acuity', domain: 'acuityscheduling.com', alt: 'AQ', bg: '#6B21A8', name: 'Acuity', desc: 'Squarespace Scheduling' },
  { bk: 'booksy', brand: 'booksy', domain: 'booksy.com', alt: 'By', bg: '#00C3A5', name: 'Booksy', desc: 'Hair · beauty · barbers' },
  { bk: 'fresha', brand: 'fresha', domain: 'fresha.com', alt: 'Fr', bg: '#7C3AED', name: 'Fresha', desc: 'Salon & spa platform' },
  { bk: 'setmore', brand: 'setmore', domain: 'setmore.com', alt: 'Sm', bg: '#1E88E5', name: 'Setmore', desc: 'Free tier · calendar' },
  { bk: 'tidycal', brand: 'tidycal', domain: 'tidycal.com', alt: 'Tc', bg: '#7C3AED', name: 'TidyCal', desc: 'Simple paid calendars' },
  { bk: 'google', brand: 'google', domain: 'calendar.google.com', alt: 'G', bg: '#4285F4', name: 'Google', desc: 'Appointment schedules' },
  { bk: 'msbookings', brand: 'msbookings', domain: 'bookings.microsoft.com', alt: 'MS', bg: '#00A4EF', name: 'MS Bookings', desc: 'Microsoft 365' },
  { bk: 'whatsapp', brand: 'whatsapp', domain: 'whatsapp.com', alt: 'WA', bg: '#25D366', name: 'WhatsApp', desc: 'Direct chat booking' },
];

const TYPES = [
'Hair / beauty',
'Clinic',
'Consulting',
'Restaurant',
'Gym',
'Other',
];
const TYPE_VALS = ['salon', 'clinic', 'consulting', 'restaurant', 'sports', 'other'];
const STYLES = ['Provider link + WhatsApp', 'Embed provider only', 'WhatsApp only', 'Standalone form', 'Simple calendar CTA'];
const STYLE_VALS = ['hybrid', 'embed', 'whatsapp', 'form', 'calendar'];

import type { ActName } from '../../lib/actNames';
import { useView } from '../../store/slices/view';

import { bizById } from '../intel/domain';

import { useWebbook } from '../../store/slices/commerce';

import { getBookUi, setBookUiSlice, useBookUi } from '../../store/slices/bookUi';

import { useBizOptionsView } from '../../store/slices/misc';
import { BizOptions, type BizOption, fillBizSelect } from '../sistema/misc';

import { BK_PROVIDERS } from '../../core/catalog';
function bizOptsState(v: unknown): BizOption[] | null {
  if (!v || typeof v !== 'object') return null;
  const list = (v as { list?: unknown }).list;
  if (!Array.isArray(list)) return null;
  return list.filter((b): b is BizOption => !!b && typeof b === 'object');
}
import { callHelpToggle } from '../sistema/help';

import { setWebGenModeNav } from './websview';
import { FavTile } from '../sistema/icons';

import { brandTileColor, getBrandRecord } from '../sistema/brands';

import { esc, safeUrl, $, openExternal, downloadBlob } from '../../lib/dom';

import { resolveAct } from '../../lib/events';
function callBkProv(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function setWebGenModeNavVia(m: string): void {

  try {
setWebGenModeNav(m);
  } catch {
    /* noop */
  }
}

function callWebbook(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function platDomain(p: Plat): string {
  return p.domain || (getBrandRecord(p.brand) || { domain: '' }).domain || '';
}
export function WebbookView(): React.JSX.Element {
  const view = useView();
  const plat = useWebbook().plat || 'standalone';

  const bookUi = useBookUi();

  let wbh = '';
  try {
wbh = String(getWebbook().html || '');
  } catch {
    /* noop */
  }

  const bizOpts = bizOptsState(useBizOptionsView());

  const bkActs = bkActsState(useBkActsView());
  const bkFb = bkFbState(useBkFbView());
  return (
    <section className={view === 'webbook' ? 'view active' : 'view'} id="view-webbook">
<div className="view-head">
<h2>
Web con citas{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="webbook"
data-help-key="webbook"
aria-label="Ayuda: Web con citas"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Pick a booking provider, open its real dashboard, paste the public link, then generate a client site that embeds it.</p>
</div>
<div className="web-suite-tabs">
<button type="button" className="web-suite-tab" data-act="showView" data-arg="webs">
Webs
        </button>
<button type="button" className="web-suite-tab" data-arg="pro" onClick={() => setWebGenModeNavVia('pro')}>
Web PRO
        </button>
<button type="button" className="web-suite-tab on" data-act="showView" data-arg="webbook">
Booking
        </button>
<button type="button" className="web-suite-tab" data-act="showView" data-arg="shops">
Stores
        </button>
</div>

<div className="bk-plat-grid" id="bkPlatforms">
{PLATS.map((p) => (
          <button
key={p.bk}
type="button"
className={'bk-plat' + (p.bk === plat ? ' on' : '')}
data-bk={p.bk}
data-act="bkPickPlat"
data-arg={p.bk}
data-arg-this
          >
<FavTile className="bk-logo" brand={p.brand} label={p.alt} bg={p.bg} domain={platDomain(p)} alt={p.alt} size={22} />
<b>{p.name}</b>
<span>{p.desc}</span>
</button>
        ))}
</div>

<div className="bk-native card card-pad u-mb14" id="bkNativePanel" hidden={!bookUi.nativeOn}>
<div className="bk-native-bar">
<div className="bk-native-brand">
{bookUi.logoLbl ? (
              <FavTile id="bkNativeLogo" brand={bookUi.logoBrand || undefined} label={bookUi.logoLbl} bg={bookUi.logoBg} domain={bookUi.logoDom} alt="" size={24} />
            ) : null}
<span className="bk-ico-txt" id="bkNativeIco" hidden={!!bookUi.logoLbl}>
·
            </span>
<b id="bkNativeName">{bookUi.metaNm || 'Provider'}</b>
<em id="bkNativeHint">{bookUi.metaHint || 'Open the real dashboard'}</em>
</div>
<div className="bk-native-actions" id="bkNativeActions">{bkActs ? <BookingActs primary={bkActs.primary} admins={bkActs.admins} signup={bkActs.signup} /> : null}</div>
</div>
<div className="bk-native-body">
<p className="dim u-m0010-lh15" id="bkNativeDesc">{bookUi.metaDesc}</p>
<div className={'prov-win' + (bookUi.provActive ? ' is-active' : '')} id="bkProvWin">
<div className="prov-win-bar">
<span className="prov-win-title" id="bkProvWinTitle">
{bookUi.provTitle || 'Provider workspace'}
</span>
<div className="prov-win-acts">
<button type="button" className="btn btn-mini" title="Open provider admin in managed window" onClick={() => callBkProv('bkProvOpenPrimary')}>
Open workspace
                </button>
<button type="button" className="btn btn-mini" title="Enlarge window" onClick={() => callBkProv('bkProvExpand')}>
Expand
                </button>
<button type="button" className="btn btn-mini" title="Open in new browser tab" onClick={() => callBkProv('bkProvExternal')}>
External tab
                </button>
<button type="button" className="btn btn-mini" onClick={() => callBkProv('bkProvCloseWin')}>
Close
                </button>
</div>
</div>
<div className="prov-win-frame-wrap" id="bkProvFrameWrap">
{}
<iframe
id="bkProvFrame"
className="prov-win-frame"
title="Booking provider"
hidden={bookUi.provFrameHidden}
sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
<div className="prov-win-fallback" id="bkProvFallback">
{bkFb ? <BookingFb kind={bkFb} /> : (
                <>
<p>
<b>Provider workspace</b>
</p>
<p className="dim">
Opens the real admin in a <b>managed window</b> (browsers block embedding). <b>Open here</b> ·{' '}
<b>Expand</b> · then <b>Attach</b> the public booking URL.
                </p>
</>
                )}
</div>
</div>
</div>
<div className="prop-field u-m1200">
<label>Attach public booking URL (from the provider after setup)</label>
<div className="u-row">
<input
type="url"
id="webbookCalendly"
className="input u-flex1-mw200"
placeholder={bookUi.nativePh || 'https://calendly.com/you/30min · https://cal.com/you · …'}
aria-label="https://calendly.com/you/30min · https://cal.com/you · …"
value={bookUi.calUrl}
onChange={(e) => setBookUiSlice({ calUrl: e.currentTarget.value })}
              />
<button type="button" className="btn btn-primary btn-mini" data-act="bkAttachUrl">
Attach
              </button>
</div>
<p className="dim small u-m600" id="bkAttachStatus">{bookUi.attach}</p>
</div>
</div>
</div>

<div className="wb-steps">
<div className="wb-step">
<b>1 · Provider</b>
<span>Pick platform · open its admin.</span>
</div>
<div className="wb-step">
<b>2 · Link</b>
<span>Paste public booking URL + WA.</span>
</div>
<div className="wb-step">
<b>3 · Site</b>
<span>Generate · Preview · Export HTML.</span>
</div>
</div>
<div className="card card-pad webbook-setup">
<div className="grid g2">
<div className="prop-field">
<label htmlFor="webbookBiz">Business</label>
<select id="webbookBiz" className="input">{bizOpts ? <BizOptions list={bizOpts} /> : null}</select>
</div>
<div className="prop-field">
<label>AI model</label>
<div id="webbookModelWrap"></div>
<input type="hidden" id="webbookModel" defaultValue="" />
</div>
<div className="prop-field">
<label htmlFor="webbookType">Type</label>
<select id="webbookType" className="input" defaultValue="salon">
{TYPES.map((t, i) => (
                <option key={t} value={TYPE_VALS[i]}>
{t}
</option>
              ))}
</select>
</div>
<div className="prop-field">
<label htmlFor="webbookStyle">Booking mode</label>
<select id="webbookStyle" className="input" value={bookUi.waStyle} onChange={(e) => setBookUiSlice({ waStyle: e.currentTarget.value })}>
{STYLES.map((s, i) => (
                <option key={s} value={STYLE_VALS[i]}>
{s}
</option>
              ))}
</select>
</div>
<div className="prop-field">
<label htmlFor="webbookWa">WhatsApp</label>
<input type="text" id="webbookWa" className="input" placeholder="34600000000" aria-label="34600000000" value={bookUi.waPhone} onChange={(e) => setBookUiSlice({ waPhone: e.currentTarget.value })} />
</div>
<div className="prop-field">
<label htmlFor="webbookProviderLabel">Provider</label>
<input type="text" id="webbookProviderLabel" className="input" value={bookUi.nativeName || 'Standalone'} readOnly />
</div>
<div className="prop-field u-gridcol-full">
<label htmlFor="webbookServices">Services</label>
<textarea
id="webbookServices"
className="input"
rows={2}
placeholder="Cut 25€ · Color 45€"
aria-label="Cut 25€ · Color 45€"
            ></textarea>
</div>
<div className="prop-field u-gridcol-full">
<label htmlFor="webbookBrief">Brief</label>
<input
type="text"
id="webbookBrief"
className="input"
placeholder="Elegant dark, gold accents"
aria-label="Elegant dark, gold accents"
            />
</div>
</div>
<div className="u-row-mt12">
<button type="button" className="btn btn-primary" onClick={() => callWebbook('webbookGenerate')}>
1 · Generate
          </button>
<button type="button" className="btn" onClick={() => callWebbook('webbookPreview')}>
2 · Preview
          </button>
<button type="button" className="btn btn-mini" onClick={() => callWebbook('webbookExport')}>
3 · Export HTML
          </button>
<span className="dim small" id="webbookStatus">{bookUi.status}</span>
</div>
</div>
<div className="webbook-preview card card-pad u-mt14" id="webbookPreviewCard" hidden={!bookUi.previewReady}>
<div className="card-title">Preview</div>
<iframe id="webbookIframe" className="web-chat-iframe u-frame-520-light" sandbox="allow-scripts allow-popups allow-forms" srcDoc={wbh || undefined}></iframe>
</div>
</section>
  );
}

import { BookingActs, BookingFb, type BkAdmin } from './genera';

import { setBkActsViewSlice as _setBkActsViewSlice, setBkFbViewSlice as _setBkFbViewSlice, useBkActsView, useBkFbView } from '../../store/slices/misc';
function bkActsState(v: unknown): { primary: string; admins: BkAdmin[]; signup: string } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { primary?: unknown; admins?: unknown; signup?: unknown };
  if (typeof o.primary !== 'string' || typeof o.signup !== 'string' || !Array.isArray(o.admins)) return null;
  return { primary: o.primary, admins: o.admins.filter((a): a is BkAdmin => !!a && typeof a === 'object'), signup: o.signup };
}
function bkFbState(v: unknown): 'managed' | 'inapp' | null {
  if (!v || typeof v !== 'object') return null;
  const kind = (v as { kind?: unknown }).kind;
  return kind === 'managed' || kind === 'inapp' ? kind : null;
}

export function showBookingActs(primary: string, admins: { url: string; label: string }[], signup: string): void {
_setBkActsViewSlice({ primary, admins, signup });
}
export function showBookingFb(kind: 'managed' | 'inapp'): void {
_setBkFbViewSlice({ kind });
}

import { bindModelPickersOnce } from './mpick-bind';
import { showMpickShell, resolveMpickShell } from './mpick';
import { onModelPick } from './mpick-models';
import { getWebbook, setWebbookSlice, syncWebbookFromS } from '../../store/slices/commerce';
import type { BizItem } from '../../store/slices/biz';
import { getTerm, syncTermFromS } from '../../store/slices/term';
import type { TermState } from '../../store/slices/term';

interface _WbSnap { plat?: string; bookUrl?: string; html?: string; model?: string; _provUrl?: string }
function webbookSnap(): { bk: _WbSnap; tm: TermState } {
    let bk: _WbSnap = {}, tm: TermState = {};
    try { syncWebbookFromS(); bk = (getWebbook() as _WbSnap) || {}; } catch { /* noop */ }
    try { syncTermFromS(); tm = getTerm() || {}; } catch { /* noop */ }
    return { bk, tm };
}

import { setBodyFlag } from '../../store/slices/bodyFlags';
export function bkPickPlat(id: string, btn: Element | null) {
    void btn;
syncWebbookFromS();
setWebbookSlice({ plat: id || 'standalone' });

        try {
persistDebounced();
        }
    catch (e) {
safeCatch(e, "booking");
    }
    const meta = BK_PROVIDERS[id] || BK_PROVIDERS.standalone;

setBookUiSlice({
nativeOn: id !== 'standalone',
nativeName: meta.name || '',
nativePh: meta.placeholder || '',
    });

setBookUiSlice({
logoLbl: (meta.ico || meta.name || id || '?').slice(0, 2),
logoBg: (id === 'calcom' || id === 'acuity') ? '#0A66FF' : brandTileColor(id),
logoDom: meta.domain || '',
logoBrand: id || '',
    });

setBookUiSlice({ metaNm: meta.name || '', metaHint: meta.hint || '', metaDesc: meta.desc || '', provTitle: (meta.name || 'Provider') + ' workspace' });
    const acts = $('#bkNativeActions');
    if (acts) {
        const primary = (meta.admin && meta.admin[0] && meta.admin[0].url) || meta.signup || '';
setWebbookSlice({ _provUrl: primary });
showBookingActs(primary, (meta.admin || []).map(function (a: { url: string; label: string }) { return { url: a.url, label: a.label }; }), meta.signup || '');
    }

    try {
bkProvCloseWin();
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'booking');
    }
    if (id === 'whatsapp') {

setBookUiSlice({ waStyle: 'whatsapp' });
    }
}
export function webbookBuildHtml(biz: BizItem | null, type: string, style: string, services: string, brief: string) {
    const wbs = webbookSnap();
    const name = (biz && biz.name) || 'Business';
    const phone = (biz && biz.phone) || '';
    const city = (biz && biz.city) || '';

    const wa= String(((getBookUi().waPhone) || phone || '')).replace(/\D/g, '');
    const bookUrl= String(((getBookUi().calUrl) || (wbs.bk.bookUrl) || '')).trim();
    const plat = (wbs.bk.plat) || 'standalone';
    const prov = (BK_PROVIDERS[plat] && BK_PROVIDERS[plat].name) || plat;
    const svc= String(services || '').split('\n').map(function (s: string) {
        return s.trim();
    }).filter(Boolean);
    const svcHtml = svc.map(function (s: string) {
        return '<li>' + esc(s) + '</li>';
    }).join('') || '<li>Consultation</li>';
    let bookBlock = '';
    if (style === 'whatsapp' || plat === 'whatsapp') {
bookBlock = '<a class="btn" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent('Hola, quiero reservar con ' + name) + '" target="_blank" rel="noopener">Book on WhatsApp</a>';
    }
    else if (style === 'form') {
bookBlock = '<form class="book-form"><input name="bookName" autocomplete="name" placeholder="Name" required/><input name="bookEmail" autocomplete="email" type="email" placeholder="Email"/><input name="bookDate" type="date"/><button type="button">Request slot</button></form>';
    }
    else if (style === 'embed' || style === 'hybrid' || bookUrl) {
        if (bookUrl) {
bookBlock = '<a class="btn" href="' + safeUrl(bookUrl) + '" target="_blank" rel="noopener">Book with ' + esc(prov) + '</a>' +
                (style === 'hybrid' && wa ? '<p class="u-mt12"><a class="btn secondary" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">Or WhatsApp</a></p>' : '') +
'<p class="u-dim12-mt10">Powered by ' + esc(prov) + '</p>';
        }
        else {
bookBlock = '<div class="cal"><b>Add booking URL in MiaLike</b><p class="u-dim13">Connect ' + esc(prov) + ' and paste the public link.</p></div>';
        }
    }
    else {
bookBlock = '<div class="cal"><b>Pick a day</b><div class="cal-grid">' + [1, 2, 3, 4, 5, 6, 7].map(function (d?) {
            return '<button type="button">' + d + '</button>';
        }).join('') + '</div></div>' + (wa ? '<p class="u-mt12"><a class="btn" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp</a></p>' : '');
    }
    return '<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>' +
esc(name) + ' · Book</title><style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:#0b1020;color:#eef2ff}header{padding:48px 24px;background:linear-gradient(135deg,#1a2744,#0d1528);text-align:center}h1{margin:0 0 8px;font-size:2rem}.sub{opacity:.7}main{max-width:880px;margin:0 auto;padding:24px}.grid{display:grid;grid-template-columns:1.2fr .8fr;gap:20px}@media(max-width:720px){.grid{grid-template-columns:1fr}}.card{background:#121a2e;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:20px}' +
'ul{padding-left:18px;line-height:1.7}.btn{display:inline-block;background:#3b9eff;color:#fff;padding:12px 18px;border-radius:12px;text-decoration:none;border:0;font-weight:700;cursor:pointer}.btn.secondary{background:transparent;border:1px solid rgba(255,255,255,.25)}.cal-grid{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.cal-grid button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:#0b1020;color:#fff}.book-form{display:flex;flex-direction:column;gap:8px}.book-form input{padding:10px;border-radius:10px;border:1px solid #333;background:#0b1020;color:#fff}</style></head><body><header><h1>' +
esc(name) + '</h1><p class="sub">' +
esc(type) + ' · ' +
esc(city) + ' · ' +
esc(prov) + '</p>' +
        (phone ? ('<p class="sub">' +
esc(phone) + '</p>') : '') + '</header><main><div class="grid"><div class="card"><h2>Services</h2><ul>' +
svcHtml + '</ul><p class="u-dim14">' +
esc(brief || '') + '</p></div><div class="card"><h2>Book</h2>' +
bookBlock + '</div></div></main></body></html>';
}
export async function webbookGenerate() {
    const wbs = webbookSnap();

setBookUiSlice({ status: 'Generating…', previewReady: false });
    const biz = bizById(((($('#webbookBiz') as HTMLSelectElement | null)?.value) || ''));
    const type = ((($('#webbookType') as HTMLSelectElement | null)?.value) || 'salon');

    const style = (getBookUi().waStyle || 'hybrid');
    const services = ((($('#webbookServices') as HTMLTextAreaElement | null)?.value) || '');
    const brief = ((($('#webbookBrief') as HTMLInputElement | null)?.value) || '');
    const html = webbookBuildHtml(biz, type, style, services, brief);
syncWebbookFromS();
setWebbookSlice({ html: html });
persistDebounced();
setBookUiSlice({ status: 'Ready · ' + ((BK_PROVIDERS[(wbs.bk.plat || '')]?.name) || 'preview'), previewReady: true });
toast('Booking site generated');
}
export function webbookPreview() {
    const wbs = webbookSnap();
    const html = wbs.bk.html;
    if (!html) {
toast('Genera primero', 'warn');
        return;
    }

setBookUiSlice({ previewReady: true });
}
export function webbookExport() {
    const wbs = webbookSnap();
    const html = wbs.bk.html;
    if (!html) {
toast('Genera primero', 'warn');
        return;
    }
    downloadBlob('booking-site.html', [html], 'text/html');
}
export function renderWebbook() {
    const wbs = webbookSnap();

fillBizSelect($('#webbookBiz') as HTMLElement | null);
    const wrap = $('#webbookModelWrap');
    if (wrap) {
        const cur = wbs.bk.model || wbs.tm.model || 'puter-auto';
showMpickShell(wrap, resolveMpickShell('webbook', cur, true, {
compact: true
        }));
onModelPick('webbook', function (id: string) {
syncWebbookFromS();
setWebbookSlice({ model: id });
            const h = $('#webbookModel') as HTMLInputElement | null;
            if (h)
h.value = id;
persistDebounced();
        });
bindModelPickersOnce();
    }
    const plat = (wbs.bk.plat) || 'standalone';

bkPickPlat(plat, null);
}
let _bkPopup: Window | null = null;
export function bkProvLoadUrl(url?: string) {
    if (!url)
        return;
syncWebbookFromS();
setWebbookSlice({ _provUrl: url });
bkProvOpenPrimary();
}
export function _bkPopupFeatures(expanded: boolean) {
    const w = expanded ? Math.min(screen.availWidth - 40, 1280) : 980;
    const h = expanded ? Math.min(screen.availHeight - 60, 900) : 720;
    const left = Math.max(0, Math.floor((screen.availWidth - w) / 2));
    const top = Math.max(0, Math.floor((screen.availHeight - h) / 2));

    return 'popup=yes,noopener=yes,width=' + w + ',height=' + h + ',left=' + left + ',top=' + top + ',scrollbars=yes,resizable=yes';
}
export function bkProvOpenPrimary() {
    const wbs = webbookSnap();
    const url = (wbs.bk._provUrl) || '';
    if (!url) {
toast('Pick a provider with an admin URL', 'warn');
        return;
    }

    try {
        if (_bkPopup && !_bkPopup.closed) {
_bkPopup.location.href = url;
_bkPopup.focus();
        }
        else {
_bkPopup = window.open(url, 'mialike_bk_workspace', _bkPopupFeatures(false));
        }
    }
    catch {
_bkPopup = window.open(url, 'mialike_bk_workspace', _bkPopupFeatures(false));
    }
    if (!_bkPopup) {
toast('Popup blocked — allow popups for this site', 'warn');
        return;
    }

setBookUiSlice({ provActive: true, provFrameHidden: true });
showBookingFb('managed');

toast('Provider workspace window open');
}
export function bkProvExternal() {
    const wbs = webbookSnap();
    const url = (wbs.bk._provUrl) || '';
    if (!url) {
toast('No provider URL', 'warn');
        return;
    }

openExternal(url);
}
export function bkProvExpand() {
    const wbs = webbookSnap();
    const url = (wbs.bk._provUrl) || '';
    if (!url) {
toast('Open a provider first', 'warn');
        return;
    }
    try {
        if (_bkPopup && !_bkPopup.closed) {
_bkPopup.close();
        }
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'booking');
    }
_bkPopup = window.open(url, 'mialike_bk_workspace', _bkPopupFeatures(true));
    if (!_bkPopup) {
toast('Popup blocked — allow popups for this site', 'warn');
        return;
    }
_bkPopup.focus();

setBookUiSlice({ provActive: true });
toast('Workspace enlarged');
}
export function bkProvCloseWin() {
    try {
        if (_bkPopup && !_bkPopup.closed)
_bkPopup.close();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "booking");
    }
_bkPopup = null;

setBookUiSlice({ provActive: false, provFrameHidden: true });
setBodyFlag('prov-win-expanded', false);
showBookingFb('inapp');
}
export function bkAttachUrl() {

    const url = (getBookUi().calUrl || '').trim();
    if (!url) {
toast('Paste the public booking URL first', 'warn');

setBookUiSlice({ attach: 'Nothing to attach' });
        return;
    }
syncWebbookFromS();
setWebbookSlice({ bookUrl: url });
    try {
        if (typeof persistDebounced === 'function')
persistDebounced();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "booking");
    }

setBookUiSlice({ attach: 'Attached · will be used when you generate the client site' });
toast('Booking URL attached');
}

publishHarness({ bkPickPlat });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('bkAttachUrl', bkAttachUrl);

registerAct('bkPickPlat', (a, b) => bkPickPlat(a as string, b as Element | null));

registerAct('bkProvOpenPrimary', () => { bkProvOpenPrimary(); });
registerAct('bkProvExternal', () => { bkProvExternal(); });
registerAct('bkProvExpand', () => { bkProvExpand(); });
registerAct('bkProvCloseWin', () => { bkProvCloseWin(); });

registerAct('bkProvLoadUrl', (u) => { bkProvLoadUrl(typeof u === 'string' ? u : undefined); });
registerAct('webbookPreview', () => { webbookPreview(); });
registerAct('webbookExport', () => { webbookExport(); });
registerAct('webbookGenerate', () => { void webbookGenerate(); });
