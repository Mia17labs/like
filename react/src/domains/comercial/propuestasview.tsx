const MSG_STYLES = [
  { arg: 'clear', title: 'Sin estilo', label: 'Texto' },
  { arg: 'short', title: 'Más corto', label: 'Corto' },
  { arg: 'emoji', title: 'Con emojis', label: 'Con emojis' },
  { arg: 'formal', title: 'Tono formal', label: 'Formal' },
  { arg: 'bold', title: 'Énfasis', label: 'Énfasis' },
];

function FoldHead({ title }: { title: React.ReactNode }): React.JSX.Element {
  return (
    <>
<span>{title}</span>
<span className="btn btn-mini prop-fold-btn" aria-hidden="true">
▾
      </span>
</>
  );
}

import type { ActName } from '../../lib/actNames';
import { useEffect, useRef, useState } from 'react';

import { useView } from '../../store/slices/view';

import { bizById } from '../intel/domain';

import { useVariant } from '../../store/slices/variant';

import { setVariant, setCallScriptLines } from './comercial';
function setVariantVia(v: string): void {
setVariant(v);
}
import { useOutbox } from '../../store/slices/outbox';
import { useInbox } from '../../store/slices/inbox';
import { usePack } from '../../store/slices/pack';
import { getPropBiz, syncPropBizFromS, usePropBiz, setPropBizSlice } from '../../store/slices/propBiz';
import { usePropUi } from '../../store/slices/propUi';
import { useBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import type { Conn } from '../../store/slices/conn';
import { suggest } from '../intel/suggest';
import type { SuggestBiz } from '../intel/suggest';
import { sortByReal } from '../sistema/bizpred';

import '../genera/voice';

import { resolveAct } from '../../lib/events';
import { provFetch as _provFetch, sbOn as _sbOn } from '../../lib/prov-fetch';
import { hasServerKey as _hasServerKey, saveServerKey as _saveServerKey } from '../../lib/ai-edge';
function callDiag(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

import { propMsgStyle, registerLeadReply } from './comercial';
import { svcById, svcMrr } from './svcatalog';
import { eur, $ } from '../../lib/dom';
import { noteBizMove } from '../../lib/team-leads';
import { SvcChips, WebCard, Followup } from './comercial';
import { Bandeja } from './bandeja';
import { CanalesCard } from './canales';
import { Mailbox } from './mailbox';
import { BizHero } from './bizhero';
import { LeadClean } from '../intel/leadclean';
import { SyncMailButton } from './mailsync';
import { buildThreads, followFrom } from './bandeja-model';
import { UiIcon } from '../sistema/ui-icons';
import { Objections, CallScript } from '../sistema/team';
import { OBJECTIONS } from './objections';
import { CALL_SCRIPT } from '../sistema/brands';
import { BizOptions } from '../sistema/misc';
import { buildSubjects } from './subjects';
import { bizLang } from '../sistema/lang';
import { getPropIncludeWeb } from '../../store/slices/misc';
import { callHelpToggle } from '../sistema/help';

type _PropBiz = BizItem & { lastInboundAt?: number; lastOutboundAt?: number };
interface _WaBody { messaging_product: string; recipient_type: string; to: string; type?: string; template?: { name?: string; language?: { code?: string }; components?: { type: string; parameters?: { type: string; text: string }[] }[] }; text?: { preview_url?: boolean; body?: string } }

export function PropuestasView(): React.JSX.Element {
  const view = useView();

  const voiceSt = useAiConn('voice');
  const variant = useVariant() || 'A';

  const [msgStyle, setMsgStyle] = useState('clear');
  const applyMsgStyle = (s: string) => {
setMsgStyle(s || 'clear');
propMsgStyle(s);
  };
  
  const [collapsed, setCollapsed] = useState<string[]>(['propCardObj', 'propCardCall']);
  const [tray, setTray] = useState<'conv' | 'mail'>('conv');

  const toggleFold = (id: string) => {
setCollapsed((c) => (c.indexOf(id) >= 0 ? c.filter((x) => x !== id) : c.concat([id])));
  };
  const foldCls = (id: string) => 'card card-pad prop-fold' + (collapsed.indexOf(id) >= 0 ? ' is-collapsed' : '');
  const outbox = useOutbox();
  const inbox = useInbox();
  const pack = usePack();
  const propBiz = usePropBiz();
  const biz = useBiz();
  const b: _PropBiz | null = biz.find((x) => x && String(x.id) === String(propBiz)) || null;
  const effPack: string[] = pack.length ? pack : b ? suggest(b as SuggestBiz).map((s) => s[0]) : [];
  const subjects: string[] = b ? buildSubjects(b) : ['—', '—'];
  const subject: string = variant === 'B' ? subjects[1] : subjects[0];
  const L: string = b ? bizLang(b) : 'es';

  const propUi = usePropUi();

  const shownSubject = propUi.aiSubject || subject;
  const aiStatusBase = L === 'es' ? 'Plantilla ES · traducción IA opcional' : 'Plantilla ' + L.toUpperCase() + ' · puedes mejorar con IA';
  const aiStatus = propUi.trStatus || aiStatusBase;
  const includeWeb: boolean = !!(b && b.dna && getPropIncludeWeb());
  const chips = effPack.map((id2: string) => {
    const s = svcById(id2);
    return s ? { id: id2, label: s[1] } : null;
  }).filter((c): c is { id: string; label: string } => !!c);
  const langName: Record<string, string> = { es: 'ES · Español', it: 'IT · Italiano', pt: 'PT · Português', en: 'EN · English' };
  
  const bizThread = b ? buildThreads(outbox, inbox).find((t) => t.bizId === String(b.id)) || null : null;
  const follow = b ? followFrom(bizThread, { lastOutboundAt: b.lastOutboundAt, lastInboundAt: b.lastInboundAt }) : null;
  const composeRef = useRef<HTMLDivElement | null>(null);
  const composeFor = (id: string): void => {
    setPropBizSlice(id);
    try {
      composeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      /* */
    }
  };
  const callName = (b && b.name) || 'el negocio';
  const callLines = CALL_SCRIPT.map((l: string) =>
String(l)
      .replace(/\{name\}/g, callName)
      .replace(/\{rating\}/g, String((b && b.rating) || '—'))
      .replace(/\{reviews\}/g, String((b && b.reviews) || '—'))
      .replace(/\{day\}/g, ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'][Math.min(4, new Date().getDay() || 1)]),
  );

useEffect(() => {
    try {
setCallScriptLines(callLines);
    } catch {
      /* noop */
    }
  });
  const setup = effPack.reduce((a: number, id: string) => {
    const s = svcById(id);
    return a + Number((s && s[3]) ?? 0);
  }, 0);
  const mrr = effPack.reduce((a: number, id: string) => a + svcMrr(id), 0);
  return (
    <section className={view === 'propuestas' ? 'view active' : 'view'} id="view-propuestas">
<div className="view-head">
<h2>
Proposals{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e: React.MouseEvent<HTMLButtonElement>) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="propuestas"
data-help-key="propuestas"
aria-label="Ayuda: Proposals"
aria-expanded="false"
          >
?
          </button>{' '}
<button type="button" className="btn btn-mini" onClick={() => callDiag('openDiagnosis')} title="Diagnóstico 1 página">
Diagnóstico
          </button>{' '}
<span className="chip" id="propLangChip" title="Idioma según país del negocio">
{b ? (langName)[L] || L : '—'}
</span>{' '}
<LeadClean align="right" />
</h2>
<p>
Prioridad: <b>mensaje sin hablar</b> (WhatsApp, Telegram, Email). Compón la propuesta en el idioma del
          negocio y envía en un clic.
        </p>
</div>
<div className={foldCls('propCardOut') + ' bx-card'} data-prop-card="bandeja" id="propCardOut">
<div className="card-title prop-fold-head" data-arg="propCardOut" onClick={() => toggleFold('propCardOut')} role="button" tabIndex={0} aria-expanded={collapsed.indexOf('propCardOut') < 0} onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFold('propCardOut'); } }}>
<FoldHead title={<><UiIcon name="inbox" size={17} /> Bandeja</>} />
</div>
<div className="prop-fold-body">
<div className="tray-tabs" role="tablist" aria-label="Bandeja">
<button type="button" role="tab" id="trayTabConv" aria-controls="trayPane" aria-selected={tray === 'conv'} className={tray === 'conv' ? 'is-on' : undefined} onClick={() => setTray('conv')}>
<UiIcon name="inbox" size={14} />Conversaciones
</button>
<button type="button" role="tab" id="trayTabMail" aria-controls="trayPane" aria-selected={tray === 'mail'} className={tray === 'mail' ? 'is-on' : undefined} onClick={() => setTray('mail')}>
<UiIcon name="mail" size={14} />Correo
</button>
</div>
<div id="trayPane" role="tabpanel" aria-labelledby={tray === 'conv' ? 'trayTabConv' : 'trayTabMail'}>
{tray === 'conv' ? (
<Bandeja
onCompose={composeFor}
tools={
<>
<button type="button" className="btn btn-mini btn-primary" onClick={() => registerLeadReply()}>
+ Registrar respuesta
</button>
<SyncMailButton />
</>
}
/>
) : (
<Mailbox onCompose={composeFor} />
)}
</div>
</div>
</div>
<div className="prop-layout">
<div>
<div className="card card-pad" ref={composeRef}>
<div className="card-title">Composición</div>
{b ? <BizHero b={b} /> : null}
<div className="prop-field">
<label htmlFor="propBiz">Business</label>
<select id="propBiz" className="input" value={propBiz || ''} onChange={(e) => setPropBizSlice((e.target as HTMLSelectElement).value)}>
<BizOptions list={sortByReal(biz).map((x) => ({ id: x.id, name: x.name, reviews: x.reviews || 0 }))} />
</select>
</div>
<div className="prop-field">
<label>Services incluidos</label>
<div id="propServices" className="u-frow7w"><SvcChips chips={chips} /></div>
</div>
<div className="prop-field">
<label>Asunto · test A/B</label>
<div className="ab-row">
<button type="button" className={'ab-btn' + (variant === 'A' ? ' on' : '')} data-variant="A" data-arg="A" onClick={() => setVariantVia('A')}>
A
                </button>
<button type="button" className={'ab-btn' + (variant === 'B' ? ' on' : '')} data-variant="B" data-arg="B" onClick={() => setVariantVia('B')}>
B
                </button>
<span id="propSubject" className="u-fs12-sec-f1">
{b ? shownSubject : '—'}
</span>
</div>
</div>
<div id="propWebBlock">
{b ? b.dna ? (
                <WebCard d={{ mode: 'ready', company: String(b.dna.company || ''), tagline: String(b.dna.tagline || ''), checked: includeWeb, bizId: b.id ?? '' }} />
              ) : (
                <WebCard d={{ mode: 'empty', bizId: b.id ?? '' }} />
              ) : null}
</div>
<div className="prop-field u-mt14">
<label>Resumen económico</label>
<b id="propTotals" className="mono u-fs15">
{b ? 'Setup ' + eur(setup) + ' · ' + eur(mrr) + '/mes' : '—'}
</b>
</div>
</div>

<div className="card card-pad">
<div className="card-title">Texto del mensaje</div>
<div className="card-sub">Se usa en WhatsApp, Telegram y nota de voz. Cópialo o envíalo directo.</div>
<div className="prop-msg-deco" id="propMsgDeco">
{MSG_STYLES.map((m) => (
                <button key={m.arg} type="button" className={m.arg === msgStyle && m.arg !== 'clear' ? ' on' : undefined} data-act="propMsgStyle" data-arg={m.arg} title={m.title} onClick={() => applyMsgStyle(m.arg)}>
{m.label}
</button>
              ))}
</div>
<div className="prop-ai-row u-frow8c-m10">
<div id="propAiModelPick" className="prop-ai-mpick u-flex1-mw180"></div>
<button type="button" className="btn btn-primary" id="btnPropAiGen" data-act="propGenerateAiMsg" disabled={propUi.genBusy}>
{propUi.genBusy ? 'Generando…' : 'Generar con IA'}
</button>
</div>
<textarea id="waText" className="wa-box" aria-label="Mensaje para WhatsApp"></textarea>
<div className="u-row-mt12">
<button type="button" className="btn btn-primary u-flex1" id="btnCopyWa">
Copiar mensaje
              </button>
<button type="button" className="btn u-flex1" id="btnSchedule">
Secuencia 3 toques (WA/Email)
              </button>
</div>
<div className="seq-note u-mt10">Sin llamada: día 0 mensaje · +48 h seguimiento · +6 días cierre. Mejor martes–jueves 09:30–11:00.</div>
<details className="prop-voice">
<summary><UiIcon name="spark" size={14} />Nota de voz <span className="dim small">· ElevenLabs u OpenAI TTS</span></summary>
<div className="card-sub">Convierte este mensaje en audio, descarga el MP3 y adjúntalo en WhatsApp o Telegram.</div>
<div className="grid g2">
<div className="prop-field u-m0">
<label htmlFor="voiceProvider">Proveedor</label>
<select id="voiceProvider" className="input" defaultValue="eleven">
<option value="eleven">ElevenLabs (multilingüe)</option>
<option value="openai-tts">OpenAI TTS (gpt-4o-mini-tts)</option>
</select>
</div>
<div className="prop-field u-m0">
<label htmlFor="voiceId">Voice ID ElevenLabs (opcional)</label>
<input
type="text"
id="voiceId"
className="input"
placeholder="21m00Tcm4TlvDq8ikWAM"
aria-label="21m00Tcm4TlvDq8ikWAM"
                />
</div>
<div className="prop-field u-m0">
<label htmlFor="voiceOpenAi">Voz OpenAI</label>
<select id="voiceOpenAi" className="input" defaultValue="nova">
<option value="nova">nova</option>
<option value="alloy">alloy</option>
<option value="echo">echo</option>
<option value="fable">fable</option>
<option value="onyx">onyx</option>
<option value="shimmer">shimmer</option>
</select>
</div>
</div>
<div className="u-row-mt12c">
<button type="button" className="btn btn-primary" data-act="generateVoiceNote">
Generar nota de voz
              </button>
<button type="button" className="btn" id="btnVoiceDownload" hidden data-act="downloadVoiceNote">
Descargar MP3
              </button>
<span id="voiceStatus" className={voiceSt.cls}>{voiceSt.text}</span>
</div>
<audio id="voicePlayer" controls hidden className="u-w100 u-mt12"></audio>
</details>
</div>
</div>
<div>
<div className={foldCls("propCardPreview")} data-prop-card="preview" id="propCardPreview">
<div className="card-title prop-fold-head" data-arg="propCardPreview" onClick={() => toggleFold("propCardPreview")} role="button" tabIndex={0} aria-expanded={collapsed.indexOf("propCardPreview") < 0} onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFold("propCardPreview"); } }}>
<FoldHead title="Vista del mensaje" />
</div>
<div className="prop-fold-body">
<div className="mail prop-mail">
<div className="mail-head">
<span>De: tú · MiaLike</span>
<span>
Para: <b id="propPara">{b ? b.name + (b.phone ? ' · ' + b.phone : '') + (b.email ? ' <' + b.email + '>' : '') : '—'}</b>
</span>
<span>
Asunto: <b id="propSubjectMail">{b ? shownSubject : '—'}</b>
</span>
</div>
<div id="propBody" className="mail-body prop-mail-body"></div>
<div className="prop-ai-bar" id="propAiBar">
<button type="button" className="btn btn-primary btn-mini" id="btnPropAi" data-act="propTranslateAIFromForce" disabled={propUi.trBusy}>
{propUi.trBusy ? 'Traduciendo…' : 'Traducir con IA'}
</button>
<label className="prop-ai-force">
<input type="checkbox" id="propAiForce" /> Forzar
                  </label>
<span className="dim small" id="propAiStatus">
{aiStatus}
</span>
</div>
</div>
<div id="propFollowup" className="prop-follow-wrap">{follow ? <Followup d={follow} /> : null}</div>
</div>
</div>
<CanalesCard b={b} waCloud={waBizConfigured()} />
</div>
</div>
<div className="prop-extras">
<div className={foldCls("propCardObj")} data-prop-card="obj" id="propCardObj">
<div className="card-title prop-fold-head" data-arg="propCardObj" onClick={() => toggleFold("propCardObj")} role="button" tabIndex={0} aria-expanded={collapsed.indexOf("propCardObj") < 0} onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFold("propCardObj"); } }}>
<FoldHead title="Objeciones por mensaje" />
</div>
<div className="prop-fold-body">
<div className="card-sub">Réplicas listas para pegar en WhatsApp / Email (mejor que llamar en frío)</div>
<div id="objections"><Objections items={OBJECTIONS.map((o: string[]) => ({ q: o[0], a: o[1] }))} /></div>
</div>
</div>

<div className={foldCls("propCardCall")} data-prop-card="call" id="propCardCall">
<div className="card-title prop-fold-head" data-arg="propCardCall" onClick={() => toggleFold("propCardCall")} role="button" tabIndex={0} aria-expanded={collapsed.indexOf("propCardCall") < 0} onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFold("propCardCall"); } }}>
<FoldHead
title={
                  <>
Guion de llamada <span className="dim small">(solo si el lead lo pide)</span>
</>
                }
              />
</div>
<div className="prop-fold-body">
<div id="callScript"><CallScript lines={callLines} /></div>
</div>
</div>
</div>
</section>
  );
}

import { setAiConnStatus, useAiConn } from '../../store/slices/aiUi';
import { normalizeWaPhone } from './wa';
import { outboxAddData as outboxAdd, outboxUpdateData as outboxUpdate } from './mensajeria-run';
import { scheduleOnProposal as autoScheduleOnProposal } from '../sistema/auto-run';
import { getConn, setConnSlice, syncConnFromS } from '../../store/slices/conn';

function waSnap(): { pb: string | null; c: Conn } {
    let pb: string | null = null, c: Conn = {};
    try { syncPropBizFromS(); pb = getPropBiz(); } catch { /* noop */ }
    try { syncConnFromS(); c = getConn() || {}; } catch { /* noop */ }
    return { pb, c };
}
function waLive() {
    try { return getConn() || {}; } catch { return {}; }
}

let __waSending = false;
export async function sendWhatsAppNow() {

    if (__waSending) {
toast('Ya hay un envío de WhatsApp en curso', 'warn');
        return;
    }
    const id = (($('#propBiz') as HTMLSelectElement).value) || waSnap().pb;
    const b = bizById(id);
    if (!b) {
toast('Elige un negocio', 'warn');
        return;
    }
    const waText = (($('#waText') as HTMLTextAreaElement | null)?.value) ?? '';
    if (!waText) {
toast('No hay mensaje de WhatsApp generado', 'warn');
        return;
    }
    if (!b.phone) {
outboxAdd(b, 'WhatsApp sin teléfono', 'WhatsApp', 'Error');
toast('Este negocio no tiene teléfono registrado', 'err');
        return;
    }
    const phone = typeof normalizeWaPhone === 'function' ? normalizeWaPhone(b.phone || '', b.country || '') : String(b.phone).replace(/[^0-9]/g, '');
    if (typeof waBizConfigured === 'function' && waBizConfigured()) {
        const outId: string = outboxAdd(b, 'WhatsApp Cloud API', 'WhatsApp', 'Enviando…', { body: waText, to: '+' + phone, via: 'Cloud API' });
        if (b.stage === 'nuevo' || b.stage === 'contactado')
b.stage = 'propuesta';
noteBizMove(b);
persistDebounced();

        { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
__waSending = true;
        try {
            await sendWhatsAppCloudAPI(phone, waText, {});
outboxUpdate(outId, 'Enviado');
toast('WhatsApp enviado a ' + b.name + ' vía Cloud API');
        }
        catch (e: unknown) {
outboxUpdate(outId, 'Error');
toast('Cloud API: ' + String((e as { message?: unknown } | null | undefined)?.message) + ' · abriendo wa.me', 'warn');

openExternal('https://wa.me/' + phone + '?text=' + encodeURIComponent(waText));
        }
        finally {
__waSending = false;
        }
        return;
    }

openExternal('https://wa.me/' + phone + '?text=' + encodeURIComponent(waText));
outboxAdd(b, 'WhatsApp abierto', 'WhatsApp', 'Abierto', { body: waText, to: '+' + phone, via: 'wa.me' });
    if (b.stage === 'nuevo' || b.stage === 'contactado')
b.stage = 'propuesta';
noteBizMove(b);
persistDebounced();

    { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
    try {
autoScheduleOnProposal(b);
    }
    catch (e) {
safeCatch(e, "wa");
    }
toast('WhatsApp abierto con el mensaje listo para ' + b.name);
}
export function waBizConfigured() {
    const c = waLive();
    
    try {
        if (_sbOn()) return !!((c && c.waPhoneId) && _hasServerKey('whatsapp'));
    } catch { /* */ }
    return !!(c && c.waToken && c.waPhoneId);
}
export function saveWaBizConn() {
    const tok = (($('#connWaToken') as HTMLInputElement | null)?.value || '').trim();
    let sb = false;
    try {
        sb = _sbOn();
    } catch { sb = false; }
    
    if (sb && tok) {
        void _saveServerKey('whatsapp', tok).then(function (r) {
            if (!r.ok) toast('No se guardó: ' + (r.error || 'error'), 'err');
        });
        try {
            const ie = $('#connWaToken') as HTMLInputElement | null;
            if (ie) ie.value = '';
        } catch { /* noop */ }
    }
setConnSlice({
waToken: sb ? '' : tok,
waPhoneId: (($('#connWaPhoneId') as HTMLInputElement | null)?.value || '').trim(),
waBusinessId: (($('#connWaBusinessId') as HTMLInputElement | null)?.value || '').trim(),
waTemplate: (($('#connWaTemplate') as HTMLInputElement | null)?.value || '').trim(),
waApiVersion: (($('#connWaApiVersion') as HTMLInputElement | null)?.value || 'v21.0').trim() || 'v21.0',
    });
persistDebounced();

    if (waBizConfigured())
setAiConnStatus('wa', 'Cloud API lista', 'pill pill-alta');
    else
setAiConnStatus('wa', 'Faltan token o Phone ID', 'pill pill-media');
toast(waBizConfigured() ? 'WhatsApp Business guardado' : 'Guarda token y Phone Number ID', 'warn');
}
export function fillWaBizForm() {
    const { c } = waSnap();
    if (!c)
        return;
    const set = function (id: string, v: unknown) {
        const e = ($(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null);
        if (e)
e.value = (v || '') as string;
    };
set('#connWaToken', c.waToken);
set('#connWaPhoneId', c.waPhoneId);
set('#connWaBusinessId', c.waBusinessId);
set('#connWaTemplate', c.waTemplate);
set('#connWaApiVersion', c.waApiVersion || 'v21.0');

    if (waBizConfigured())
setAiConnStatus('wa', 'Cloud API lista', 'pill pill-alta');
    else
setAiConnStatus('wa', '', '');
}
export async function testWaBizConn() {
saveWaBizConn();
    if (!waBizConfigured()) {
toast('Configura token y Phone Number ID', 'warn');
        return;
    }

    const c = waLive();
    const ver = c.waApiVersion || 'v21.0';

    const id = c.waPhoneId || '';
    
    let sb = false;
    try {
        sb = _sbOn();
    } catch { sb = false; }
    if (sb) {
        try {
            const d = await _provFetch({ provider: 'whatsapp', method: 'GET', path: '/' + ver + '/' + encodeURIComponent(id), query: { fields: 'display_phone_number,verified_name,quality_rating' } });
            const dd = ((d && d.data) || {}) as { verified_name?: unknown; display_phone_number?: unknown };
toast('OK · ' + String(dd.verified_name || 'número') + ' · ' + String(dd.display_phone_number || id || 'Conectado'));
setAiConnStatus('wa', String(dd.display_phone_number || id || 'Conectado'), 'pill pill-alta');
        } catch (e: unknown) {
toast('WA API: ' + String((e as { message?: unknown } | null | undefined)?.message || 'error').slice(0, 180), 'err');
        }
        return;
    }
    const url = 'https://graph.facebook.com/' + ver + '/' + encodeURIComponent(id) + '?fields=display_phone_number,verified_name,quality_rating';
    try {
        const r = await fetchWithTimeout(url, {
headers: {
'Authorization': 'Bearer ' + c.waToken
            }
        });
        const d = await r.json().catch(function () {
            return {};
        });
        if (!r.ok) {
            const msg = (d.error && d.error.message) || ('HTTP ' + r.status);
toast('WA API: ' + String(msg || '').slice(0, 180), 'err');
            return;
        }
        const vName = d.verified_name || 'número';
        const vPhone = d.display_phone_number || id || 'Conectado';
toast('OK · ' + vName + ' · ' + vPhone);
setAiConnStatus('wa', String(vPhone), 'pill pill-alta');
    }
    catch (e: unknown) {
toast('Error de red: ' + String((e as { message?: unknown } | null | undefined)?.message), 'err');
    }
}
export interface WaCloudOpts {
template?: string;
lang?: string;
templateParams?: unknown[];
}
export async function sendWhatsAppCloudAPI(toPhone: string, text: string, opts: WaCloudOpts) {
opts = opts || {};
    if (!waBizConfigured())
        throw new Error('WhatsApp Business no configurado');

    const c = waLive();
    const ver = c.waApiVersion || 'v21.0';

    const phoneId = c.waPhoneId || '';
    const url = 'https://graph.facebook.com/' + ver + '/' + encodeURIComponent(phoneId) + '/messages';
    const body: _WaBody = {
messaging_product: 'whatsapp',
recipient_type: 'individual',
to: String(toPhone)
    };
    if (opts.template || c.waTemplate) {
        const tname = opts.template || c.waTemplate;
body.type = 'template';
body.template = {
name: tname,
language: {
code: opts.lang || 'es'
            }
        };
        if (opts.templateParams && opts.templateParams.length) {
body.template.components = [{
type: 'body',
parameters: opts.templateParams.map(function (p) {
                        return {
type: 'text',
text: String(p)
                        };
                    })
                }];
        }
    }
    else {
body.type = 'text';
body.text = {
preview_url: false,
body: String(text || '').slice(0, 4096)
        };
    }
    
    let sb = false;
    try {
        sb = _sbOn();
    } catch { sb = false; }
    if (sb) {
        const d = await _provFetch({ provider: 'whatsapp', method: 'POST', path: '/' + ver + '/' + encodeURIComponent(phoneId) + '/messages', data: body });
        return (d && d.data) ?? null;
    }
    const r = await fetchWithTimeout(url, {
method: 'POST',
headers: {
'Authorization': 'Bearer ' + c.waToken,
'Content-Type': 'application/json'
        },
body: JSON.stringify(body)
    });
    const d = await r.json().catch(function () {
        return {};
    });
    if (!r.ok) {
        const msg = (d.error && d.error.message) || ('HTTP ' + r.status);
        throw new Error(msg);
    }
    return d;
}

import { registerAct } from '../../lib/events';

import { fetchWithTimeout, safeCatch } from '../../lib/utils';

import { toast, openExternal } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('fillWaBizForm', fillWaBizForm);

registerAct('saveWaBizConn', () => { saveWaBizConn(); });
registerAct('testWaBizConn', () => { void testWaBizConn(); });
