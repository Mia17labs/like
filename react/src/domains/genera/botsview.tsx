const TABS = [
  { tab: 'cfg', label: 'Configuración' },
  { tab: 'auto', label: 'Automatización' },
  { tab: 'test', label: 'Probar' },
  { tab: 'embed', label: 'Publicar' },
];

import { useEffect, useRef, useState } from 'react';

import type { ActName } from '../../lib/actNames';

import { useView } from '../../store/slices/view';

import { useBots } from '../../store/slices/bots';
import { BotsList } from './genera';
import { callHelpToggle } from '../sistema/help';

type BotsTab = 'cfg' | 'auto' | 'test' | 'embed';

export function BotsView(): React.JSX.Element {
  const view = useView();
  const bots = useBots();
  const [q, setQ] = useState('');

  const [btab, setBtab] = useState<BotsTab>('cfg');
  const active = (bots.list || []).find((b) => b && b.id === bots.activeId) || null;

  const akey = (active && active.id) || 'none';
  const aval = (k: string, fb: string): string => {
    const v = active ? (active as Record<string, unknown>)[k] : undefined;
    return v == null ? fb : String(v);
  };

  const [, setTick] = useState(0);

  const callBot = (name: ActName, ...args: unknown[]) => {
    try {
      const f = resolveAct(name);
      if (typeof f === 'function') f(...args);
    } catch {
      /* noop */
    }
setTick((t) => t + 1);
  };
useEffect(() => {
    try {
      if (btab === 'test') botsRenderTest();
    } catch {
      /* noop */
    }
  }, [btab]);

  const testRef = useRef<HTMLDivElement | null>(null);
  const testView = bots.testView;
useEffect(() => {
    try {
      const el = testRef.current;
      if (btab === 'test' && el && testView) el.scrollTop = el.scrollHeight;
    } catch {
      /* noop */
    }
  }, [btab, testView]);
  const needle = q.trim().toLowerCase();
  const items = (bots.list || [])
    .filter((b) => !needle || String(b.name + ' ' + b.sector).toLowerCase().indexOf(needle) >= 0)
    .map((b) => ({ id: String(b.id ?? ''), name: b.name || '', sector: b.sector || '', status: b.status || '', active: b.id === bots.activeId }));
  return (
    <section className={view === 'bots' ? 'view active' : 'view'} id="view-bots">
<div className="bots-shell">
<div className="bots-head">
<div>
<h2>
Bots IA para empresas{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="bots"
data-help-key="bots"
aria-label="Ayuda: Bots IA"
aria-expanded="false"
              >
?
              </button>
</h2>
<p>Crea asistentes que responden FAQs, capturan leads y automatizan procesos. Prueba en vivo y copia el widget.</p>
</div>
<button type="button" className="btn btn-primary" onClick={() => callBot('botsNew')}>
+ Nuevo bot
          </button>
</div>

<div className="bots-layout">
<aside className="bots-list-panel">
<div className="bots-list-head">
<input
type="search"
className="input"
id="botsSearch"
placeholder="Search bot…"
aria-label="Search bot…"
value={q}
onChange={(e) => setQ(e.target.value)}
              />
</div>
<div className="bots-list" id="botsList">
<BotsList list={items} />
</div>
</aside>

<div className="bots-editor" id="botsEditor">
<div className="bots-empty" id="botsEmpty" hidden={!!active}>
<div className="bots-empty-ico">
<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
<rect x="3" y="11" width="18" height="10" rx="2" />
<circle cx="12" cy="5" r="2" />
<path d="M12 7v4" />
</svg>
</div>
<b>Selecciona o crea un bot</b>
<p>Configura personalidad, canales y reglas. Ideal para negocios locales que quieren atender 24/7.</p>
<button type="button" className="btn btn-primary" onClick={() => callBot('botsNew')}>
Crear primer bot
              </button>
</div>

<div id="botsForm" hidden={!active}>
<div className="bots-form-tabs">
{TABS.map((t) => (
                  <button
key={t.tab}
type="button"
className={'bots-tab' + (t.tab === btab ? ' on' : '')}
data-btab={t.tab}
data-arg={t.tab}
onClick={() => setBtab(t.tab as BotsTab)}
                  >
{t.label}
</button>
                ))}
</div>

<div className="bots-pane" id="botsPaneCfg" hidden={btab !== 'cfg'}>
<div className="grid g2">
<div className="prop-field">
<label htmlFor="botName">Nombre del bot</label>
<input
key={akey}
type="text"
className="input"
id="botName"
placeholder="Asistente Clínica Sol"
aria-label="Asistente Clínica Sol"
defaultValue={aval('name', '')}
                    />
</div>
<div className="prop-field">
<label htmlFor="botSector">Sector / negocio</label>
<input
key={akey}
type="text"
className="input"
id="botSector"
placeholder="Clínica dental, restaurante…"
aria-label="Clínica dental, restaurante…"
defaultValue={aval('sector', '')}
                    />
</div>
<div className="prop-field">
<label htmlFor="botLang">Idioma</label>
<select key={akey} className="input" id="botLang" defaultValue={aval('lang', 'es')}>
<option value="es">Español</option>
<option value="it">Italiano</option>
<option value="pt">Portugués</option>
<option value="en">English</option>
</select>
</div>
<div className="prop-field">
<label>Modelo IA</label>
<div id="botModelWrap"></div>
</div>
<div className="prop-field u-gridcol-full">
<label htmlFor="botWelcome">Mensaje de bienvenida</label>
<textarea
key={akey}
className="input"
id="botWelcome"
rows={2}
placeholder="¡Hola! Soy el asistente de… ¿En qué te ayudo?"
aria-label="¡Hola! Soy el asistente de… ¿En qué te ayudo?"
defaultValue={aval('welcome', '')}
                    ></textarea>
</div>
<div className="prop-field u-gridcol-full">
<label htmlFor="botSystem">System prompt / personalidad</label>
<textarea
key={akey}
className="input"
id="botSystem"
rows={5}
placeholder="Eres el asistente virtual de [negocio]. Ayudas a pedir cita, horarios y precios. Sé breve, amable y empuja a dejar teléfono."
aria-label="Eres el asistente virtual de [negocio]. Ayudas a pedir cita, horarios y precios. Sé breve, amable y empuja a dejar teléfono."
defaultValue={aval('system', '')}
                    ></textarea>
</div>
<div className="prop-field">
<label htmlFor="botTone">Tono</label>
<select key={akey} className="input" id="botTone" defaultValue={aval('tone', 'cercano')}>
<option value="cercano">Cercano</option>
<option value="profesional">Profesional</option>
<option value="premium">Premium</option>
<option value="directo">Directo / ventas</option>
</select>
</div>
<div className="prop-field">
<label htmlFor="botStatus">Estado</label>
<select key={akey} className="input" id="botStatus" defaultValue={aval('status', 'draft')}>
<option value="draft">Borrador</option>
<option value="live">Publicado</option>
<option value="paused">Pausado</option>
</select>
</div>
</div>
<div className="bots-form-actions">
<button type="button" className="btn btn-primary" onClick={() => callBot('botsSave')}>
Guardar bot
                  </button>
<button type="button" className="btn" onClick={() => callBot('botsDuplicate')}>
Duplicar
                  </button>
<button type="button" className="btn u-err-tx1" onClick={() => callBot('botsDelete')}>
Eliminar
                  </button>
</div>
</div>

<div className="bots-pane" id="botsPaneAuto" hidden={btab !== 'auto'}>
<div className="card card-pad u-mb12">
<div className="card-title">Reglas de automatización</div>
<div className="card-sub">Si el mensaje del cliente coincide, el bot ejecuta la acción (sin esperar al modelo).</div>
<div id="botRulesList" className="bot-rules">{bots.rulesView ? <BotRules rules={bots.rulesView} /> : null}</div>
<button type="button" className="btn btn-mini" onClick={() => callBot('botsAddRule')}>
+ Add regla
                  </button>
</div>
<div className="grid g2">
<div className="prop-field">
<label htmlFor="botCaptureLead">Capturar lead si deja teléfono</label>
<select key={akey} className="input" id="botCaptureLead" defaultValue={active && active.captureLead === false ? '0' : '1'}>
<option value="1">Sí · crear lead en cartera</option>
<option value="0">No</option>
</select>
</div>
<div className="prop-field">
<label htmlFor="botHours">Horario activo</label>
<select key={akey} className="input" id="botHours" defaultValue={aval('hours', '24')}>
<option value="24">24 / 7</option>
<option value="biz">Solo horario comercial</option>
</select>
</div>
<div className="prop-field u-gridcol-full">
<label htmlFor="botEscalate">Escalado humano (palabras clave)</label>
<input
key={akey}
type="text"
className="input"
id="botEscalate"
placeholder="hablar con persona, reclamación, urgente"
aria-label="hablar con persona, reclamación, urgente"
defaultValue={aval('escalate', '')}
                    />
</div>
<div className="prop-field u-gridcol-full">
<label htmlFor="botFaqs">FAQs rápidas (una por línea: pregunta | respuesta)</label>
<textarea
key={akey}
className="input"
id="botFaqs"
rows={6}
placeholder="horario | L-V 9 a 20&#10;precio limpieza | Desde 49€"
aria-label="horario | L-V 9 a 20&amp;#10;precio limpieza | Desde 49€"
defaultValue={aval('faqs', '')}
                    ></textarea>
</div>
</div>
<div className="bots-form-actions">
<button type="button" className="btn btn-primary" onClick={() => callBot('botsSave')}>
Guardar automatización
                  </button>
</div>
</div>

<div className="bots-pane" id="botsPaneTest" hidden={btab !== 'test'}>
<div className="bot-test-shell">
<div className="bot-test-msgs" id="botTestMsgs" ref={testRef}>{testView ? <BotTest msgs={testView.msgs} welcome={testView.welcome} /> : null}</div>
<div className="bot-test-composer">
<input
type="text"
className="input"
id="botTestInput"
placeholder="Escribe como si fueras el cliente…"
data-enter-act="botsTestSend"
aria-label="Escribe como si fueras el cliente…"
                    />
<button type="button" className="btn btn-primary" onClick={() => callBot('botsTestSend')}>
Enviar
                    </button>
</div>
</div>
<p className="dim small u-mt8">Usa el modelo configurado si hay API; si no, responde con FAQs y reglas locales.</p>
</div>

<div className="bots-pane" id="botsPaneEmbed" hidden={btab !== 'embed'}>
<div className="card card-pad">
<div className="card-title">Widget web</div>
<div className="card-sub">
Pega este código antes de &lt;/body&gt; en la web del cliente. (Demo local: el runtime completo irá
                    con backend.)
                  </div>
<pre className="bot-embed-code" id="botEmbedCode">{active ? botsEmbedCode(active) : ''}</pre>
<button type="button" className="btn btn-mini" onClick={() => callBot('botsCopyEmbed')}>
Copiar código
                  </button>
</div>
<div className="card card-pad u-mt12">
<div className="card-title">Channels</div>
<label className="bot-chan">
<input key={akey} type="checkbox" id="botChanWeb" defaultChecked={!(active && active.channels && active.channels.web === false)} /> Widget web
                  </label>
<label className="bot-chan">
<input key={akey} type="checkbox" id="botChanWa" defaultChecked={!!(active && active.channels && active.channels.wa)} /> WhatsApp (webhook futuro)
                  </label>
<label className="bot-chan">
<input key={akey} type="checkbox" id="botChanTg" defaultChecked={!!(active && active.channels && active.channels.tg)} /> Telegram (bot token futuro)
                  </label>
<div className="bots-form-actions">
<button type="button" className="btn btn-primary" onClick={() => callBot('botsSave')}>
Guardar canales
                    </button>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</section>
  );
}

import { showMpickShell, resolveMpickShell, fillMpickBrandFilters, fillMpickList, modelPickerHtml } from './mpick';

import { registerMpickHandlerData } from './models-run';
import { BotRules, BotTest, type TestMsg } from './genera';

import { syncBotsFromS, setBotsSlice } from '../../store/slices/bots';

import { getBots } from '../../store/slices/bots';
import { botsUidData, botsActiveData, botsNewData, botsSelectData, botsDeleteData, botsDuplicateData, botsApplyFormData, botsSaveData, botsTestSendData } from './bots-run';
import type { BotsEditable } from './bots-run';

export function botsEnsure() {
syncBotsFromS();
}
export function botsUid() {
    return botsUidData();
}
export function botsActive() {
    return botsActiveData();
}
export function botsNew() {
botsNewData();
}
export function botsSelect(id?: unknown) {
botsSelectData(id as string);
}
export function botsDelete() {
    const b = botsActive();
    if (!b)
        return;
    if (!confirm('¿Eliminar «' + b.name + '»?'))
        return;
botsDeleteData();
}
export function botsDuplicate() {
botsDuplicateData();
}

export function readBotsFields() {
    const rules: { id: number; trigger: string; action: string; value: string }[] = [];
$$('#botRulesList .bot-rule').forEach(function (row: Element, i: number) {
        const t = row.querySelector<HTMLInputElement>('[data-r=trigger]');
        const a = row.querySelector<HTMLInputElement>('[data-r=action]');
        const v = row.querySelector<HTMLInputElement>('[data-r=value]');
        if (t && t.value.trim())
rules.push({ id: i + 1, trigger: t.value.trim(), action: (a && a.value) || 'reply', value: (v && v.value) || '' });
    });
    const mw = $('#botModelWrap');
    const mp = mw && (mw.querySelector('.mpick') as HTMLElement | null);
    return {
name: (($('#botName') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
sector: (($('#botSector') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
lang: (($('#botLang') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
welcome: (($('#botWelcome') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
system: (($('#botSystem') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
tone: (($('#botTone') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
status: (($('#botStatus') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
captureLead: ((($('#botCaptureLead') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) === '1'),
hours: (($('#botHours') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
escalate: (($('#botEscalate') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
faqs: (($('#botFaqs') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || undefined,
channels: {
web: !!(($('#botChanWeb') as HTMLInputElement | null)?.checked),
wa: !!(($('#botChanWa') as HTMLInputElement | null)?.checked),
tg: !!(($('#botChanTg') as HTMLInputElement | null)?.checked)
        },
model: (mp && mp.dataset.value) || undefined,
rules: rules
    };
}
export function botsReadForm(b: BotsEditable | null) {
    if (!b)
        return;
botsApplyFormData(b, readBotsFields());
}

export function botsSave() {
botsSaveData(readBotsFields());
}
export function botsTab(_name?: string, _btn?: string) {
    /* */
}
export function botsAddRule() {

syncBotsFromS();
    const cur = getBots().rulesView || [];
setBotsSlice({ rulesView: [...cur, { id: cur.length + 1, trigger: '', action: 'reply', value: '' }] });
}
export function botsFillForm(b: BotsEditable | null) {
    if (!b)
        return;

setBotsSlice({ rulesView: b.rules ? [...b.rules] : [] });
    const wrap = $('#botModelWrap');
    if (wrap && typeof modelPickerHtml === 'function') {
showMpickShell(wrap, resolveMpickShell('botModel', b.model || 'puter-auto', true, {
compact: true
        }));
registerMpickHandlerData('botModel', function (id: string) {
            const bot = botsActive();
            if (bot) {
bot.model = id;
persistDebounced();
            }
        });
        try {
            const root = wrap.querySelector('.mpick') as HTMLElement | null;
            if (root) {
fillMpickBrandFilters(root);
fillMpickList(root, '');
            }
        }
        catch (e) {
safeCatch(e, "bots");
        }
    }

}

export function botsEmbedCode(b: { id?: string | number | null; name?: string | null }): string {
    if (!b) return '';
    return '<!-- MiaLike Bot: ' + b.name + ' -->\n<script>\nwindow.MIALIKE_BOT={id:"' + b.id + '",name:' + JSON.stringify(b.name) + '};\n</script>\n<div id="mialike-bot"></div>\n<script src="https://cdn.mialike.os/widget.js" defer></script>';
}
export function botsCopyEmbed() {
    const el = $('#botEmbedCode');
    if (!el)
        return;
    const t = el.textContent || '';
    copyText(t).then(function () {
toast('Code copiado');
        }).catch(function () {
toast('Copia manual del bloque', 'warn');
        });
}

export async function botsTestSend() {
    const b = botsActive();
    if (!b)
        return;
    const inp = $('#botTestInput') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    const text = (inp && inp.value || '').trim();
    if (!text)
        return;
    if (inp)
inp.value = '';
    await botsTestSendData(text);
}
export function botsRenderTest() {

    const b = botsActive();
    let msgs: TestMsg[] = [];
    try {
syncBotsFromS();
msgs = (getBots() || {}).testMsgs || [];
    } catch { /* noop */ }
    if (!msgs.length && b) {
setBotsSlice({ testView: { msgs: [], welcome: b.welcome || 'Hola' } });
    }
    else {
setBotsSlice({ testView: { msgs: [...msgs], welcome: null } });
    }
}

export function renderBotsList() {
botsEnsure();
}
export function renderBots() {
botsEnsure();
    const b = botsActive();
    if (!b)
        return;
botsFillForm(b);
}
export {};

publishHarness({ botsNew, botsTestSend });

import { registerAct, resolveAct } from '../../lib/events';

import { publishHarness } from '../../core/harness';

import { safeCatch } from '../../lib/utils';

import { toast, $, $$, copyText } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('botsSelect', botsSelect);

registerAct('botsNew', () => { botsNew(); });
registerAct('botsDelete', () => { botsDelete(); });
registerAct('botsDuplicate', () => { botsDuplicate(); });
registerAct('botsSave', () => { botsSave(); });
registerAct('botsAddRule', () => { botsAddRule(); });
registerAct('botsCopyEmbed', () => { botsCopyEmbed(); });
registerAct('botsTestSend', () => { void botsTestSend(); });

registerAct('renderBots', () => { renderBots(); });

registerAct('renderBotsList', () => { renderBotsList(); });
registerAct('botsRenderTest', () => { botsRenderTest(); });
