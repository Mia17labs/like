import { _qs, _safe, _showDnsResult, _showEmailResults, _toast } from './intel-base';
import type { AnymailAcct, DnsAnswer, HunterAcct, IpLoggerResp } from './intel-base';
import { fetchJsonFriendly } from '../../lib/utils';
import type { BizItem } from '../../store/slices/biz';
import type { EmailFindOut } from './enrich-run';
import { validateEmailFind as _validateEmailFind, runEmailFindData as _runEmailFindData } from './enrich-run';
import { getConn as _getConn, syncConnFromS as _syncConnFromS } from '../../store/slices/conn';

import { setOsintOutSlice as _setOsintOut } from '../../store/slices/misc';

import { setAiConnStatus } from '../../store/slices/aiUi';
import { toast as _toastDirect, slug as _slugDirect } from '../../lib/dom';
import { safeCatch as _safeCatchDirect, isoTLD as _isoTLDDirect, errText as errTextH } from '../../lib/utils';
import { bizById as _bizByIdDirect, recalc as _recalcDirect } from './domain';
import { isAdmin as _isAdminDirect } from '../sistema/auth-run';
import { fetchWithTimeout as _fetchWithTimeout } from '../../lib/utils';
import { modFetch as _modFetch } from '../../lib/utils';
import { provJson as _provJson, sbOn as _sbOn } from '../../lib/prov-fetch';
export async function testHunterKey(): Promise<void> {
_syncConnFromS();
  const k = (((_qs('#connHunterKey') as HTMLInputElement | null)?.value.trim()) || (_getConn() || {}).hunter || '').trim();
  if (!_sbOn() && !k) {
_toast('Introduce la API Key de Hunter', 'warn');
    return;
  }

setAiConnStatus('hunter', 'Probando…', 'pill pill-media');
  try {
    
    const d = _sbOn()
      ? (await _provJson({ provider: 'hunter', method: 'GET', path: '/v2/account' })) as HunterAcct
      : await fetchJsonFriendly('https://api.hunter.io/v2/account?api_key=' + encodeURIComponent(k), {}, 15000) as HunterAcct;
    const calls = d.data && d.data.calls;
    const plan = d.data && d.data.plan_name;
setAiConnStatus('hunter', 'OK' + (plan ? ' · ' + String(plan) : '') + (calls && calls.available != null ? ' · ' + String(calls.available) + ' calls' : ''), 'pill pill-alta');
_toast('Hunter conectado');
  } catch (e) {
setAiConnStatus('hunter', 'Error', 'pill pill-baja');
_toast('Hunter: ' + (((e as { message?: unknown } | null | undefined)?.message || 'fallo') as string) + (/Failed to fetch|NetworkError|CORS/i.test(errTextH(e)) ? ' · puede ser CORS; usa backend más adelante' : ''), 'err');
  }
}

export async function testAnymailKey(): Promise<void> {
_syncConnFromS();
  const k = (((_qs('#connAnymailKey') as HTMLInputElement | null)?.value.trim()) || (_getConn() || {}).anymail || '').trim();
  if (!_sbOn() && !k) {
_toast('Introduce la API Key de Anymail', 'warn');
    return;
  }

setAiConnStatus('anymail', 'Probando…', 'pill pill-media');
  try {
    
    let d = null;
    if (_sbOn()) {
      try {
d = (await _provJson({ provider: 'anymail', method: 'GET', path: '/v5.1/account' })) as AnymailAcct;
      } catch (e1) {
        if (String((e1 instanceof Error ? e1.message : e1) || '').indexOf('401') < 0) throw e1;
d = (await _provJson({ provider: 'anymail', method: 'GET', path: '/v5.1/account', query: { _auth: 'bearer' } })) as AnymailAcct;
      }
    } else {
    try {
d = await fetchJsonFriendly('https://api.anymailfinder.com/v5.1/account', { headers: { Authorization: k, Accept: 'application/json' } }, 15000) as AnymailAcct;
    } catch {
d = await fetchJsonFriendly('https://api.anymailfinder.com/v5.1/account', { headers: { Authorization: 'Bearer ' + k, Accept: 'application/json' } }, 15000) as AnymailAcct;
    }
    }
setAiConnStatus('anymail', 'OK' + (d && d.credits_left != null ? ' · ' + String(d.credits_left) + ' créditos' : ''), 'pill pill-alta');
_toast('Anymail conectado');
  } catch (e) {
setAiConnStatus('anymail', 'Error', 'pill pill-baja');
_toast('Anymail: ' + (((e as { message?: unknown } | null | undefined)?.message || 'fallo') as string), 'err');
  }
}

export async function runEmailFind(): Promise<void> {
  const domain = ((_qs('#emailFindDomain') as HTMLInputElement | null)?.value) || '';
  const name = (((_qs('#emailFindName') as HTMLInputElement | null)?.value) || '').trim();
  const prov = ((_qs('#emailFindProvider') as HTMLInputElement | null)?.value) || 'auto';

  const setE = (text: string) => setAiConnStatus('emailFind', text, 'dim small');
  const out = _qs('#emailFindOut');
  const pre: ReturnType<typeof _validateEmailFind> = _validateEmailFind({ domain: domain, name: name, prov: prov });
  if (!pre.ok) {
_toast(pre.msg, 'warn');
    if (pre.clear) setE('');
    return;
  }
setE('Buscando…');
  if (out) out.replaceChildren();
  const r: EmailFindOut = await _runEmailFindData({ domain: domain, name: name, prov: prov });
  if (!r.ok && r.warn) return;
  if (!r.ok) {
setE('Error');
    if (out) _showEmailResults({ kind: 'error', message: r.fatal || 'Error' });
    return;
  }
  const result = r.result;
  if (out) {
_showEmailResults({ kind: 'results', provider: result.provider, organization: result.organization ?? '', pattern: result.pattern ?? '', emails: result.emails });
  }
setE(result.emails.length + ' email(s)');
}

export async function iploggerApi(path?: string, fields?: Record<string, string>): Promise<unknown> {
  try {
    if (!_isAdminDirect()) throw new Error('Solo admin');
_syncConnFromS();
    const key = ((_getConn() || {}).iplogger || '').trim();
    if (!_sbOn() && !key) throw new Error('Connect IPLogger API first');
    
    if (_sbOn()) {
      const fm: Record<string, unknown> = {};
      if (fields) {
Object.keys(fields).forEach(function (k: string) {
          if (fields[k] != null && fields[k] !== '') fm[k] = fields[k];
        });
      }
      const d = (await _provJson({ provider: 'iplogger', method: 'POST', path: '/' + String(path || '').replace(/^\//, ''), data: { _multipart: fm } })) as { status?: unknown };
      if (d && d.status && d.status !== 'ok' && d.status !== 'OK') {
        throw new Error(typeof d.status === 'string' ? d.status : JSON.stringify(d));
      }
      return d;
    }
    const body = new FormData();
    if (fields) {
Object.keys(fields).forEach(function (k: string) {
        if (fields[k] != null && fields[k] !== '') body.append(k, fields[k]);
      });
    }
    const r = await _fetchWithTimeout('https://api.iplogger.org/' + String(path || '').replace(/^\//, ''), { method: 'POST', headers: { 'X-token': key }, body: body });
    const text = await r.text();
    let d;
    try {
d = JSON.parse(text);
    } catch {
      throw new Error(text.slice(0, 200) || 'HTTP ' + r.status);
    }
    if (d && d.status && d.status !== 'ok' && d.status !== 'OK') {
      throw new Error(typeof d.status === 'string' ? d.status : JSON.stringify(d));
    }
    return d;
  } catch (e) {
_safe(e, 'iploggerApi');
    throw new Error('iploggerApi: ' + errTextH(e, 'network'));
  }
}

export async function testIploggerKey(): Promise<void> {
  try {
    const inp = _qs('#connIploggerKey') as HTMLInputElement | null;
    const k = (inp && inp.value.trim()) || ((_getConn() || {}).iplogger || '');
    if (!k) {
_toast('Paste API key', 'warn');
      return;
    }

setAiConnStatus('iplogger', 'Testing…', 'dim small');
    try {
      const body = new FormData();
body.append('ip', '8.8.8.8');
      const d = await fetchJsonFriendly('https://api.iplogger.org/ip/info/', { method: 'POST', headers: { 'X-token': k }, body: body }) as IpLoggerResp;
      if (d.status === 'key_unknown' || d.status === 'error') {
_toast('Invalid key', 'err');
setAiConnStatus('iplogger', 'Invalid', 'pill pill-baja');
        return;
      }
setAiConnStatus('iplogger', 'OK', 'key-status ok');
_toast('IPLogger key works');
    } catch (e) {
_toast('Test failed (CORS or network): ' + errTextH(e), 'warn');
setAiConnStatus('iplogger', 'CORS/network — key may still be valid', 'pill pill-baja');
    }
  } catch (e) {
_safe(e, 'testIploggerKey');
    throw new Error('testIploggerKey: ' + errTextH(e, 'network'));
  }
}

export async function iplIpInfo(): Promise<void> {
  const ip= String(((_qs('#iplIpQ') as HTMLInputElement | null)?.value) || '').trim();
_setOsintOut('iplIp', '…');
  if (!ip) {
_toast('Enter IPv4', 'warn');
    return;
  }
  try {
    const d = await iploggerApi('ip/info/', { ip: ip });
_setOsintOut('iplIp', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('iplIp', errTextH(e));
  }
}

export async function iplCreateShort(): Promise<void> {
  const url= String(((_qs('#iplShortUrl') as HTMLInputElement | null)?.value) || '').trim();
  const note= String(((_qs('#iplShortNote') as HTMLInputElement | null)?.value) || '').trim();
_setOsintOut('iplShort', '…');
  if (!url) {
_toast('Enter destination URL', 'warn');
    return;
  }
  try {
    const d = await iploggerApi('create/shortlink/', { url: url, comment: note });
_setOsintOut('iplShort', JSON.stringify(d, null, 2));
_toast('Short logger created');
  } catch (e) {
_setOsintOut('iplShort', errTextH(e));
  }
}

export async function iplCreateInvisible(): Promise<void> {
  const note= String(((_qs('#iplInvisNote') as HTMLInputElement | null)?.value) || '').trim();
  const path= String(((_qs('#iplInvisPath') as HTMLInputElement | null)?.value) || '').trim();
_setOsintOut('iplInvis', '…');
  try {
    const d = await iploggerApi('create/invisible/', { comment: note, path: path });
_setOsintOut('iplInvis', JSON.stringify(d, null, 2));
_toast('Invisible logger created');
  } catch (e) {
_setOsintOut('iplInvis', errTextH(e));
  }
}

export async function iplListLoggers(): Promise<void> {
_setOsintOut('iplLoggers', '…');
  try {
    const d = await iploggerApi('loggers/main/', { page: '1', limit: '20' });
_setOsintOut('iplLoggers', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('iplLoggers', errTextH(e));
  }
}

export async function iplListDomains(): Promise<void> {
_setOsintOut('iplDomains', '…');
  try {
    const d = await iploggerApi('domains/main/', {});
_setOsintOut('iplDomains', JSON.stringify(d, null, 2));
  } catch (e) {
_setOsintOut('iplDomains', errTextH(e));
  }
}

export async function dnsLookup(domain?: unknown): Promise<DnsAnswer> {
  try {
    const d = await _modFetch('https://dns.google/resolve?name=' + encodeURIComponent(String(domain || '')) + '&type=A');
    return { ok: true, status: d.Status, answers: d.Answer || [] };
  } catch {
    try {
      const d = await _modFetch('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(String(domain || '')) + '&type=A', { headers: { Accept: 'application/dns-json' } }, 12000);
      return { ok: true, status: d.Status, answers: d.Answer || [] };
    } catch {
      return { ok: false, status: -1, answers: [] };
    }
  }
}

export function verifyDomain(): void {
  const el = _qs('#dnsInput') as HTMLInputElement | null;
  const domain = el ? el.value.trim().replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
  if (!domain) {
_toast('Introduce un dominio', 'warn');
    return;
  }
_showDnsResult({ kind: 'checking', text: domain });
dnsLookup(domain).then((r: DnsAnswer) => {
    const taken = r.ok && r.status === 0 && r.answers.length > 0;
_showDnsResult({ kind: 'single', domain: domain, taken: taken });
  }, function (e: unknown) {
_safeCatchDirect(e, 'intel:dns');
  });
}

export function verifyBizDomains(): void {
  const id = (_qs('#dnsBiz') as HTMLInputElement | null)?.value ?? '';
  const b: BizItem | undefined = _bizByIdDirect(id) as BizItem | undefined;
  if (!b) {
_toast('Elige un negocio', 'warn');
    return;
  }
  const base = _slugDirect(b.name);
  const tld0 = _isoTLDDirect(b.country);
  const tlds = [tld0, '.com', '.eu'];
  const candidates = tlds.map((t?) => base + t);
_showDnsResult({ kind: 'checking', text: 'dominios de ' + b.name });
Promise.all(candidates.map((d: string) => dnsLookup(d).then((r: DnsAnswer) => ({ d: d, r: r })))).then((results: Array<{ d: string; r: DnsAnswer }>) => {
_showDnsResult({ kind: 'multi', rows: results.map((x: { d: string; r: DnsAnswer }) => ({ d: x.d, taken: x.r.ok && x.r.status === 0 && x.r.answers.length > 0 })) });
  }, function (e: unknown) {
_safeCatchDirect(e, 'intel:dns-multi');
  });
}

export function _isAdmin(): boolean {
  try {
    return !!_isAdminDirect();
  } catch {
    return false;
  }
}
