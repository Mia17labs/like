const IPL_TABS = [
  { tab: 'ip', label: 'IP intel' },
  { tab: 'short', label: 'Short link' },
  { tab: 'invis', label: 'Invisible pixel' },
  { tab: 'loggers', label: 'My loggers' },
  { tab: 'domains', label: 'Domains' },
];

const LINKS = [
'google',
'duck',
'shodan',
'censys',
'urlscan',
'vt',
'gh',
'linkedin',
'hunterweb',
'archive',
'bn',
'wappy',
];
const LINK_LBL: Record<string, string> = {
google: 'Google Places (maps)',
duck: 'DuckDuckGo',
shodan: 'Shodan',
censys: 'Censys',
urlscan: 'urlscan.io',
vt: 'VirusTotal',
gh: 'GitHub code',
linkedin: 'LinkedIn',
hunterweb: 'Hunter domain',
archive: 'Wayback UI',
bn: 'BuiltWith',
wappy: 'Wappalyzer online',
};

function Field({ label, id, ph, enter, type }: { label: string; id: string; ph: string; enter?: string; type?: string }): React.JSX.Element {
  return (
    <div className="prop-field">
<label>{label}</label>
<input
type={type || 'text'}
id={id}
className="input"
placeholder={ph}
aria-label={ph}
        {...(enter ? { 'data-enter-act': enter, 'data-enter-stop': true } : {})}
      />
</div>
  );
}

import type { ActName } from '../../lib/actNames';
import { useState } from 'react';
import { useView } from '../../store/slices/view';

import { useOsintOut } from '../../store/slices/misc';
import { callHelpToggle } from '../sistema/help';

import { osintOpenWhois } from './intel';

import { resolveAct } from '../../lib/events';
function callOsGate(name: ActName, ...args: unknown[]): void {
  try {
    const r = resolveAct(name);

    if (typeof r === 'function') (r as (...a: unknown[]) => void)(...args);
  } catch {
    /* noop */
  }
}

export function OsintView(): React.JSX.Element {
  const view = useView();

  const [iplTab, setIplTabUi] = useState('ip');

  const osintOut = useOsintOut();
  return (
    <section className={view === 'osint' ? 'view active' : 'view'} id="view-osint">
<div className="view-head">
<h2>
Osint{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="osint"
data-help-key="osint"
aria-label="Ayuda: OSINT"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Admin-only intelligence toolkit. Public DNS/IP/cert sources + operator shortcuts. Use only on targets you are authorized to investigate.</p>
</div>

<div className="ipl-console card" id="iplConsole">
<div className="ipl-console-head">
<div>
<div className="ipl-brand">
IPLogger <span className="chip">API</span>
</div>
<p className="card-sub u-m400b">
Admin console · api.iplogger.org · key from Account → API on iplogger.org · Several checks need a
              backend proxy when CORS blocks the browser.
            </p>
</div>
<div className="ipl-key-row" id="iplKeyRow">
<div className="api-gate u-flex" id="apiGate-iplogger">
<button type="button" className="btn btn-primary" data-arg="iplogger" onClick={() => callOsGate('openApiGate', 'iplogger')}>
Connect API
              </button>
</div>
<div className="api-panel u-minw280" id="apiPanel-iplogger" hidden>
<div className="prop-field u-m0">
<label htmlFor="connIploggerKey">X-token (secret key)</label>
<input
type="password"
id="connIploggerKey"
className="input"
placeholder="IPLogger API secret"
autoComplete="off"
aria-label="IPLogger API secret"
                />
</div>
<div className="api-panel-actions">
<button type="button" className="btn" data-act="testIploggerKey">
Test
                </button>
<button type="button" className="btn btn-primary" data-arg="iplogger" onClick={() => callOsGate('saveConn', 'iplogger')}>
Save
                </button>
<button type="button" className="btn btn-mini" data-arg="iplogger" onClick={() => callOsGate('closeApiGate', 'iplogger')}>
Cancel
                </button>
</div>
</div>
<div className="api-on" id="apiOn-iplogger" hidden>
<button type="button" className="btn btn-danger btn-mini" data-arg="iplogger" onClick={() => callOsGate('disconnectApi', 'iplogger')}>
Disconnect
              </button>
</div>
<span id="connStatusIplogger"></span>
</div>
</div>
<div className="ipl-tabs">
{IPL_TABS.map((t) => (
            <button
key={t.tab}
type="button"
className={'ipl-tab' + (t.tab === iplTab ? ' on' : '')}
data-ipl={t.tab}
data-arg={t.tab}
onClick={() => setIplTabUi(t.tab)}
            >
{t.label}
</button>
          ))}
</div>
<div className="ipl-panels">
<div className="ipl-panel on" id="iplPanel-ip" hidden={iplTab !== 'ip'}>
<Field label="IPv4" id="iplIpQ" ph="8.8.8.8" enter="iplIpInfo" />
<button type="button" className="btn btn-primary" data-act="iplIpInfo">
Lookup IP
            </button>
<pre className="osint-out" id="iplIpOut">{osintOut && osintOut['iplIp']}</pre>
</div>
<div className="ipl-panel" id="iplPanel-short" hidden={iplTab !== 'short'}>
<Field label="Destination URL" id="iplShortUrl" ph="https://tu-dominio.com/landing" />
<Field label="Comment (optional)" id="iplShortNote" ph="Campaign note" />
<button type="button" className="btn btn-primary" data-act="iplCreateShort">
Create short logger
            </button>
<pre className="osint-out" id="iplShortOut">{osintOut && osintOut['iplShort']}</pre>
</div>
<div className="ipl-panel" id="iplPanel-invis" hidden={iplTab !== 'invis'}>
<Field label="Comment" id="iplInvisNote" ph="Pixel label" />
<Field label="Custom path (optional)" id="iplInvisPath" ph="my-pixel" />
<button type="button" className="btn btn-primary" data-act="iplCreateInvisible">
Create invisible logger
            </button>
<pre className="osint-out" id="iplInvisOut">{osintOut && osintOut['iplInvis']}</pre>
</div>
<div className="ipl-panel" id="iplPanel-loggers" hidden={iplTab !== 'loggers'}>
<button type="button" className="btn btn-primary" data-act="iplListLoggers">
Refresh loggers
            </button>
<pre className="osint-out" id="iplLoggersOut">{osintOut && osintOut['iplLoggers']}</pre>
</div>
<div className="ipl-panel" id="iplPanel-domains" hidden={iplTab !== 'domains'}>
<button type="button" className="btn btn-primary" data-act="iplListDomains">
Load domains
            </button>
<pre className="osint-out" id="iplDomainsOut">{osintOut && osintOut['iplDomains']}</pre>
</div>
</div>
<p className="dim small u-mt12">
Legal use only. Header <code>X-token</code> · POST form/JSON to api.iplogger.org. Browser CORS may block; if
          so, use their dashboard or a proxy later.
        </p>
</div>

<div className="osint-grid">
<div className="card card-pad">
<div className="card-title">DNS · DoH</div>
<div className="card-sub">Cloudflare DNS over HTTPS · A / AAAA / MX / TXT / NS / CNAME</div>
<Field label="Domain" id="osintDnsQ" ph="tu-dominio.com" enter="osintDns" />
<div className="prop-field">
<label htmlFor="osintDnsType">Record type</label>
<select id="osintDnsType" className="input" defaultValue="A">
{['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'].map((r) => (
                <option key={r}>{r}</option>
              ))}
</select>
</div>
<button type="button" className="btn btn-primary" data-act="osintDns">
Lookup
          </button>
<pre className="osint-out" id="osintDnsOut">{osintOut && osintOut['dns']}</pre>
</div>
<div className="card card-pad">
<div className="card-title">IP · Geo</div>
<div className="card-sub">ip-api.com (no key · rate limited)</div>
<Field label="IP or domain" id="osintIpQ" ph="8.8.8.8" enter="osintIp" />
<button type="button" className="btn btn-primary" data-act="osintIp">
Locate
          </button>
<pre className="osint-out" id="osintIpOut">{osintOut && osintOut['ip']}</pre>
</div>
<div className="card card-pad">
<div className="card-title">Certificates · crt.sh</div>
<div className="card-sub">Certificate Transparency · hostnames from public logs</div>
<Field label="Domain" id="osintCrtQ" ph="tu-dominio.com" enter="osintCrt" />
<button type="button" className="btn btn-primary" data-act="osintCrt">
Query CT
          </button>
<pre className="osint-out" id="osintCrtOut">{osintOut && osintOut['crt']}</pre>
</div>
<div className="card card-pad">
<div className="card-title">HTTP headers</div>
<div className="card-sub">Fetch URL via CORS-friendly probe (may fail on strict origins)</div>
<Field label="URL" id="osintHdrQ" ph="https://tu-dominio.com" enter="osintHeaders" />
<button type="button" className="btn btn-primary" data-act="osintHeaders">
Probe
          </button>
<pre className="osint-out" id="osintHdrOut">{osintOut && osintOut['hdr']}</pre>
</div>
<div className="card card-pad">
<div className="card-title">Wayback · snapshots</div>
<div className="card-sub">Internet Archive CDX API</div>
<Field label="URL or domain" id="osintWbQ" ph="tu-dominio.com" enter="osintWayback" />
<button type="button" className="btn btn-primary" data-act="osintWayback">
List snapshots
          </button>
<pre className="osint-out" id="osintWbOut">{osintOut && osintOut['wb']}</pre>
</div>
<div className="card card-pad">
<div className="card-title">WHOIS · open</div>
<div className="card-sub">Opens trusted WHOIS / RDAP views (browser)</div>
<Field label="Domain" id="osintWhoisQ" ph="tu-dominio.com" />
<div className="u-row">
<button type="button" className="btn" data-arg="rdap" onClick={() => osintOpenWhois('rdap')}>
RDAP
            </button>
<button type="button" className="btn" data-arg="icann" onClick={() => osintOpenWhois('icann')}>
ICANN lookup
            </button>
<button type="button" className="btn" data-arg="whois" onClick={() => osintOpenWhois('whois')}>
who.is
            </button>
</div>
</div>
<div className="card card-pad">
<div className="card-title">Operator links</div>
<div className="card-sub">External OSINT surfaces · opens new tab</div>
<Field label="Target (domain, email, user, phone)" id="osintLinkQ" ph="target" />
<div className="osint-links" id="osintLinkBtns">
{LINKS.map((l) => (
              <button key={l} type="button" className="btn btn-mini" data-act="osintLink" data-arg={l}>
{LINK_LBL[l]}
</button>
            ))}
</div>
</div>
<div className="card card-pad">
<div className="card-title">Email pattern check</div>
<div className="card-sub">Uses Hunter domain-search if Connected · else syntax only</div>
<Field label="Domain" id="osintMailQ" ph="company.com" enter="osintMail" />
<button type="button" className="btn btn-primary" data-act="osintMail">
Search emails
          </button>
<pre className="osint-out" id="osintMailOut">{osintOut && osintOut['mail']}</pre>
</div>
<div className="card card-pad">
<div className="card-title">Subdomains · CT merge</div>
<div className="card-sub">Unique names from crt.sh JSON</div>
<Field label="Root domain" id="osintSubQ" ph="tu-dominio.com" enter="osintSubs" />
<button type="button" className="btn btn-primary" data-act="osintSubs">
Enumerate
          </button>
<pre className="osint-out" id="osintSubOut">{osintOut && osintOut['subs']}</pre>
</div>
</div>
<p className="dim small u-mt14">
Private module · visible only to <b>admin</b> role. Legal use only.
      </p>
</section>
  );
}
