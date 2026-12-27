import { callExtKey, callProvGate, toggleSaveKeysFromCheckbox } from './genera-dispatch';
import { supabaseReady } from '../../lib/supabase';
import { isServerProvider } from '../../lib/ai-edge';

const sbNoKeys = (id?: string) => supabaseReady() && isServerProvider(id);

import { useAiMap } from '../../store/slices/aiUi';
import { MpickShellDirect } from './mpick';
import { type MpickShellData } from './mpickshell';

export interface ProvChip {
id: string;
label: string;
}

export interface ProvLogo {
src: string;
alt: string;
fb: boolean;
}

export type ProvCard =
  | { variant: 'puter'; on: boolean; modelsN: number; chips: ProvChip[]; moreN: number; noChips: boolean; stCls: string; stText: string }
  | {
variant: 'withTest';
id: string;
company: string;
sub: string;
placeholder: string;
keyVal: string;
logo: ProvLogo;
border: string;
connected: boolean;
modelsN: number;
chips: ProvChip[];
moreN: number;
saveKeys: boolean;
    }
  | {
variant: 'default';
id: string;
company: string;
hint: string;
placeholder: string;
keyVal: string;
logo: ProvLogo;
modelsN: number;
chips: ProvChip[];
moreN: number;
statusOk: boolean;
saveKeys: boolean;
    };

function ProvChips({ chips, moreN }: { chips: ProvChip[]; moreN: number }): React.JSX.Element {
  return (
    <>
{}
{chips.map((p) => (
        <span key={p.id} className="ai-chip" title={p.id}>
{p.label}
</span>
      ))}
{moreN > 0 ? <span className="ai-chip more">+{moreN}</span> : null}
</>
  );
}

function ProvLogoImg({ logo }: { logo: ProvLogo }): React.JSX.Element {
  if (logo.fb) {
    return <img className="ai-logo" src={logo.src} alt={logo.alt} width={20} height={20} data-img-fallback />;
  }
  return <img className="ai-logo" src={logo.src} alt="" width={20} height={20} />;
}

function ProvCardView({ c }: { c: ProvCard }): React.JSX.Element {

  const extMap = useAiMap();
  if (c.variant === 'puter') {
    return (
      <div className="ai-card ai-card-puter u-bd-cy">
<div className="ai-head">
<div className="ai-brand">
<img className="ai-logo" src="assets/branding/logo-768.png?v=7" alt="" width={18} height={18} />
<b>Puter</b>
</div>
<span className="mono dim">{c.modelsN} modelos sync</span>
</div>
<div className="ai-hint">IA sin API key propia · User-Pays · js.puter.com</div>
{c.noChips ? null : (
          <div className="ai-chips">
<ProvChips chips={c.chips} moreN={c.moreN} />
</div>
        )}
<div className="ai-row">
<button type="button" className="btn btn-primary btn-mini" onClick={() => callExtKey('testPuter')}>
Probar Puter
          </button>
<button type="button" className="btn btn-mini" data-arg="false" onClick={() => callExtKey('syncPuterModels', false)}>
Sincronizar modelos
          </button>
<button type="button" className="btn btn-mini" onClick={() => callExtKey('puterSignIn')}>
Login Puter
          </button>
<button type="button" className="btn btn-mini" data-arg={c.on ? 'true' : 'false'} onClick={() => callExtKey('togglePuter', !!c.on)}>
{c.on ? 'Desactivar' : 'Activar'}
</button>
</div>
<div className="ai-status">
<span className={c.stCls}>{c.stText}</span>
</div>
</div>
    );
  }
  if (c.variant === 'withTest') {
    return (
      <div className="card card-pad conn-card" data-api={c.id} data-dyn={c.border}>
<div className="card-title">
<ProvLogoImg logo={c.logo} /> {c.company}
</div>
<div className="card-sub">{c.sub}</div>
<div className="api-gate" id={'apiGate-' + c.id} hidden={c.connected ? true : undefined}>
<button type="button" className="btn btn-primary" data-arg={c.id} onClick={() => callProvGate('openApiGate', c.id)}>
Connect
          </button>
<span id={'connStatus' + c.id}></span>
</div>
<div className="api-panel" id={'apiPanel-' + c.id} hidden>
<div className="ai-chips u-mb10">
<ProvChips chips={c.chips} moreN={c.moreN} />
</div>
<div className="prop-field">
<label>API Key</label>
<span>
<input
type="password"
id={'extKey_' + c.id}
className="input"
placeholder={c.placeholder}
defaultValue={c.keyVal}
autoComplete="off"
spellCheck={false}
              />
</span>
</div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg={c.id} onClick={() => callExtKey('saveExtKey', c.id)}>
Save
            </button>
<button type="button" className="btn btn-primary" data-arg={c.id} onClick={() => callExtKey('testExtKey', c.id)}>
Test
            </button>
<button type="button" className="btn" data-arg={c.id} onClick={() => callExtKey('detectExtModels', c.id)}>
Detect models
            </button>
<button type="button" className="btn btn-mini" data-arg={c.id} onClick={() => callProvGate('closeApiGate', c.id)}>
Cancel
            </button>
<label className="save-keys" hidden={sbNoKeys(c.id)}>
<input type="checkbox" defaultChecked={c.saveKeys} onChange={(e) => toggleSaveKeysFromCheckbox(e.currentTarget as HTMLInputElement)} /> Recordar en este equipo
            </label>
</div>
<div id={'extStatus_' + c.id} className={((extMap['ext:' + c.id] && extMap['ext:' + c.id].cls) || 'ai-status u-mt8')}>{(extMap['ext:' + c.id] && extMap['ext:' + c.id].text) || ''}</div>
</div>
<div className="api-on" id={'apiOn-' + c.id} hidden={c.connected ? undefined : true}>
<span className="mono dim u-ml6">
{c.modelsN} modelo{c.modelsN !== 1 ? 's' : ''}
</span>
<button type="button" className="btn btn-mini" data-arg={c.id} onClick={() => callExtKey('testExtKey', c.id)}>
Test
          </button>
<button type="button" className="btn btn-mini" data-arg={c.id} onClick={() => callExtKey('detectExtModels', c.id)}>
Detect models
          </button>
<button type="button" className="btn btn-mini" data-arg={c.id} onClick={() => callProvGate('openApiGate', c.id)}>
Edit
          </button>
<button type="button" className="btn btn-danger btn-mini" data-arg={c.id} onClick={() => callExtKey('disconnectExtKey', c.id)}>
Disconnect
          </button>
</div>
</div>
    );
  }
  return (
    <div className="ai-card">
<div className="ai-head">
<div className="ai-brand">
<ProvLogoImg logo={c.logo} />
<b>{c.company}</b>
</div>
<span className="mono dim">
{c.modelsN} modelo{c.modelsN !== 1 ? 's' : ''}
</span>
</div>
{c.hint ? <div className="ai-hint">{c.hint}</div> : null}
<div className="ai-chips">
<ProvChips chips={c.chips} moreN={c.moreN} />
</div>
<div className="ai-row">
<span>
<input
type="password"
className="input"
placeholder={c.placeholder}
defaultValue={c.keyVal}
data-prov={c.id}
autoComplete="off"
spellCheck={false}
          />
</span>
<button type="button" className="btn btn-primary btn-mini" data-arg={c.id} onClick={() => callExtKey('saveKey', c.id)}>
Guardar
        </button>
<label className="save-keys" hidden={sbNoKeys(c.id)}>
<input type="checkbox" defaultChecked={c.saveKeys} onChange={(e) => toggleSaveKeysFromCheckbox(e.currentTarget as HTMLInputElement)} /> Recordar
        </label>
</div>
<div className="ai-status">
<span className={c.statusOk ? 'key-status ok' : 'key-status no'}>{c.statusOk ? 'Activado' : 'Desactivado'}</span>
</div>
</div>
  );
}

export function ProviderCards({ cards }: { cards: ProvCard[] }): React.JSX.Element {
  if (!cards.length) {
    return (
      <>
<p className="empty">No hay proveedores extra en el catálogo AIP.</p>
</>
    );
  }
  return (
    <>
{}
{cards.map((c) => (
        <ProvCardView key={c.variant === 'puter' ? 'puter' : c.id} c={c} />
      ))}
</>
  );
}

export function ProviderFallback({ list }: { list: { keyId: string; company: string }[] }): React.JSX.Element {
  if (!list.length) {
    return (
      <>
<p className="empty">No hay proveedores extra en el catálogo AIP.</p>
</>
    );
  }
  return (
    <>
{list.map((c) => (
        <div key={c.keyId} className="card card-pad conn-card" data-api={c.keyId}>
<div className="card-title">{c.company || c.keyId}</div>
<div className="api-gate">
<button type="button" className="btn btn-primary" data-arg={c.keyId} onClick={() => callProvGate('openApiGate', c.keyId)}>
Connect
            </button>
</div>
</div>
      ))}
</>
  );
}

export function ProvidersError({ message }: { message: string }): React.JSX.Element {
  return (
    <>
<p className="empty">Error cargando proveedores: {message}</p>
</>
  );
}

export interface AiRoute {
task: string;
company: string;
label: string;
statusOk: boolean;
shell: MpickShellData | null;
fallback: string;
}

export function AiRoutes({ rows }: { rows: AiRoute[] }): React.JSX.Element {
  return (
    <>
{rows.map((t, i) => (
        <div key={i} className="route-row">
<div className="route-task">
<b>{t.task}</b>
<span className="route-meta">
{t.company} · {t.label} <span className={t.statusOk ? 'key-status ok' : 'key-status no'}>{t.statusOk ? 'Activado' : 'Desactivado'}</span>
</span>
</div>
{t.shell ? <MpickShellDirect d={t.shell} uid={t.shell.uid} /> : <span className="dim">{t.fallback}</span>}
</div>
      ))}
</>
  );
}

export function ClaudeBubble({ rich, text }: { rich: boolean; text: string }): React.JSX.Element {
  const lines = String(text ?? '').split('\n');
  return (
    <>
<div className="claude-role">OpenCode · agente</div>
<div className={'claude-bubble' + (rich ? ' term-rich' : ' u-tri ')}>
{lines.map((ln, i) => (
          <span key={i}>
{i > 0 ? <br /> : null}
{ln}
</span>
        ))}
</div>
</>
  );
}
