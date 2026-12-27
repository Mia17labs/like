import { hmsEs } from '../sistema/dates';
import { _persist, _qs, _toast } from './comercial-base';
import { crmImportJSON } from './comercial-crm';
import { copyCallLine, copyObjText, inboxMarkRead, mondayUsePack, renderServices, sendTeamChat, toggleService } from './comercial-msg';
import { assignBizOwner, goProposalFor, pipeOwnerFilterUser, propGenerateAiMsg, propMsgStyle, renderPipeline, renderProposals, showMorePipeline } from './comercial-prop';
import type { SmspoolState, SmsOrder as SmsOrderState } from '../../store/slices/smspool';
import { smsStatusLabel as _smsStatusLabel } from './sms';
import { getSmspool as _getSmspool, setSmspoolSlice as _setSmspoolSlice, pushSmspoolOrderSlice as _pushSmspoolOrderSlice, syncSmspoolFromS as _syncSmspoolFromS } from '../../store/slices/smspool';
import { getSmsLogView as _getSmsLogView, setSmsLogViewSlice as _setSmsLogViewSlice } from '../../store/slices/misc';
import { fetchWithTimeout as _fetchWithTimeout } from '../../lib/utils';
import { provText as _provText, sbOn as _sbOn } from '../../lib/prov-fetch';
import { saveServerKey as _saveServerKey } from '../../lib/ai-edge';
import { SMSPOOL_BASE as _SMSPOOL_BASE } from '../captura/apiconfig';
import { registerAct } from '../../lib/events';
function _errMsg(e: unknown): string {
  return String((e as { message?: unknown } | null | undefined)?.message);
}
export interface SmspoolLive extends SmspoolState {
_polls?: Record<string, ReturnType<typeof setTimeout>>;
}
function _smspool(): SmspoolLive {

  try {
_syncSmspoolFromS();
    return (_getSmspool() || {}) as SmspoolLive;
  } catch {
    return {} as SmspoolLive;
  }
}

export function smsLog(msg: string, kind: string): void {
  const box = _qs('#smsLog');
  if (!box) return;

  const cur = (_getSmsLogView() as { time: string; msg: string; cls: string }[]).filter((r) => !!r && typeof r === 'object');
cur.push({ time: hmsEs(), msg, cls: 'log-row' + (kind ? ' ' + kind : '') });
  while (cur.length > 40) cur.shift();
_setSmsLogViewSlice(cur);
}
export async function smsApi(path: string, params?: Record<string, string>) {
params = params || {};
_syncSmspoolFromS();
  const key = ((_getSmspool() && (_getSmspool()).key) || '');
  if (!_sbOn() && !key && path.indexOf('retrieve_all') < 0) throw new Error('Falta API key');
  
  if (_sbOn()) {
    const text = await _provText({ provider: 'smspool', method: 'POST', path: path, data: params });
    let data;
    try {
data = JSON.parse(text);
    } catch {
      throw new Error('Respuesta no JSON: ' + text.slice(0, 120));
    }
    if (data && data.success === 0) {
      const err = (data.errors && data.errors[0] && (data.errors[0].message || data.errors[0].description)) || data.message || 'Error SMSPool';
      throw new Error(err);
    }
    return data;
  }
  const body = new URLSearchParams();
Object.keys(params).forEach(function (k: string) {
    if (params[k] !== undefined && params[k] !== null && params[k] !== '') body.append(k, params[k]);
  });
  if (key) body.append('key', key);
  const base = _SMSPOOL_BASE || '';
  const url = base + path;
  let r;
  try {
r = await _fetchWithTimeout(url, {
method: 'POST',
headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
body: body.toString(),
    });
  } catch (netErr) {

    if (/purchase|cancel/i.test(path)) throw netErr;
    const q = body.toString();
r = await _fetchWithTimeout(url + (q ? '?' + q : ''), { method: 'GET' });
  }
  const text = await r.text();
  let data;
  try {
data = JSON.parse(text);
  } catch {
    throw new Error('Respuesta no JSON: ' + text.slice(0, 120));
  }
  if (data && data.success === 0) {
    const err = (data.errors && data.errors[0] && (data.errors[0].message || data.errors[0].description)) || data.message || 'Error SMSPool';
    throw new Error(err);
  }
  return data;
}
export async function smsSaveKey(): Promise<void> {
  const k = _qs('#smsKey') as HTMLInputElement | null;
  const key = k ? k.value.trim() : '';
  if (!key) {
_toast('Pega tu API key', 'warn');
    return;
  }
  
  if (_sbOn()) {
    const r = await _saveServerKey('smspool', key);
    if (!r.ok) {
_toast('No se guardó: ' + (r.error || 'error'), 'err');
      return;
    }
    try {
      if (k) k.value = '';
    } catch { /* noop */ }
smsLog('API key en el servidor', 'ok');
    await smsBalance();
    await smsLoadCountries();
    await smsLoadServices();
    return;
  }
_syncSmspoolFromS();
_setSmspoolSlice({ key: key });
_persist();
smsLog('API key guardada', 'ok');
  await smsBalance();
  await smsLoadCountries();
  await smsLoadServices();
}
export async function smsBalance(): Promise<void> {
  try {
    const d = await smsApi('/request/balance', {});
_setSmspoolSlice({ balance: d.balance != null ? d.balance : d.data && d.data.balance });
_persist();
renderSmspool();
smsLog('Saldo: $' + String(_smspool().balance), 'ok');
_toast('Saldo: $' + String(_smspool().balance));
  } catch (e: unknown) {
smsLog('Saldo: ' + _errMsg(e), 'baja');
_toast(_errMsg(e), 'err');
  }
}
export async function smsLoadCountries(): Promise<void> {
  try {
    let d = await smsApi('/country/retrieve_all', {});
    if (!Array.isArray(d) && d.data) d = d.data;
_setSmspoolSlice({ countries: Array.isArray(d) ? d : [] });
_persist();
renderSmspool();
smsLog('Países cargados: ' + _smspool().countries.length, 'ok');
  } catch (e: unknown) {
_setSmspoolSlice({
countries: [
        { ID: '22', name: 'Spain', short_name: 'ES' },
        { ID: '39', name: 'Italy', short_name: 'IT' },
        { ID: '1', name: 'United States', short_name: 'US' },
        { ID: '2', name: 'United Kingdom', short_name: 'GB' },
        { ID: '23', name: 'France', short_name: 'FR' },
        { ID: '24', name: 'Germany', short_name: 'DE' },
        { ID: '3', name: 'Netherlands', short_name: 'NL' },
        { ID: '8', name: 'Portugal', short_name: 'PT' },
      ],
    });
renderSmspool();
smsLog('Países (lista base): ' + _errMsg(e), 'warn');
  }
}
export async function smsLoadServices(): Promise<void> {
  try {
    const country = (_qs('#smsCountry') as HTMLInputElement | null)?.value ?? '';
    const d0 = await smsApi('/service/retrieve_all', country ? { country: country } : {});
    let d = d0;
    if (!Array.isArray(d) && d.data) d = d.data;
_setSmspoolSlice({ services: Array.isArray(d) ? d : [] });
_persist();
renderSmspool();
smsLog('Servicios: ' + _smspool().services.length, 'ok');
  } catch (e: unknown) {
smsLog('Servicios: ' + _errMsg(e), 'warn');
  }
}
export async function smsOrder(): Promise<void> {
  const country = (_qs('#smsCountry') as HTMLInputElement | null)?.value ?? '';
  const service = (_qs('#smsService') as HTMLInputElement | null)?.value?.trim() ?? '';
  const maxp = (_qs('#smsMaxPrice') as HTMLInputElement | null)?.value ?? '';
  if (!country) {
_toast('Elige país', 'warn');
    return;
  }
  if (!service) {
_toast('Escribe el servicio (Discord, Google…)', 'warn');
    return;
  }
  try {
smsLog('Pidiendo número · ' + service + ' / ' + country + '…', 'hi');
    const params: Record<string, string> = { country: country, service: service };
    if (maxp) params.max_price = maxp;
    const d = await smsApi('/purchase/sms', params);
    const order = {
order_id: d.order_id || d.orderid || d.order_code,
phonenumber: d.phonenumber || d.number || '',
number: d.number,
country: d.country || country,
service: d.service || service,
status: 1,
cost: d.cost,
sms: '',
created: Date.now(),
    };
_pushSmspoolOrderSlice(order);
_persist();
renderSmspool();
smsLog('Número: ' + order.phonenumber + ' · orden ' + order.order_id + ' · $' + (order.cost || '?'), 'ok');
_toast('Número: ' + order.phonenumber);
    await smsBalance();
smsPoll(order.order_id, 8);
  } catch (e: unknown) {
smsLog('Pedido: ' + _errMsg(e), 'baja');
_toast(_errMsg(e), 'err');
  }
}
export async function smsCheck(orderId?: unknown): Promise<void> {
  if (!orderId) return;
  try {
    const d = await smsApi('/sms/check', { orderid: String(orderId || '') });
    const o = (_smspool().orders || []).find(function (x: SmsOrderState) {
      return String(x.order_id) === String(orderId);
    });
    if (o) {
      if (d.status != null) o.status = d.status;
      if (d.sms) o.sms = d.sms;
      if (d.full_sms) o.full_sms = d.full_sms;
      if (d.code) o.code = d.code;
_persist();
renderSmspool();
    }
    const code = d.sms || d.code || '';
smsLog('Check ' + orderId + ' · ' + _smsStatusLabel(d.status) + (code ? ' · código ' + code : ''), d.status == 3 ? 'ok' : 'hi');
    if (d.status == 3 || d.status === '3') _toast('Code: ' + code);
  } catch (e: unknown) {
smsLog('Check: ' + _errMsg(e), 'baja');
_toast(_errMsg(e), 'err');
  }
}
export async function smsCancel(orderId?: unknown): Promise<void> {
  if (!orderId) return;
  const sp = _smspool();
  if (sp._polls && sp._polls[String(orderId || '')]) {
    try {
clearTimeout(sp._polls[String(orderId || '')]);
      delete sp._polls[String(orderId || '')];
    } catch {
      /* noop */
    }
  }
  try {
    await smsApi('/sms/cancel', { orderid: String(orderId || '') });
    const o = (_smspool().orders || []).find(function (x: SmsOrderState) {
      return String(x.order_id) === String(orderId);
    });
    if (o) {
o.status = 5;
_persist();
renderSmspool();
    }
smsLog('Cancelado ' + orderId, 'warn');
_toast('Pedido cancelado');
    await smsBalance();
  } catch (e: unknown) {
smsLog('Cancel: ' + _errMsg(e), 'baja');
_toast(_errMsg(e), 'err');
  }
}
export async function smsRefreshActive(): Promise<void> {
  try {
    const d = await smsApi('/request/active', {});
    const arr: SmsOrderState[] = Array.isArray(d) ? d : d.data || [];
    if (Array.isArray(arr) && arr.length) {
arr.forEach(function (a: SmsOrderState) {
        const id = String(a.order_code || a.order_id || a.orderid || '');
        let o = (_smspool().orders || []).find(function (x: SmsOrderState) {
          return String(x.order_id) === String(id);
        });
        if (!o) {
o = {
order_id: id,
phonenumber: a.phonenumber,
service: a.service,
country: a.short_name || a.country,
status: a.status === 'pending' ? 1 : a.status,
sms: a.code && a.code !== '0' ? a.code : '',
created: Date.now(),
          };
_pushSmspoolOrderSlice(o);
        } else {
          if (a.code && a.code !== '0') o.sms = a.code;
          if (a.status) o.status = a.status === 'pending' ? 1 : a.status === 'completed' ? 3 : o.status;
        }
      });
_persist();
renderSmspool();
    }
smsLog('Activos actualizados', 'ok');
  } catch (e: unknown) {
    const list = (_smspool().orders || [])
      .filter(function (o: SmsOrderState) {
        return String(o.status) === '1' || o.status === 1;
      })
      .slice(0, 5);
    for (let i = 0; i < list.length; i++) {
      await smsCheck(list[i].order_id);
    }
smsLog('Refresh local: ' + _errMsg(e), 'warn');
  }
}
export function smsPoll(orderId?: unknown, left?: number): void {

  const oid = String(orderId || '');
  if ((left ?? 0) <= 0) {
    try {
      const spp = _smspool();
      if (spp && spp._polls) delete spp._polls[oid];
    } catch {
      /* noop */
    }
    return;
  }
  const sp = _smspool();
  if (!sp) return;
sp._polls = sp._polls || {};
  if (sp._polls[oid]) {
    try {
clearTimeout(sp._polls[oid]);
    } catch {
      /* noop */
    }
  }
sp._polls[oid] = setTimeout(function () {
    void smsPollTick(oid, left ?? 1);
  });
}

async function smsPollTick(oid: string, left: number): Promise<void> {
  try {
    await smsCheck(oid);
    const o = (_smspool().orders || []).find(function (x: SmsOrderState) {
      return String(x.order_id) === oid;
    });
    if (o && (String(o.status) === '3' || o.status === 3 || String(o.status) === '5')) {
      const live = _smspool();
      if (live._polls) delete live._polls[oid];
      return;
    }
smsPoll(oid, left - 1);
  } catch {
smsPoll(oid, left - 1);
  }
}
export function smsCancelAll(): void {
  try {
    const sp = _smspool();
    const p = sp && sp._polls;
    if (p)
Object.keys(p).forEach(function (k: string) {
        try {
clearTimeout(p[k]);
        } catch {
          /* noop */
        }
      });
    if (sp) sp._polls = {};
  } catch {
    /* noop */
  }
}
try {
  if (typeof window !== 'undefined') {
window.addEventListener('pagehide', smsCancelAll);
  }
} catch {
  /* noop */
}
try {
  if (typeof document !== 'undefined') {
document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') smsCancelAll();
    });
  }
} catch {
  /* noop */
}
export function bindSmspoolOnce(): void {
  if (__smsBound) return;
__smsBound = true;
  const map: Array<[string, () => void]> = [
    ['btnSmsSave', smsSaveKey],
    ['btnSmsBal', smsBalance],
    ['btnSmsOrder', smsOrder],
    ['btnSmsRefresh', smsRefreshActive],
    ['btnSmsLoadCountries', smsLoadCountries],
  ];
map.forEach(function (pair: [string, () => void]) {
    const el = _qs('#' + pair[0]);
    if (el)
el.addEventListener('click', function () {
pair[1]();
      });
  });
  const sc = _qs('#smsCountry');
  if (sc)
sc.addEventListener('change', function () {
          void smsLoadServices();
        });
}
export function renderSmsOrders(): void {
  /* */
}
export function renderSmspool(): void {
  /* */
}

registerAct('renderProposals', () => { renderProposals(); });
registerAct('renderPipeline', () => { renderPipeline(); });
registerAct('renderServices', () => { renderServices(); });
registerAct('toggleService', (...a: unknown[]) => toggleService(typeof a[0] === 'string' ? a[0] : undefined));

registerAct('goProposalFor', (...a: unknown[]) => { goProposalFor(a[0]); });
registerAct('mondayUsePack', (...a: unknown[]) => { mondayUsePack(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('crmImportJSON', crmImportJSON);
registerAct('propGenerateAiMsg', propGenerateAiMsg);
registerAct('propMsgStyle', propMsgStyle);
registerAct('goProposalFor', goProposalFor);
registerAct('assignBizOwner', assignBizOwner);
registerAct('pipeOwnerFilterUser', pipeOwnerFilterUser);
registerAct('showMorePipeline', showMorePipeline);
registerAct('sendTeamChat', sendTeamChat);
registerAct('inboxMarkRead', inboxMarkRead);
registerAct('copyCallLine', copyCallLine);
registerAct('copyObjText', copyObjText);
registerAct('smsCheck', smsCheck);
registerAct('smsCancel', smsCancel);

let __smsBound = false;
