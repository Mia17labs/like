import { setDraftRefresher, expandConnSec } from './connect-tail';
import { apiIsConnected } from './connect-keys';
import { deleteServerKey, hasServerKey, refreshServerKeys, saveServerKey } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { toast } from '../../lib/dom';
import { useConnSecOpen, toggleConnSecOpenSlice } from '../../store/slices/connSec';
import { useEffect, useState } from 'react';
import { useView } from '../../store/slices/view';
import { useConn } from '../../store/slices/conn';
import { useServerKey } from '../../lib/use-server-key';

import { useShopUi } from '../../store/slices/shopUi';

import { useAiMap } from '../../store/slices/aiUi';
import { mountView } from '../../core/viewmount';
import { useAiKeys } from '../../store/slices/aiKeys';
import { useAws } from '../../store/slices/aws';
import { callHelpToggle, HelpDot } from './help';
import { getBrandIcon } from './brands';
import { BrandImg } from './icons';

import { callConnGate, connIsOn, loadConnDraft } from './connect-cards';
import { autoConnectPlacesData } from './connect-places-auto';
import { ConnSecIa } from './connect-sec-ia';
import { ConnSecMedia } from './connect-sec-media';
import { ConnSecDatos1 } from './connect-sec-datos1';
import { ConnSecDatos2 } from './connect-sec-datos2';
import { ConnSecBackup } from './connect-sec-backup';
import type { ConnSecProps } from './connect-sec-shared';
import { ConnStatePill } from './connect-sec-shared';

export function ConnectView(): React.JSX.Element {
  const view = useView();
  const conn = useConn();

  const shopUi = useShopUi();

  const aiMap = useAiMap();
  const aiT = (id: string): string => (aiMap[id] && aiMap[id].text) || '';
  const aiC = (id: string): string => (aiMap[id] && aiMap[id].cls) || '';
  const aiKeys = useAiKeys();
  const aws = useAws();
  
  const placesOnServer = useServerKey('places');
  const [openIds, setOpenIds] = useState<string[]>([]);

  const secDatos = useConnSecOpen('datos');
  const secMsg = useConnSecOpen('msg');
  const secVoz = useConnSecOpen('voz');
  const secCommerce = useConnSecOpen('commerce');

  const isOn = (id: string): boolean => apiIsConnected(id);
  
  const srvSave = (prov: string, field: string, domId?: string) => {
    if (!supabaseReady()) {
      toast('Servidor no configurado: falta .env Supabase', 'warn');
      return;
    }
    let v = String((((d as unknown) as Record<string, unknown>)[field]) || '');
    if (!v && domId) {
      try { v = String((document.getElementById(domId) as HTMLInputElement | null)?.value || ''); } catch { /* noop */ }
    }
    if (v.length < 8) {
      toast('Pega primero la clave en el campo', 'warn');
      return;
    }
    void saveServerKey(prov, v).then(function (r) {
      if (r.ok) {
        try { setD(field)({ target: { value: '' } }); } catch { /* noop */ }
        try { if (domId) { const el = document.getElementById(domId) as HTMLInputElement | null; if (el) el.value = ''; } } catch { /* noop */ }
        toast('Clave guardada en el servidor (Vault)', 'ok');
        void refreshServerKeys(true);
      } else toast('No se guardó: ' + (r.error || 'error'), 'err');
    });
  };
  const srvDel = (prov: string) => {
    void deleteServerKey(prov).then(function (r) {
      toast(r.ok ? 'Clave borrada del servidor' : 'No se borró: ' + (r.error || 'error'), r.ok ? 'ok' : 'err');
      void refreshServerKeys(true);
    });
  };
  const srvChip = (prov: string) =>
    supabaseReady() && hasServerKey(prov) ? <span className="chip">En servidor</span> : null;

  const openPanel = (id: string) => {
setOpenIds((p) => (p.includes(id) ? p : [...p, id]));
callConnGate('openApiGate', id);
  };
  const closePanel = (id?: string) => {
setOpenIds((p) => (id ? p.filter((x) => x !== id) : []));
    if (id) callConnGate('closeApiGate', id);
  };
  const savePanel = (id: string) => callConnGate('saveConn', id);
  const disconnectPanel = (id: string) => {
closePanel(id);
callConnGate('disconnectApi', id);
  };
  const gateHidden = (id: string) => connIsOn(id, conn, aiKeys, aws, placesOnServer) || openIds.includes(id);
  const onHidden = (id: string) => !connIsOn(id, conn, aiKeys, aws, placesOnServer) || openIds.includes(id);
  const [draft, setDraft] = useState<Record<string, string>>(loadConnDraft);
useEffect(() => {
    if (view === 'connect') setDraft(loadConnDraft());
    
    if (view === 'connect') {
      try {
        autoConnectPlacesData();
      } catch {
        /* noop */
      }
    }
  }, [view]);

useEffect(() => {
    void mountView('ia');
    void mountView('media');
  }, []);
useEffect(() => {
setDraftRefresher(() => {

      try {
        const arr: string[] = [];
document.querySelectorAll('#view-connect .api-panel').forEach((el) => {
          if (!(el as HTMLElement).hidden && el.id && el.id.indexOf('apiPanel-') === 0)
arr.push(el.id.slice('apiPanel-'.length));
        });
setOpenIds(arr);
      } catch { /* noop */ }
setDraft(loadConnDraft());
    });
    return () => { setDraftRefresher(null); };
  }, []);
  const d = draft;
  const setD = (key: string) => (e: { target: { value: string } }) => {
    const v = (e.target as HTMLInputElement).value;
setDraft((p) => ({ ...(p || {}), [key]: v }));
  };

  const secProps: ConnSecProps = { aiT, aiC, gateHidden, onHidden, openPanel, closePanel, savePanel, disconnectPanel, d, setD, conn, aws, openIds };
  return (
    <section className={view === 'connect' ? 'view active' : 'view'} id="view-connect">
<div className="view-head">
<h2>Connections <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="connections" data-help-key="connections" aria-label="Ayuda: Connections" aria-expanded="false">?</button></h2>
<p>API keys and services by use. Configure only what you need; the rest can stay empty.</p>
</div>

<nav className="conn-jump" id="connJumpBar" aria-label="Secciones">
<a href="#conn-sec-ia" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-ia'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2a4 4 0 0 1 4 4v1.1a4.1 4.1 0 0 1 2.9 3.9v1a4 4 0 0 1-1.2 2.9L16 17v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2l-1.7-2.1A4 4 0 0 1 5 12v-1a4.1 4.1 0 0 1 2.9-3.9V6a4 4 0 0 1 4-4z"/><path d="M9 21h6"/></svg></span>1 · Inteligencia</a>
<a href="#conn-sec-media" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-media'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></span>2 · Media</a>
<a href="#conn-sec-datos" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-datos'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg></span>3 · Datos / Radar</a>
<a href="#conn-sec-msg" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-msg'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/></svg></span>4 · Mensajería</a>
<a href="#conn-sec-voz" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-voz'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v4"/><path d="M8 23h8"/></svg></span>5 · Voz</a>
<a href="#conn-sec-commerce" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-commerce'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg></span>6 · Commerce</a>
<a href="#conn-sec-backup" className="conn-jump-a" onClick={(e) => { e.preventDefault(); expandConnSec('conn-sec-backup'); }}><span className="conn-jump-ico" aria-hidden="true"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg></span>7 · Backup</a>
</nav>

<ConnSecIa {...secProps} />

<ConnSecMedia {...secProps} />

<div className={'conn-sec' + (secDatos ? '' : ' is-collapsed')} id="conn-sec-datos">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('datos')}>
<span className="conn-sec-num" title="Datos"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg></span>
<div>
<h3>Data &amp; Radar <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.data-radar" data-help-key="conn.data-radar" data-stop aria-label="Ayuda: Data y Radar" aria-expanded="false">?</button></h3>
<p>Business search · not for chat</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secDatos} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('datos'); }}>▾</button>
</div>
<ConnSecDatos1 {...secProps} />

<ConnSecDatos2 {...secProps} />
</div>

<div className={'conn-sec' + (secMsg ? '' : ' is-collapsed')} id="conn-sec-msg">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('msg')}>
<span className="conn-sec-num" title="Mensajería"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/></svg></span>
<div>
<h3>Messaging &amp; delivery <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.messaging" data-help-key="conn.messaging" data-stop aria-label="Ayuda: Messaging" aria-expanded="false">?</button></h3>
<p>Email, WhatsApp, Telegram and webhooks</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secMsg} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('msg'); }}>▾</button>
</div>

<div className="card card-pad conn-card conn-card-wide" data-api="emailjs">
<div className="card-title"><BrandImg brand="anymail" size={20} className="ai-logo" /> EmailJS<HelpDot hk="conn.emailjs" /><ConnStatePill id="emailjs" on={isOn('emailjs')} /></div>
<div className="card-sub">Real browser email · emailjs.com · Public Key + Service + Template</div>
<div className="emailjs-fields">
<div className="prop-field">
<label htmlFor="connEmailJsKey">Public Key</label>
<input type="text" id="connEmailJsKey" className="input" placeholder="xK9pLm2Qr8Vw" autoComplete="off" aria-label="xK9pLm2Qr8Vw"  value={d.emailJsKey} onChange={setD("emailJsKey")}/>
</div>
<div className="prop-field">
<label htmlFor="connEmailJsService">Service ID</label>
<input type="text" id="connEmailJsService" className="input" placeholder="service_gmail" autoComplete="off" aria-label="service_gmail"  value={d.emailJsService} onChange={setD("emailJsService")}/>
</div>
<div className="prop-field">
<label htmlFor="connEmailJsTemplate">Template ID</label>
<input type="text" id="connEmailJsTemplate" className="input" placeholder="template_prop" autoComplete="off" aria-label="template_prop"  value={d.emailJsTemplate} onChange={setD("emailJsTemplate")}/>
</div>
</div>
<div className="u-frow-end-g8-mt14">
<button type="button" className="btn btn-primary" data-arg="webhooks" onClick={() => savePanel("webhooks")}>Save EmailJS</button>
</div>
</div>

<div className="card card-pad conn-card">
<div className="card-title"><BrandImg brand="telegram" size={20} className="ai-logo" /> Telegram Bot</div>
<div className="card-sub">@BotFather → token · @userinfobot → chat id</div>
<div className="grid g2">
<div className="prop-field u-m0" >
<label htmlFor="connTgBotToken">Bot Token</label>
<input type="password" id="connTgBotToken" className="input" placeholder="123456:ABC-DEF..." autoComplete="off" aria-label="123456:ABC-DEF..."  value={d.tgBotToken} onChange={setD("tgBotToken")}/>
</div>
<div className="prop-field u-m0" >
<label htmlFor="connTgChat">Chat ID por defecto</label>
<input type="text" id="connTgChat" className="input" placeholder="123456789 o @canal" aria-label="123456789 o @canal"  value={d.tgChat} onChange={setD("tgChat")}/>
</div>
</div>
<div className="u-frow10-mt12w">
<button type="button" className="btn btn-primary" data-arg="telegram" onClick={() => savePanel("telegram")}>Save Telegram</button>
<span id="connStatusTg" className={aiC('tg')}>{aiT('tg')}</span>
</div>
</div>

<div className="card card-pad conn-card">
<div className="card-title"><BrandImg brand="builtwith" size={20} className="ai-logo" /> Webhooks propios</div>
<div className="card-sub">Your backend for email / WhatsApp (optional)</div>
<div className="grid g2">
<div className="prop-field u-m0" >
<label htmlFor="connEmailUrl">Email Webhook URL</label>
<input type="url" id="connEmailUrl" className="input" placeholder="https://api.tuservidor.com/enviar-email" aria-label="https://api.tuservidor.com/enviar-email"  value={d.emailUrl} onChange={setD("emailUrl")}/>
</div>
<div className="prop-field u-m0" >
<label htmlFor="connWaUrl">WhatsApp webhook (legado)</label>
<input type="url" id="connWaUrl" className="input" placeholder="Opcional · tu servidor" aria-label="Opcional · tu servidor"  value={d.waUrl} onChange={setD("waUrl")}/>
</div>
</div>

<div className="card card-pad wa-biz-card u-mt14" >
<div className="card-title u-frow10c" >
<img data-brand="whatsapp" data-domain="whatsapp.com" width="22" height="22" alt="" data-hide-on-error src={getBrandIcon("whatsapp", { size: 44 })} />
WhatsApp Business Cloud API
          </div>
<div className="card-sub">API oficial de Meta (Graph). Token permanente o temporal + Phone Number ID del número Business.</div>
<div className="grid g2 u-mt10" >
<div className="prop-field u-m0-gcfull" >
<label htmlFor="connWaToken">Access Token</label>
<input type="password" id="connWaToken" className="input" placeholder="EAAG…" autoComplete="off" aria-label="EAAG…" />
</div>
<div className="prop-field u-m0" >
<label htmlFor="connWaPhoneId">Phone Number ID</label>
<input type="text" id="connWaPhoneId" className="input" placeholder="123456789012345" aria-label="123456789012345" />
</div>
<div className="prop-field u-m0" >
<label htmlFor="connWaBusinessId">WhatsApp Business Account ID</label>
<input type="text" id="connWaBusinessId" className="input" placeholder="Opcional" aria-label="Opcional" />
</div>
<div className="prop-field u-m0" >
<label htmlFor="connWaTemplate">Plantilla (fuera de ventana 24h)</label>
<input type="text" id="connWaTemplate" className="input" placeholder="ej. hello_world o propuesta_local" aria-label="ej. hello_world o propuesta_local" />
</div>
<div className="prop-field u-m0" >
<label htmlFor="connWaApiVersion">API version</label>
<input type="text" id="connWaApiVersion" className="input" placeholder="v21.0" defaultValue="v21.0" aria-label="v21.0" />
</div>
</div>
<div className="u-row-mt12c">
<button type="button" className="btn btn-primary btn-mini" onClick={() => callConnGate('saveWaBizConn')}>Save WA Business</button>
<button type="button" className="btn btn-mini" onClick={() => callConnGate('testWaBizConn')}>Test connection</button>
<span id="connStatusWa" className={aiC('wa')}>{aiT('wa')}</span>
</div>
<p className="dim small u-mt10-lh145" >
1. Meta Developer → App → WhatsApp → API Setup.<br />
2. Copia <b>Phone number ID</b> y genera un token (System User permanente recomendado).<br />
3. In production, messages outside the 24h window require <b>plantilla aprobada</b>.
          </p>
</div>
<div className="u-frow-end-mt12">
<button type="button" className="btn btn-primary" data-arg="webhooks" onClick={() => savePanel("webhooks")}>Save webhooks</button>
</div>
</div>
</div>

<div className={'conn-sec' + (secVoz ? '' : ' is-collapsed')} id="conn-sec-voz">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('voz')}>
<span className="conn-sec-num" title="Voz"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v4"/><path d="M8 23h8"/></svg></span>
<div>
<h3>Voz · Audio (TTS) <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.voz" data-help-key="conn.voz" data-stop aria-label="Ayuda: Voz TTS" aria-expanded="false">?</button></h3>
<p>Notas de voz WhatsApp / Telegram · ElevenLabs y OpenAI TTS</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secVoz} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('voz'); }}>▾</button>
</div>
<div className="conn-voz-providers conn-pair-grid">
<div className="card card-pad conn-card u-bd-or" data-api="elevenlabs" >
<div className="card-title"><BrandImg brand="elevenlabs" size={22} className="ai-logo" /> ElevenLabs <span className="chip">Audio TTS · de pago</span>{srvChip("elevenlabs")}<HelpDot hk="conn.voz" /><ConnStatePill id="elevenlabs" on={isOn('elevenlabs')} /></div>
<div className="card-sub">Voces naturales · elevenlabs.io/app/settings/api-keys</div>
<div className="api-gate" id="apiGate-elevenlabs" hidden={gateHidden("elevenlabs")}><button type="button" className="btn btn-primary" data-arg="elevenlabs" onClick={() => openPanel("elevenlabs")}>Connect</button><span id="connStatusElevenlabs" className={aiC('elevenlabs')}>{aiT('elevenlabs')}</span></div>
<div className="api-panel" id="apiPanel-elevenlabs" hidden={!openIds.includes("elevenlabs")}>
<div className="prop-field"><label htmlFor="connElevenlabsKey">API Key</label><input type="password" id="connElevenlabsKey" className="input" placeholder="xi-..." autoComplete="off" aria-label="xi-..." /></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg="elevenlabs" onClick={() => savePanel("elevenlabs")}>Save</button>
<button type="button" className="btn" data-arg="elevenlabs" onClick={() => srvSave("elevenlabs", "elevenlabsKey", "connElevenlabsKey")}>Servidor</button>
<button type="button" className="btn btn-mini" data-arg="elevenlabs" onClick={() => callConnGate('testMediaProvider', "elevenlabs")}>Test</button>
<button type="button" className="btn btn-mini" data-arg="elevenlabs" onClick={() => closePanel("elevenlabs")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-elevenlabs" hidden={onHidden("elevenlabs")}><button type="button" className="btn btn-danger btn-mini" data-arg="elevenlabs" onClick={() => disconnectPanel("elevenlabs")}>Disconnect</button><button type="button" className="btn btn-mini" data-arg="elevenlabs" onClick={() => srvDel("elevenlabs")}>Quitar servidor</button></div>
</div>

<div className="card card-pad conn-card u-bd-cy28" data-api="voice">
<div className="card-title"><BrandImg brand="elevenlabs" size={20} className="ai-logo" /> ElevenLabs · OpenAI TTS <span className="chip">Combo</span><ConnStatePill id="voice" on={isOn('voice')} /></div>
<div className="card-sub">Atajo: ElevenLabs + OpenAI TTS en el mismo panel</div>
<div className="api-gate" id="apiGate-voice" hidden={gateHidden("voice")}><button type="button" className="btn btn-primary" data-arg="voice" onClick={() => openPanel("voice")}>Connect</button><span id="connStatusVoice" className={aiC('voice')}>{aiT('voice')}</span></div>
<div className="api-panel" id="apiPanel-voice" hidden={!openIds.includes("voice")}>
<div className="prop-field"><label htmlFor="connElevenKey">ElevenLabs API Key</label><input type="password" id="connElevenKey" className="input" placeholder="xi-..." autoComplete="off" aria-label="xi-..."  value={d.elevenKey} onChange={setD("elevenKey")}/></div>
<div className="prop-field"><label htmlFor="connOpenAiTtsKey">OpenAI TTS (opcional)</label><input type="password" id="connOpenAiTtsKey" className="input" placeholder="sk-..." autoComplete="off" aria-label="sk-..."  value={d.openaiTtsKey} onChange={setD("openaiTtsKey")}/></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-primary" data-arg="voice" onClick={() => savePanel("voice")}>Save voice</button>
<button type="button" className="btn btn-mini" data-arg="voice" onClick={() => closePanel("voice")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-voice" hidden={onHidden("voice")}><button type="button" className="btn btn-danger btn-mini" data-arg="voice" onClick={() => disconnectPanel("voice")}>Disconnect</button></div>
</div>
</div>
</div>

<div className={'conn-sec' + (secCommerce ? '' : ' is-collapsed')} id="conn-sec-commerce">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('commerce')}>
<span className="conn-sec-num" title="Commerce"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg></span>
<div>
<h3>Commerce <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.commerce" data-help-key="conn.commerce" data-stop aria-label="Ayuda: Commerce" aria-expanded="false">?</button></h3>
<p>Shopify Admin API · WooCommerce REST · used by Stores</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secCommerce} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('commerce'); }}>▾</button>
</div>

<div className="card card-pad conn-card u-bd-li" data-api="shopify" >
<div className="card-title"><BrandImg brand="shopify" size={20} className="ai-logo" /> Shopify <span className="chip">Admin API</span><ConnStatePill id="shopify" on={isOn('shopify')} /></div>
<div className="card-sub">Custom app token · scopes read_products, write_products · shop.myshopify.com</div>
<div className="api-gate" id="apiGate-shopify" hidden={gateHidden("shopify")}>
<button type="button" className="btn btn-primary" data-arg="shopify" onClick={() => openPanel("shopify")}>Connect</button>
<span id="connStatusShopify" className={shopUi.liveCls}>{shopUi.liveText}</span>
</div>
<div className="api-panel" id="apiPanel-shopify" hidden={!openIds.includes("shopify")}>
<div className="prop-field"><label htmlFor="connShopifyShop">Shop domain</label><input type="text" id="connShopifyShop" className="input" placeholder="your-store.myshopify.com" autoComplete="off" aria-label="your-store.myshopify.com" /></div>
<div className="prop-field"><label htmlFor="connShopifyToken">Admin API access token</label><input type="password" id="connShopifyToken" className="input" placeholder="shpat_…" autoComplete="off" aria-label="shpat_…" /></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-mini" onClick={() => callConnGate('testShopifyConn')}>Test</button>
<button type="button" className="btn btn-primary" data-arg="shopify" onClick={() => savePanel("shopify")}>Save</button>
<button type="button" className="btn btn-mini" data-arg="shopify" onClick={() => closePanel("shopify")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-shopify" hidden={onHidden("shopify")}>

<button type="button" className="btn btn-mini" onClick={() => callConnGate('testShopifyConn')}>Test</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="shopify" onClick={() => disconnectPanel("shopify")}>Disconnect</button>
</div>
</div>

<div className="card card-pad conn-card" data-api="woo">
<div className="card-title"><BrandImg brand="woo" size={20} className="ai-logo" /> WooCommerce <span className="chip">REST</span><ConnStatePill id="woo" on={isOn('woo')} /></div>
<div className="card-sub">WP store URL + Consumer Key/Secret (Read/Write)</div>
<div className="api-gate" id="apiGate-woo" hidden={gateHidden("woo")}>
<button type="button" className="btn btn-primary" data-arg="woo" onClick={() => openPanel("woo")}>Connect</button>
<span id="connStatusWoo" className={shopUi.liveCls}>{shopUi.liveText}</span>
</div>
<div className="api-panel" id="apiPanel-woo" hidden={!openIds.includes("woo")}>
<div className="prop-field"><label htmlFor="connWooUrl">Store URL</label><input type="url" id="connWooUrl" className="input" placeholder="https://your-site.com" autoComplete="off" aria-label="https://your-site.com" /></div>
<div className="prop-field"><label htmlFor="connWooKey">Consumer Key</label><input type="text" id="connWooKey" className="input" placeholder="ck_…" autoComplete="off" aria-label="ck_…" /></div>
<div className="prop-field"><label htmlFor="connWooSecret">Consumer Secret</label><input type="password" id="connWooSecret" className="input" placeholder="cs_…" autoComplete="off" aria-label="cs_…" /></div>
<div className="api-panel-actions">
<button type="button" className="btn btn-mini" onClick={() => callConnGate('testWooConn')}>Test</button>
<button type="button" className="btn btn-primary" data-arg="woo" onClick={() => savePanel("woo")}>Save</button>
<button type="button" className="btn btn-mini" data-arg="woo" onClick={() => closePanel("woo")}>Cancel</button>
</div>
</div>
<div className="api-on" id="apiOn-woo" hidden={onHidden("woo")}>

<button type="button" className="btn btn-mini" onClick={() => callConnGate('testWooConn')}>Test</button>
<button type="button" className="btn btn-danger btn-mini" data-arg="woo" onClick={() => disconnectPanel("woo")}>Disconnect</button>
</div>
</div>
</div>
<ConnSecBackup />
</section>
  );
}

export * from './connect-base';
export * from './connect-geo';
export * from './connect-panel';
export * from './connect-keys';
export * from './connect-tail';
