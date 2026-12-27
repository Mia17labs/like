import { useState } from 'react';
import { useView } from '../../store/slices/view';

import { GuiaModules, GuiaFallos } from './misc';
import { GUIA_MODULES, GUIA_FALLOS } from './guia-data';
import { getHelp } from './helpcontent';
import { callHelpToggle } from './help';

function GuiaHelpDot({ hk }: { hk: string }): React.JSX.Element {
  let label = hk;
  try {
    const entry = getHelp(hk as unknown as string) as { title?: unknown } | null;
    if (entry) label = String(entry.title || hk);
  } catch {
    /* noop */
  }
  const open = (el: Element | null, e: unknown): void => {
    if (e && typeof (e as Event).stopPropagation === 'function') (e as Event).stopPropagation();
    callHelpToggle(el, e);
  };
  return (
    <button
      type="button"
      className="help-dot gs-help"
      onClick={(e) => open(e.currentTarget as Element, e)}
      data-act="toggleHelp"
      data-arg={hk}
      data-help-key={hk}
      data-help-place="bottom"
      aria-label={'Ayuda: ' + label}
      aria-expanded="false"
    >
      ?
    </button>
  );
}

export function GuiaView(): React.JSX.Element {
  const view = useView();

  const [openSecs, setOpenSecs] = useState<string[]>(['g0']);
  const isOpen = (id: string) => openSecs.indexOf(id) >= 0;
  const toggleSec = (id: string) => {
setOpenSecs((s) => (s.indexOf(id) >= 0 ? s.filter((x) => x !== id) : s.concat([id])));
  };
  const jumpSec = (id: string) => {
setOpenSecs((s) => (s.indexOf(id) >= 0 ? s : s.concat([id])));
    try {
      const el = document.getElementById(id);
      if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      /* noop */
    }
  };
  return (
    <section className={view === 'guia' ? 'view active' : 'view'} id="view-guia">
<div className="view-head">
<h2>MiaLike · Guía completa <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="guia" data-help-key="guia" aria-label="Ayuda: Guía completa" aria-expanded="false">?</button></h2>
<p>Manual del comercial: qué hace cada módulo, para qué sirve en dinero y cómo usarlo en 3 pasos. Abre solo lo que necesites.</p>
</div>

<div className="guia-chips">
<button type="button" data-arg="g0" onClick={() => jumpSec("g0")}>0 · Empezar</button>
<button type="button" data-arg="g1" onClick={() => jumpSec("g1")}>1 · Mapa</button>
<button type="button" data-arg="g2" onClick={() => jumpSec("g2")}>2 · Dinero</button>
<button type="button" data-arg="g3" onClick={() => jumpSec("g3")}>3 · Módulos</button>
<button type="button" data-arg="g4" onClick={() => jumpSec("g4")}>4 · Monetizar</button>
<button type="button" data-arg="g5" onClick={() => jumpSec("g5")}>5 · Fallos</button>
<button type="button" data-arg="g6" onClick={() => jumpSec("g6")}>6 · Glosario</button>
<button type="button" data-arg="g7" onClick={() => jumpSec("g7")}>7 · Rutina</button>
</div>

<div className={"guia-sec" + (isOpen("g0") ? "" : " is-collapsed")} id="g0">
<div className="guia-sec-h" data-arg="g0">
<span className="gs-num" aria-hidden="true">0</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g0") ? "true" : "false"} aria-controls="g0-body" aria-describedby="g0-sub" onClick={() => toggleSec("g0")}><b>Antes de empezar</b></button><GuiaHelpDot hk="guia.antes-de-empezar" /><em id="g0-sub">3 minutos que evitan sustos</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="g0-body">
<div className="card card-pad">
<ul className="guide-ol">
<li><b>Entra con tu cuenta del equipo</b> (email y contraseña que te dio el admin). Sin servidor configurado, la app usa los usuarios locales de este navegador.</li>
<li><b>Haz un Backup antes de tocar nada</b>: pie del menú lateral → Backup. Se descarga un .json con todo (cartera, claves, chats).</li>
<li><b>Claves API</b>: con servidor, las del equipo viven cifradas en el Vault y este navegador no las guarda; en modo local solo se recuerdan si marcas «Recordar».</li>
<li><b>Qué sale a internet</b>: con sesión, tu cartera se sincroniza con el servidor del equipo; los envíos (email, WhatsApp…) y las APIs externas solo cuando tú los lanzas.</li>
</ul>
</div>
</div>
</div>

<div className={"guia-sec" + (isOpen("g1") ? "" : " is-collapsed")} id="g1">
<div className="guia-sec-h" data-arg="g1">
<span className="gs-num" aria-hidden="true">1</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g1") ? "true" : "false"} aria-controls="g1-body" aria-describedby="g1-sub" onClick={() => toggleSec("g1")}><b>Mapa de la app</b></button><GuiaHelpDot hk="guia.mapa-app" /><em id="g1-sub">el croquis de tontos: dónde está cada cosa</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="g1-body">
<div className="card card-pad">
<p className="dim small u-mt0" >El menú izquierdo son tus herramientas, agrupadas por zonas. El Hub (tarjeta superior) te devuelve siempre al inicio.</p>
<svg viewBox="0 0 940 300" role="img" aria-label="Mapa de módulos MiaLike" className="u-w100-hauto">
<defs><linearGradient id="gmA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3d9bff"/><stop offset="1" stopColor="#5c9aff"/></linearGradient></defs>
<rect x="385" y="20" width="160" height="44" rx="12" fill="rgba(61,155,255,.12)" stroke="#3d9bff"/>
<text x="465" y="47" textAnchor="middle" fill="#dff6ff" fontSize="16" fontWeight="700">HUB · inicio</text>
<g fontSize="12" fill="#bfe6ff">
<rect x="20"  y="100" width="200" height="150" rx="12" fill="rgba(61,155,255,.06)" stroke="rgba(61,155,255,.35)"/>
<text x="120" y="122" textAnchor="middle" fill="#8fd0ff" fontWeight="700">INTELIGENCIA</text>
<text x="120" y="144" textAnchor="middle">Radar · Scanners · Cartera</text>
<text x="120" y="162" textAnchor="middle">Score · Análisis 360</text>
<text x="120" y="180" textAnchor="middle">AI Chat · Modelos · Datos</text>
<line x1="120" y1="100" x2="415" y2="64" stroke="url(#gmA)" strokeWidth="1.5"/>

<rect x="250" y="100" width="200" height="150" rx="12" fill="rgba(92,154,255,.06)" stroke="rgba(92,154,255,.35)"/>
<text x="350" y="122" textAnchor="middle" fill="#b5d1fd" fontWeight="700">PRODUCCIÓN</text>
<text x="350" y="144" textAnchor="middle">Webs · Web citas · Tiendas</text>
<text x="350" y="162" textAnchor="middle">SMM · Taller · Entrega</text>
<text x="350" y="180" textAnchor="middle">Media · Bots</text>
<line x1="350" y1="100" x2="450" y2="64" stroke="url(#gmA)" strokeWidth="1.5"/>

<rect x="480" y="100" width="200" height="150" rx="12" fill="rgba(48,209,88,.06)" stroke="rgba(48,209,88,.35)"/>
<text x="580" y="122" textAnchor="middle" fill="#7deda2" fontWeight="700">VENTAS &amp; CRM</text>
<text x="580" y="144" textAnchor="middle">Panel · Agenda · Pipeline</text>
<text x="580" y="162" textAnchor="middle">Propuestas · Campañas</text>
<text x="580" y="180" textAnchor="middle">Clientes DB</text>
<line x1="580" y1="100" x2="500" y2="64" stroke="url(#gmA)" strokeWidth="1.5"/>

<rect x="710" y="100" width="200" height="150" rx="12" fill="rgba(255,159,10,.06)" stroke="rgba(255,159,10,.35)"/>
<text x="810" y="122" textAnchor="middle" fill="#ffd60a" fontWeight="700">SISTEMA &amp; EQUIPO</text>
<text x="810" y="144" textAnchor="middle">Connections (llaves)</text>
<text x="810" y="162" textAnchor="middle">Usuarios · Admin</text>
<text x="810" y="180" textAnchor="middle">Auto pilot · Apps · Guía</text>
<line x1="810" y1="100" x2="535" y2="64" stroke="url(#gmA)" strokeWidth="1.5"/>
</g>
<text x="465" y="285" textAnchor="middle" fill="var(--tri)" fontSize="11">Todo empieza en Connections (las llaves) y se trabaja en Inteligencia → Producción → Ventas</text>
</svg>
</div>
</div>
</div>

<div className={"guia-sec" + (isOpen("g2") ? "" : " is-collapsed")} id="g2">
<div className="guia-sec-h" data-arg="g2">
<span className="gs-num" aria-hidden="true">2</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g2") ? "true" : "false"} aria-controls="g2-body" aria-describedby="g2-sub" onClick={() => toggleSec("g2")}><b>El flujo del dinero</b></button><GuiaHelpDot hk="guia.flujo-dinero" /><em id="g2-sub">de cero a cobrar, paso a paso</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="g2-body">
<div className="card card-pad">
<svg viewBox="0 0 920 210" role="img" aria-label="Flujo comercial" className="u-w100-hauto">
<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="rgba(255,255,255,.35)"/></marker></defs>
<g fontSize="11.5" fill="#e8f4ff" textAnchor="middle">
<rect x="10"  y="40" width="130" height="70" rx="12" fill="rgba(61,155,255,.08)" stroke="#3d9bff"/><text x="75"  y="68" fontWeight="700">1 · BUSCAR</text><text x="75" y="86" fill="#9fd8ff">Radar / Finder</text>
<rect x="165" y="40" width="130" height="70" rx="12" fill="rgba(61,155,255,.08)" stroke="#3d9bff"/><text x="230" y="68" fontWeight="700">2 · ENRIQUECER</text><text x="230" y="86" fill="#9fd8ff">Enrich / Scanners</text>
<rect x="320" y="40" width="130" height="70" rx="12" fill="rgba(92,154,255,.08)" stroke="#5c9aff"/><text x="385" y="68" fontWeight="700">3 · PUNTUAR</text><text x="385" y="86" fill="#bdd6fd">Score ≥70%</text>
<rect x="475" y="40" width="130" height="70" rx="12" fill="rgba(48,209,88,.08)" stroke="#30d158"/><text x="540" y="68" fontWeight="700">4 · PACK</text><text x="540" y="86" fill="#a5edbb">Taller / Servicios</text>
<rect x="630" y="40" width="130" height="70" rx="12" fill="rgba(255,159,10,.08)" stroke="#ff9f0a"/><text x="695" y="68" fontWeight="700">5 · PROPUESTA</text><text x="695" y="86" fill="#ffd88a">Propuestas IA</text>
<rect x="785" y="40" width="125" height="70" rx="12" fill="rgba(255,69,58,.08)" stroke="#ff453a"/><text x="847" y="68" fontWeight="700">6 · ENVIAR</text><text x="847" y="86" fill="#ffb3ad">WhatsApp / Email</text>
<path d="M140 75 H165 M295 75 H320 M450 75 H475 M605 75 H630 M760 75 H785" stroke="rgba(255,255,255,.35)" strokeWidth="2" markerEnd="url(#arr)"/>
<rect x="330" y="150" width="260" height="44" rx="10" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.18)"/>
<text x="460" y="177" fill="#dff6ff">7 · Seguimiento en Pipeline → 8 · Cobro</text>
</g>
</svg>
<ul className="guide-ol">
<li><b>Buscar</b>: Radar → elige ciudad → Escanear. Aparecen negocios SIN web = oportunidad.</li>
<li><b>Enriquecer</b>: botón Enrich sobre los elegidos → teléfono, email, redes.</li>
<li><b>Puntuar</b>: Score lanza varias IAs reales y devuelve un consenso sobre el dossier del lead.</li>
<li><b>Pack</b>: decide servicio (ver catálogo en §4) y móntalo en el Taller en 5 min.</li>
<li><b>Propuesta</b>: 1 clic → PDF de 1 página con precio real.</li>
<li><b>Enviar</b>: WhatsApp/email directo desde la app con copy generado.</li>
<li><b>Sigue</b>: Pipeline mueve el deal hasta cobro; Cliente DB guarda el histórico.</li>
</ul>
</div>
</div>
</div>

<div className={"guia-sec" + (isOpen("g3") ? "" : " is-collapsed")} id="g3">
<div className="guia-sec-h" data-arg="g3">
<span className="gs-num" aria-hidden="true">3</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g3") ? "true" : "false"} aria-controls="guiaModules" aria-describedby="g3-sub" onClick={() => toggleSec("g3")}><b>Módulos uno a uno</b></button><GuiaHelpDot hk="guia.modulos" /><em id="g3-sub">qué es · en dinero · 3 pasos · cuándo · truco</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="guiaModules"><GuiaModules modules={GUIA_MODULES} open={openSecs} onToggle={toggleSec} /></div>
</div>

<div className={"guia-sec" + (isOpen("g4") ? "" : " is-collapsed")} id="g4">
<div className="guia-sec-h" data-arg="g4">
<span className="gs-num" aria-hidden="true">4</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g4") ? "true" : "false"} aria-controls="g4-body" aria-describedby="g4-sub" onClick={() => toggleSec("g4")}><b>Monetiza mejor</b></button><GuiaHelpDot hk="guia.monetiza" /><em id="g4-sub">packs estrella, precios y estrategia</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="g4-body">
<div className="card card-pad">
<div className="card-title">La escalera perfecta: One-shot → MRR</div>
<table className="tbl u-w100" >
<thead><tr><th>Entrada (romper hielo)</th><th>Precio</th><th>Luego vende (MRR)</th><th>Precio/mes</th></tr></thead>
<tbody>
<tr><td>Tarjeta QR + reseñas Google</td><td><b>79 €</b></td><td>Reputación y Reseñas</td><td>79 €</td></tr>
<tr><td>Horarios y festivos al día</td><td><b>59 €</b></td><td>Guardian local mensual</td><td>159 €</td></tr>
<tr><td>Ficha que vende (GBP)</td><td><b>249 €</b></td><td>Ficha Google Business</td><td>59 €</td></tr>
<tr><td>Sprint reseñas 30 días</td><td><b>149 €</b></td><td>Respuesta reseñas pro</td><td>99 €</td></tr>
<tr><td>Web Esencial</td><td><b>690 €</b></td><td>Mantenimiento y Hosting</td><td>39 €</td></tr>
<tr><td>Web Pro + Reservas</td><td><b>1.190 €</b></td><td>SEO Local</td><td>190 €</td></tr>
</tbody>
</table>
<ul className="guide-ol">
<li><b>Regla de oro</b>: nunca salgas sin vender algo de 79–249 € hoy y deja sembrado el MRR de 39–190 €/mes.</li>
<li><b>Cross-sell natural</b>: foto/vídeo (desde 390 €) después de la ficha; Ads Locales (desde 200 € setup + 350 €/mes) cuando ya tiene web.</li>
<li><b>Arma secreta</b>: Propuestas genera el PDF en 30 s — preséntalo EN el negocio, no por email.</li>
<li><b>Meta sana</b>: 8 packs ficha/semana (Plan sprint del AI Chat te lo organiza).</li>
</ul>
</div>
</div>
</div>

<div className={"guia-sec" + (isOpen("g5") ? "" : " is-collapsed")} id="g5">
<div className="guia-sec-h" data-arg="g5">
<span className="gs-num" aria-hidden="true">5</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g5") ? "true" : "false"} aria-controls="guiaFallos" aria-describedby="g5-sub" onClick={() => toggleSec("g5")}><b>Fallos comunes (y solución)</b></button><GuiaHelpDot hk="guia.fallos" /><em id="g5-sub">síntoma → causa → arreglo</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="guiaFallos"><GuiaFallos fallos={GUIA_FALLOS} open={openSecs} onToggle={toggleSec} /></div>
</div>

<div className={"guia-sec" + (isOpen("g6") ? "" : " is-collapsed")} id="g6">
<div className="guia-sec-h" data-arg="g6">
<span className="gs-num" aria-hidden="true">6</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g6") ? "true" : "false"} aria-controls="g6-body" aria-describedby="g6-sub" onClick={() => toggleSec("g6")}><b>Glosario tonto</b></button><GuiaHelpDot hk="guia.glosario" /><em id="g6-sub">palabras que suenan a tech, traducidas</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="g6-body">
<div className="card card-pad guide-dl">
<div><b>Lead</b><span>Un negocio potencial al que puedes venderle algo.</span></div>
<div><b>GBP</b><span>Ficha de Google Business: lo que ves cuando buscas un sitio en Google Maps.</span></div>
<div><b>NAP</b><span>Nombre, Address (dirección), Phone — deben ser IDÉNTICOS en todos lados.</span></div>
<div><b>MRR</b><span>Dinero recurrente mensual: lo que entra solo cada mes.</span></div>
<div><b>One-shot</b><span>Trabajo de pago único, sin mensualidad.</span></div>
<div><b>Score</b><span>Consenso de varias IAs reales (conectadas) sobre el dossier del lead.</span></div>
<div><b>Pack</b><span>Conjunto de servicios empaquetados con un precio cerrado.</span></div>
<div><b>Backup / Safe / Restore</b><span>Copia total / copia sin claves secretas / restaurar desde archivo.</span></div>
<div><b>API key</b><span>La contraseña de un servicio externo (Google, WhatsApp…). Se guarda en Connections.</span></div>
<div><b>OSM / Overpass</b><span>El «Google Maps gratuito» que usa el Radar si no has puesto clave de Places.</span></div>
</div>
</div>
</div>

<div className={"guia-sec" + (isOpen("g7") ? "" : " is-collapsed")} id="g7">
<div className="guia-sec-h" data-arg="g7">
<span className="gs-num" aria-hidden="true">7</span><span className="gs-t"><button type="button" className="gs-toggle" aria-expanded={isOpen("g7") ? "true" : "false"} aria-controls="g7-body" aria-describedby="g7-sub" onClick={() => toggleSec("g7")}><b>Rutina diaria del comercial</b></button><GuiaHelpDot hk="guia.rutina" /><em id="g7-sub">20 minutos, orden exacto</em></span><span className="gs-chev" aria-hidden="true">▾</span>
</div>
<div className="guia-body" id="g7-body">
<div className="card card-pad">
<ol className="guide-ol">
<li><b>(2 min)</b> Panel → mira briefing y tareas de hoy.</li>
<li><b>(5 min)</b> Radar → escanea UNA zona nueva → Enrich → Score.</li>
<li><b>(5 min)</b> Del Top 10, monta 3 packs en Taller + sus Propuestas.</li>
<li><b>(5 min)</b> Envía por WhatsApp con el copy del AI Chat. Registra en Pipeline.</li>
<li><b>(2 min)</b> Seguimientos pendientes en Clientes DB (filtro «sin respuesta 3 días»).</li>
<li><b>(1 min)</b> Backup. Siempre.</li>
</ol>
</div>
</div>
</div>
</section>
  );
}
