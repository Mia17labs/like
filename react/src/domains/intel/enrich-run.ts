import { emailFindNormalizeDomain } from './enrich';
import { syncConnFromS } from '../../store/slices/conn';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';

import { toast as toastDirect } from '../../lib/dom';
import { safeCatch as safeCatchDirect, fetchWithTimeout as fetchWithTimeoutDirect, fetchJsonFriendly, errText as errTextH } from '../../lib/utils';
import { provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';

interface _HunterMail { value?: string; first_name?: string; last_name?: string; position?: string; confidence?: number | string; type?: string }
interface _Mail { email?: string; name?: string; position?: string; confidence?: number | string; type?: string }
interface _MailOut { provider: string; domain?: string; pattern?: string; organization?: string; emails: _Mail[] }

export async function hunterDomainSearch(domain: string, apiKey: string): Promise<_MailOut> {
  
  if (sbOnDirect()) {
    try {
      const pd = (await provJsonDirect({ provider: 'hunter', method: 'GET', path: '/v2/domain-search', query: { domain: domain, limit: 10 } })) as { data?: { emails?: _HunterMail[]; pattern?: unknown; organization?: unknown } };
      const emails = (pd.data && pd.data.emails) || [];
      return {
provider: 'hunter', domain: domain, pattern: String((pd.data && pd.data.pattern) || ''), organization: String((pd.data && pd.data.organization) || ''),
emails: emails.map(function (e: _HunterMail) {
          return { email: e.value, name: [e.first_name, e.last_name].filter(Boolean).join(' '), position: e.position || '', confidence: e.confidence, type: e.type };
        }),
      };
    } catch (e) {
safeCatchDirect(e, 'hunterDomainSearch');
      throw new Error('hunterDomainSearch: ' + (errTextH(e, 'network')));
    }
  }
  try {
    const url = 'https://api.hunter.io/v2/domain-search?domain=' + encodeURIComponent(domain) + '&limit=10&api_key=' + encodeURIComponent(apiKey);

    const d = (await fetchJsonFriendly(url)) as { data?: { emails?: _HunterMail[]; pattern?: unknown; organization?: unknown } };
    const emails = (d.data && d.data.emails) || [];
    return {
provider: 'hunter', domain: domain, pattern: String((d.data && d.data.pattern) || ''), organization: String((d.data && d.data.organization) || ''),
emails: emails.map(function (e: _HunterMail) {
        return { email: e.value, name: [e.first_name, e.last_name].filter(Boolean).join(' '), position: e.position || '', confidence: e.confidence, type: e.type };
      }),
    };
  } catch (e) {
safeCatchDirect(e, 'hunterDomainSearch');
    throw new Error('hunterDomainSearch: ' + (errTextH(e, 'network')));
  }
}

export async function hunterEmailFinder(domain: string, fullName: string, apiKey: string): Promise<_MailOut> {
  
  if (sbOnDirect()) {
    try {
      const parts0 = String(fullName || '').trim().split(/\s+/);
      const q: Record<string, unknown> = { domain: domain };
      if (parts0[0]) q.first_name = parts0[0];
      if (parts0.slice(1).join(' ')) q.last_name = parts0.slice(1).join(' ');
      const pd = (await provJsonDirect({ provider: 'hunter', method: 'GET', path: '/v2/email-finder', query: q })) as { data?: { email?: string; first_name?: string; last_name?: string; position?: string; score?: unknown; confidence?: _Mail['confidence'] } };
      const e = pd.data || {};
      if (!e.email) return { provider: 'hunter', domain: domain, emails: [] };
      return { provider: 'hunter', domain: domain, emails: [{ email: e.email, name: [e.first_name, e.last_name].filter(Boolean).join(' '), position: e.position || '', confidence: (e.score || e.confidence) as _Mail['confidence'], type: 'personal' }] };
    } catch (e) {
safeCatchDirect(e, 'hunterEmailFinder');
      throw new Error('hunterEmailFinder: ' + (errTextH(e, 'network')));
    }
  }
  try {
    const parts= String(fullName || '').trim().split(/\s+/);
    const first = parts[0] || '';
    const last = parts.slice(1).join(' ') || '';
    let q = 'https://api.hunter.io/v2/email-finder?domain=' + encodeURIComponent(domain) + '&api_key=' + encodeURIComponent(apiKey);
    if (first) q += '&first_name=' + encodeURIComponent(first);
    if (last) q += '&last_name=' + encodeURIComponent(last);

    const d = (await fetchJsonFriendly(q)) as { data?: { email?: string; first_name?: string; last_name?: string; position?: string; score?: unknown; confidence?: _Mail['confidence'] } };
    const e = d.data || {};
    if (!e.email) return { provider: 'hunter', domain: domain, emails: [] };
    return { provider: 'hunter', domain: domain, emails: [{ email: e.email, name: [e.first_name, e.last_name].filter(Boolean).join(' '), position: e.position || '', confidence: (e.score || e.confidence) as _Mail['confidence'], type: 'personal' }] };
  } catch (e) {
safeCatchDirect(e, 'hunterEmailFinder');
    throw new Error('hunterEmailFinder: ' + (errTextH(e, 'network')));
  }
}

export async function anymailFindPerson(domain: string, fullName: string, apiKey: string): Promise<_MailOut> {
  
  if (sbOnDirect()) {
    try {
      const body = { domain: domain, full_name: fullName };
      let pd: unknown = null;
      try {
        pd = await provJsonDirect({ provider: 'anymail', method: 'POST', path: '/v5.1/find-email/person', data: body });
      } catch (e1) {
        if (String((e1 instanceof Error ? e1.message : e1) || '').indexOf('401') < 0) throw e1;
        pd = await provJsonDirect({ provider: 'anymail', method: 'POST', path: '/v5.1/find-email/person', query: { _auth: 'bearer' }, data: body });
      }
      const dd = (pd || {}) as { message?: unknown; error?: unknown; email?: string; email_status?: string | number; data?: { email?: string } };
      const email = dd.email || (dd.data && dd.data.email) || '';
      if (!email) return { provider: 'anymail', domain: domain, emails: [] };
      return { provider: 'anymail', domain: domain, emails: [{ email: email, name: fullName, position: '', confidence: dd.email_status || 'valid', type: 'person' }] };
    } catch (e) {
safeCatchDirect(e, 'anymailFindPerson');
      throw new Error('anymailFindPerson: ' + (errTextH(e, 'network')));
    }
  }
  try {
    const body = { domain: domain, full_name: fullName };

    interface _AnymailResp { message?: unknown; error?: unknown; email?: string; email_status?: string | number; data?: { email?: string } }
async function tryAuth(headerVal: string): Promise<{ r: Response; d: _AnymailResp }> {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = ctrl
? setTimeout(function () {
            try {
ctrl.abort();
            } catch (e) {
safeCatchDirect(e, 'enrich');
            }
          }, 20000)
: null;
      try {
        const r = await fetchWithTimeoutDirect('https://api.anymailfinder.com/v5.1/find-email/person', {
method: 'POST',
headers: { Authorization: headerVal, 'Content-Type': 'application/json', Accept: 'application/json' },
body: JSON.stringify(body),
signal: ctrl ? ctrl.signal : undefined,
        });
        const d = (await r.json().catch(function () {
          return {};
        })) as _AnymailResp;
        return { r: r, d: d };
      } finally {
        if (tid) clearTimeout(tid);
      }
    }
    let res = await tryAuth(apiKey);
    if (res.r.status === 401) res = await tryAuth('Bearer ' + apiKey);
    if (!res.r.ok) throw new Error(String(res.d.message || res.d.error || 'Anymail HTTP ' + res.r.status));
    const email = res.d.email || (res.d.data && res.d.data.email) || '';
    if (!email) return { provider: 'anymail', domain: domain, emails: [] };
    return { provider: 'anymail', domain: domain, emails: [{ email: email, name: fullName, position: '', confidence: res.d.email_status || 'valid', type: 'person' }] };
  } catch (e) {
safeCatchDirect(e, 'anymailFindPerson');
    throw new Error('anymailFindPerson: ' + (errTextH(e, 'network')));
  }
}

export function validateEmailFind(form?: { domain?: string; name?: string; prov?: string }): { ok: boolean; msg?: string; clear?: boolean; domain?: string; name?: string; prov?: string; hunter?: string; anymail?: string } {
syncConnFromS();
  let domain = '';
  try {
domain = emailFindNormalizeDomain((form && form.domain) || '');
  } catch (e) {
safeCatchDirect(e, 'enrich');
  }
  const name = String((form && form.name) || '').trim();
  const prov = (form && form.prov) || 'auto';
  if (!domain) return { ok: false, msg: 'Indica un dominio' };
  const hunter = accessKeyForDataDirect('hunter').trim();
  const anymail = accessKeyForDataDirect('anymail').trim();
  if (prov === 'hunter' && !hunter) return { ok: false, msg: 'Guarda la API de Hunter' };
  if (prov === 'anymail' && !anymail) return { ok: false, msg: 'Guarda la API de Anymail' };
  if (prov === 'auto' && !hunter && !anymail) return { ok: false, msg: 'Guarda Hunter o Anymail en Conexiones' };
  if (prov === 'anymail' && !name) return { ok: false, msg: 'Anymail persona requiere nombre completo', clear: true };
  return { ok: true, domain, name, prov, hunter, anymail };
}

export type EmailFindOut =
  | { ok: false; warn?: string; fatal?: string; errors?: string[] }
  | { ok: true; result: _MailOut; errors: string[] };

export async function runEmailFindData(form?: { domain?: string; name?: string; prov?: string }): Promise<EmailFindOut> {
  const v = validateEmailFind(form);
  if (!v.ok) {
toastDirect(v.msg || '', 'warn');
    return { ok: false, warn: v.msg };
  }
  const { domain, name, prov, hunter, anymail } = v as { domain: string; name: string; prov: string; hunter: string; anymail: string };
  try {
    let result: _MailOut | null = null;
    const errors: string[] = [];
    if ((prov === 'hunter' || prov === 'auto') && hunter) {
      try {
        if (name) {
result = await hunterEmailFinder(domain, name, hunter);
        } else {
result = await hunterDomainSearch(domain, hunter);
        }
      } catch (e) {
errors.push('Hunter: ' + String(((e as { message?: unknown } | null | undefined)?.message)));
        if (prov === 'hunter') throw e;
      }
    }
    if ((!result || !(result.emails && result.emails.length)) && (prov === 'anymail' || prov === 'auto') && anymail) {
      if (!name && prov === 'anymail') {
toastDirect('Anymail persona requiere nombre completo', 'warn');
        return { ok: false, warn: 'name', errors };
      }
      if (name) {
        try {
result = await anymailFindPerson(domain, name, anymail);
        } catch (e) {
errors.push('Anymail: ' + String(((e as { message?: unknown } | null | undefined)?.message)));
          if (prov === 'anymail') throw e;
        }
      }
    }
    if (!result || !(result.emails && result.emails.length)) {
toastDirect('Sin emails encontrados', 'warn');
      return { ok: false, warn: 'empty', errors };
    }
toastDirect(result.emails.length + ' email(s) · ' + result.provider);
    return { ok: true, result, errors };
  } catch (e) {
toastDirect(String(((e as { message?: unknown } | null | undefined)?.message) || 'Error búsqueda email'), 'err');
    return { ok: false, fatal: String(((e as { message?: unknown } | null | undefined)?.message) || e) };
  }
}
