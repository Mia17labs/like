const PLAYBOOK = [
'Moderate starter boost — do not fake community.',
'3–4 real posts per week.',
'Profile ready: bio, WhatsApp, photo and category.',
'Paid reach for launches, not as daily baseline.',
'Local reply within 24h.',
];

import { useState } from 'react';
import { useView } from '../../store/slices/view';

import { useSmm } from '../../store/slices/misc';
import { SmmTabs, SmmCatalog, SmmPanels } from './smmcomps';
import type { SmmSvc, SmmProvider as SmmProviderView } from './smmcomps';
import { callHelpToggle } from '../sistema/help';
import { BrandImg } from '../sistema/icons';

function clamp(n: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, n));
}

export function SmmView(): React.JSX.Element {
  const view = useView();
  const smm = useSmm() || {};
  const services = ((smm.services || []) as SmmServiceRow[]);
  const filter: string = smm.platFilter || 'all';
  const cats: string[] = ['all'].concat(
Array.from(new Set(services.map((s) => s.category || 'General'))).sort() as string[],
  );
  const list = services.filter((s) => filter === 'all' || (s.category || 'General') === filter);
  const rows = list.map((s) => {
    const cost: number = Number(s.rate) || 0;
    const retail: number = smm.retail && smm.retail[s.id as string] != null ? Number(smm.retail[s.id as string]) : cost > 0 ? +(cost * 1.8).toFixed(4) : 0;
    const margin: number = retail > 0 ? Math.round((1 - cost / retail) * 100) : 0;
    return { id: s.id, name: s.name, category: s.category || '', rate: cost, retail: retail, margin: margin, min: s.min, max: s.max };
  }) as unknown as SmmSvc[];
  const providers = ((smm.providers || []) as SmmProvider[]);
  const [calcSvc, setCalcSvc] = useState('');
  const [calcProv, setCalcProv] = useState('');
  const [qty, setQty] = useState('1000');
  const svc = services.find((x) => x.id === calcSvc) || null;
  const qn: number = clamp(parseInt(qty, 10) || 1000, 1, 10000000);
  const rate: number = svc ? Number(svc.rate) || 0 : 0;
    const retail: number = svc ? (smm.retail && smm.retail[svc.id as string] != null ? Number(smm.retail[svc.id as string]) : rate > 0 ? rate * 1.8 : 0) : 0;
  const cost: number = (rate * qn) / 1000;
  const price: number = (retail * qn) / 1000;
  const profit: number = price - cost;
  return (
    <section className={view === 'smm' ? 'view active' : 'view'} id="view-smm" data-demo-note="cors">
<div className="card card-pad u-mb14-bdcy" id="smmMediaJump">
<div className="card-title">
<BrandImg brand="openai" size={20} className="ai-logo" /> IA
          generador · Fotos &amp; vídeo
        </div>
<div className="card-sub">Antes en el menú lateral como Media / Imagine. Genera creatividades para posts SMM.</div>
<button type="button" className="btn btn-primary" data-act="showView" data-arg="media">
Abrir generador de imágenes
        </button>
</div>

<div className="smmx">
<header className="smmx-head">
<div>
<h2>
SMM Panel{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="smm"
data-help-key="smm"
aria-label="Ayuda: SMM Panel"
aria-expanded="false"
              >
?
              </button>
</h2>
<p className="dim">
Varias APIs de panel a la vez. Catálogo con margen y pedido por proveedor. · Some provider APIs may fail
              in-browser (CORS) until Secure.
            </p>
</div>
<div className="smmx-kpis">
<div className="smmx-kpi">
<span>Services</span>
<b id="smmStatCount">0</b>
</div>
<div className="smmx-kpi">
<span>Margen medio</span>
<b id="smmStatMargin">—</b>
</div>
<div className="smmx-kpi">
<span>APIs</span>
<b id="smmStatLink">0</b>
</div>
</div>
</header>

<div className="smmx-tabs" id="smmPlatTabs" role="tablist"><SmmTabs cats={cats} filter={filter} /></div>

<div className="smmx-grid">
<div className="smmx-main">
<div className="card card-pad smmx-panel">
<div className="smmx-panel-h">
<h3>Catálogo</h3>
<span className="dim small">Precio de venta editable · margen al instante</span>
</div>
<div className="smm-grid" id="smmCatalog"><SmmCatalog list={rows} empty={!services.length ? 'api' : null} /></div>
</div>

<div className="card card-pad smmx-panel u-mt14">
<div className="smmx-panel-h">
<h3>Calculadora</h3>
</div>
<div className="smm-calc-grid">
<div className="prop-field">
<label htmlFor="smmCalcService">Servicio</label>
<select id="smmCalcService" className="input" value={calcSvc} onChange={(e) => setCalcSvc((e.target as HTMLSelectElement).value)}>
<option value="">— Elige servicio —</option>
{list.map((s) => (
                      <option key={s.id} value={s.id}>{s.category + ' · ' + s.name}</option>
                    ))}
</select>
</div>
<div className="prop-field">
<label htmlFor="smmQty">Cantidad</label>
<input type="number" id="smmQty" className="input" value={qty} min="100" step="100" aria-label="Cantidad" onChange={(e) => setQty((e.target as HTMLInputElement).value)} />
</div>
<div className="prop-field">
<label htmlFor="smmCalcProvider">Proveedor API</label>
<select id="smmCalcProvider" className="input" value={calcProv} onChange={(e) => setCalcProv((e.target as HTMLSelectElement).value)}>
{(providers.length ? providers : [{ id: '', name: 'No provider' }]).map((p) => (
                      <option key={p.id} value={p.id ?? ''}>{p.name || p.url}</option>
                    ))}
</select>
</div>
</div>
<div className="smmx-totals">
<div>
<span>Coste</span>
<b id="smmCalcCost">{svc ? String(Math.round(cost * 100) / 100) : '—'}</b>
</div>
<div>
<span>Venta</span>
<b id="smmCalcPrice">{svc ? String(Math.round(price * 100) / 100) : '—'}</b>
</div>
<div className="smmx-profit">
<span>Beneficio</span>
<b id="smmCalcProfit">{svc ? String(Math.round(profit * 100) / 100) : '—'}</b>
</div>
</div>
</div>
</div>

<aside className="smmx-side">
<div className="card card-pad smmx-panel">
<div className="smmx-panel-h">
<h3>API providers</h3>
<button type="button" className="btn btn-mini" id="btnSmmAddProv" data-act="smmAddProvider">
+ Add
                </button>
</div>
<p className="dim small u-m0010">PerfectPanel, JAP, etc. Several at once; pick which to use per order.</p>
<div id="smmProviders" className="smmx-provs"><SmmPanels list={providers.map((p) => ({ id: p.id, name: p.name, url: p.url, key: !!p.key, ok: !!p.ok, msg: (p as { msg?: string }).msg })) as unknown as SmmProviderView[]} /></div>

<input type="hidden" id="smmUrl" />
<input type="hidden" id="smmKey" />
<span id="smmStatus" hidden></span>
</div>

<div className="card card-pad smmx-panel u-mt14">
<div className="smmx-panel-h">
<h3>After the boost</h3>
</div>
<ul className="smmx-play">
{PLAYBOOK.map((p) => (
                  <li key={p}>{p}</li>
                ))}
</ul>
</div>
</aside>
</div>
</div>
</section>
  );
}

import { getSmm, setSmmSlice, syncSmmFromS } from '../../store/slices/misc';

function smmSnap() {
    try { syncSmmFromS(); } catch { /* noop */ }
    try { return getSmm() || {}; } catch { return { providers: [] }; }
}

export function smmEnsure() {
    const sm = smmSnap();
syncSmmFromS();
    const cur = getSmm() || {};
    if (!Array.isArray(cur.providers))
cur.providers = [];
    if (!Array.isArray(cur.services))
cur.services = [];
    if (!cur.retail || typeof cur.retail !== 'object')
cur.retail = {};
    if (cur.url == null)
cur.url = '';
    if (cur.key == null)
cur.key = '';
    if (cur.platFilter == null)
cur.platFilter = 'all';
setSmmSlice(cur);

    if (sm.url && !(sm.providers || []).length) {

        const _cur = getSmm() || {};
setSmmSlice(Object.assign({}, _cur, {
providers: (_cur.providers || []).concat([{
id: 'p-legacy',
name: 'Main panel',
url: sm.url,
key: sm.key || '',
ok: false,
            }]),
        }));
    }
}
export interface SmmProvider {
id?: string;
url?: string;
key?: string;
name?: string;
ok?: boolean; 
}
export interface SmmServiceRow {
id?: string;
category?: string;
rate?: number;
name?: string;
min?: number; 
max?: number;
providerId?: string;
raw?: unknown;
}
export function setSmmRetail(id: string, val: string) {
    const v = parseFloat(val);
    if (isNaN(v) || v < 0)
        return;
smmEnsure();

    const _r = getSmm() || {};
setSmmSlice(Object.assign({}, _r, {
retail: Object.assign({}, (_r.retail || {}), { [id]: v }),
        }));
persistDebounced();
renderSMM();
}
export function smmPlatFilter(plat?: string) {
smmEnsure();
setSmmSlice({ platFilter: plat || 'all' });
persistDebounced();
renderSMM();
}
export function smmAddProvider() {
    try {
smmEnsure();

        const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

        const _c = getSmm() || {};
setSmmSlice(Object.assign({}, _c, {
providers: (_c.providers || []).concat([{
id: id,
name: 'Provider ' + ((_c.providers || []).length + 1),
url: '',
key: '',
ok: false,
            }]),
        }));
        try {
persistDebounced();
        }
        catch (e) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'smm');
        }
renderSMM();
        if (typeof toast === 'function')
toast('Provider added');
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'smm:add');
        if (typeof toast === 'function')
toast('Could not add provider: ' + errTextH(e), 'warn');
    }
}
export function smmRemoveProvider(id: string) {
smmEnsure();
    const _prov = ((getSmm().providers || []) as SmmProvider[]).filter(function (p: SmmProvider) { return p.id !== id; });
    if (!_prov.length) {
setSmmSlice({ providers: _prov, url: '', key: '' });
    }
    else {
setSmmSlice({ providers: _prov, url: _prov[0].url || '', key: _prov[0].key || '' });
    }
persistDebounced();
renderSMM();
}
export function smmSaveProvider(id: string) {
    const sm = smmSnap();
smmEnsure();
    const nameEl = ($('#smmProvName_' + id) as HTMLInputElement | null);
    const urlEl = ($('#smmProvUrl_' + id) as HTMLInputElement | null);
    const keyEl = ($('#smmProvKey_' + id) as HTMLInputElement | null);
    const p = ((sm.providers || []) as SmmProvider[]).find(function (x: SmmProvider) { return x.id === id; });
    if (!p)
        return;
p.name = (nameEl && nameEl.value.trim()) || p.name;
p.url = (urlEl && urlEl.value.trim()) || '';
    const typedKey = (keyEl && keyEl.value.trim()) || '';
    if (typedKey)
p.key = typedKey;

    const _p0 = ((getSmm().providers || []) as SmmProvider[])[0];
setSmmSlice({ url: _p0 ? _p0.url : '', key: _p0 ? _p0.key : '', providers: ((sm.providers || []) as SmmProvider[]).slice() });

    try {
        if (keyEl) keyEl.value = '';
    } catch (eK) {
safeCatch(eK, "smm");
    }
persistDebounced();
toast('Proveedor guardado: ' + p.name);
renderSMM();
}
export async function smmTestProvider(id: string) {
    const sm = smmSnap();
    try {
smmEnsure();
        const p = ((sm.providers || []) as SmmProvider[]).find(function (x: SmmProvider) { return x.id === id; });
        if (!p || !p.url) {
toast('Provider URL empty', 'warn');
            return;
        }

        (p as { msg?: string }).msg = 'Testing…';
        try {
setSmmSlice({ providers: ((sm.providers || []) as SmmProvider[]).slice() });
        } catch (eM) {
safeCatch(eM, "smm");
        }
        try {
            const body = new URLSearchParams();
            if (p.key) {
body.set('key', p.key);
body.set('action', 'balance');
            }
            const r = await fetchWithTimeout(p.url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }, 20000);
            const txt = await r.text();
            let data = null;
            try {
data = JSON.parse(txt);
            }
            catch (e) {
safeCatch(e, "smm");
            }
p.ok = r.ok || !!txt;
            (p as { msg?: string }).msg = p.ok ? (data && data.balance != null ? ('Balance ' + data.balance) : 'Reachable') : 'HTTP ' + r.status;

            try {
setSmmSlice({ providers: ((sm.providers || []) as SmmProvider[]).slice() });
            } catch (eN) {
safeCatch(eN, "smm");
            }
persistDebounced();
toast(p.name + ': ' + (p.ok ? 'OK' : 'failed'));
            try {
                await smmLoadServices(id);
            }
            catch (e2) {
safeCatch(e2, "smm");
            }
        }
        catch (e: unknown) {
p.ok = false;
            (p as { msg?: string }).msg = 'No response / CORS';

            try {
setSmmSlice({ providers: ((sm.providers || []) as SmmProvider[]).slice() });
            } catch (eN) {
safeCatch(eN, "smm");
            }
persistDebounced();
toast(p.name + ': ' + (((e as { message?: unknown } | null | undefined)?.message) || 'network') + (/Failed to fetch|NetworkError|CORS/i.test(String(((e as { message?: unknown } | null | undefined)?.message) || e)) ? ' · CORS/network — panel may block browser calls until Secure proxy' : ''), 'warn');
        }
renderSMM();
    }
    catch (e: unknown) {
        if (typeof safeCatch === "function")
safeCatch(e, "smmTestProvider");
        throw new Error("smmTestProvider: " + String(((e as { message?: unknown } | null | undefined)?.message) || e));
    }
}
export async function smmLoadServices(providerId: string) {
    const sm = smmSnap();
    try {
smmEnsure();
        const p = providerId ? ((sm.providers || []) as SmmProvider[]).find(function (x: SmmProvider) { return x.id === providerId; }) : (((sm.providers || []) as SmmProvider[]).find(function (x: SmmProvider) { return x.url; }) || null);
        if (!p || !p.url || !p.key) {
toast('Save provider URL + API key, then Load services', 'warn');
            return;
        }
        const body = new URLSearchParams();
body.set('key', p.key);
body.set('action', 'services');
        const r = await fetchWithTimeout(p.url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }, 25000);
        const txt = await r.text();
        let data;
        try {
data = JSON.parse(txt);
        }
        catch {
            throw new Error('Invalid JSON from panel (CORS or HTML error page)');
        }
        const arr = Array.isArray(data) ? data : (data.services || data.data || []);
        if (!Array.isArray(arr) || !arr.length)
            throw new Error('No services in API response');
        const _svc = arr.map(function (s?, i?) {
            const id= String(s.service || s.id || s.service_id || ('svc-' + i));
            const name = s.name || s.service_name || s.title || ('Service ' + id);
            const cat = s.category || s.type || s.platform || 'General';
            const rate = parseFloat(s.rate || s.price || s.cost || 0) || 0;
            const min = parseInt(s.min || s.minimum || 0, 10) || 0;
            const max = parseInt(s.max || s.maximum || 0, 10) || 0;
            return { id: id, name: name, category: cat, rate: rate, min: min, max: max, providerId: p.id, raw: s };
        });
setSmmSlice({ services: _svc, servicesFrom: p.name || p.url });
        try {

            const { setSmmFromApi } = await import('../../core/catalog');
setSmmFromApi(((getSmm().services || []) as SmmServiceRow[]).map(function (s: SmmServiceRow) {
                return { id: s.id, platform: s.category, metric: s.name, costMin: s.rate, costMax: s.rate };
            }));
        }
        catch (e) {
safeCatch(e, "smm");
        }
persistDebounced();

toast('Loaded ' + _svc.length + ' services from ' + (p.name || p.url));
renderSMM();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "smmLoadServices");
toast('No se pudieron cargar los servicios (revisa la conexión o la clave)', 'err');
    }
}
export function renderSmmProviders() {
    /* */
}

export function renderSMM() {
    /* */
}

export function renderSmm() { renderSMM(); }
export function renderSmmCalc() {
    /* */
}

export function saveSmmConn() {

smmEnsure();
    const url = ((($('#smmUrl') as HTMLInputElement | null)?.value?.trim()) || '');
    const key = ((($('#smmKey') as HTMLInputElement | null)?.value?.trim()) || '');
    if (url) {
        const _sp = (getSmm().providers || []).slice();
        if (!_sp.length)
_sp.push({ id: 'p1', name: 'Panel principal', url: url, key: key, ok: false });
        else {
_sp[0] = Object.assign({}, _sp[0], { url: url, key: key });
        }
setSmmSlice({ providers: _sp, url: url, key: key });
persistDebounced();
    }
renderSMM();
toast('SMM guardado');
}
export function testSmmConn() {
    const sm = smmSnap();
smmEnsure();
    const first = ((sm.providers || []) as SmmProvider[])[0];
        if (first && first.id)
            void smmTestProvider(first.id);
    else
toast('Añade un proveedor API', 'warn');
}
export function setSmmRetailFromEl(this: unknown) {
    const el = this as HTMLInputElement;
    const id = el.getAttribute('data-arg');
setSmmRetail(id as string, el.value);
}

publishHarness({ renderSMM });

import { registerAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';
import { errText as errTextH, fetchWithTimeout } from '../../lib/utils';

import { safeCatch } from '../../lib/utils';

import { toast, $ } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('smmAddProvider', smmAddProvider);

registerAct('smmRemoveProvider', (a) => smmRemoveProvider(a as string));
registerAct('smmSaveProvider', (a) => smmSaveProvider(a as string));
registerAct('smmTestProvider', (a) => smmTestProvider(a as string));
registerAct('smmPlatFilter', (a) => smmPlatFilter(a as string | undefined));
registerAct('smmLoadServices', (a) => smmLoadServices(a as string));
registerAct('setSmmRetailFromEl', setSmmRetailFromEl);
