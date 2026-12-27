import { esc } from '../../lib/dom';
export const HELP_SCHEMA_VERSION = 1;
export const HELP_LANG = 'es';

export interface HelpEntry { title: string; body: string; where: string; tags?: string[]; links?: Array<{ label: string; href: string }>; lang?: string; }
export const HELP_CONTENT: Record<string, HelpEntry> = {

'hub.agency': { title: 'MiaLike Agency', body: 'Panel de entrada. Elige el módulo con el que quieres trabajar: Agencia (prospectar, vender, entregar) o Streaming.', where: 'Hub', tags: ['hub'] },
'hub.marketing': { title: 'Marketing panel', body: 'Accede a todos los módulos de prospección, análisis y venta. Radar, CRM, Score, Dossier, Pipeline y más.', where: 'Hub', tags: ['hub'] },
'hub.ai-chat': { title: 'AI Chat', body: 'Chat directo con modelos de IA (Puter, OpenRouter, Anthropic, AWS…). Proyectos, artefactos y skills configurables.', where: 'Hub', tags: ['hub', 'ia'] },
'hub.smm': { title: 'SMM Panel', body: 'Gestión de redes sociales: programar posts, calcular paquetes SMM y conectar con SMSPool / Telegram.', where: 'Hub', tags: ['hub', 'smm'] },

'connections': { title: 'Connections', body: 'Configura las API keys que necesites. El resto puede quedar vacío. Cada sección es independiente.', where: 'Connections', tags: ['config'] },
'conn.inteligencia': { title: 'Inteligencia (IA texto)', body: 'Proveedores de LLM para Chat, Análisis y Webs. Puter.js no requiere key. OpenRouter ofrece 300+ modelos con una sola key.', where: 'Connections · IA texto', tags: ['ia', 'config'] },
'conn.puter': { title: 'Puter.js', body: 'Motor IA gratuito vía puter.com. Sin key, sin coste. Modelos gratuitos disponibles incluyendo Claude y GPT. Requiere cuenta puter.com.', where: 'Connections · Puter', tags: ['ia', 'gratis'] },
'conn.openrouter': { title: 'OpenRouter', body: 'Gateway a 300+ LLMs con una sola key. Modelos :free disponibles. Paga solo lo que usas. Ideal para volumen o acceso a modelos premium.', where: 'Connections · OpenRouter', links: [{ label: 'openrouter.ai', href: 'https://openrouter.ai' }], tags: ['ia'] },
'conn.orcarouter': { title: 'OrcaRouter', body: 'Router de modelos de IA alternativo con precios competitivos. Compatible con formato OpenAI.', where: 'Connections · OrcaRouter', tags: ['ia'] },
'conn.gemini': { title: 'Google AI Studio', body: 'API de Gemini (Google). Requiere key de aistudio.google.com. Modelos: Gemini 1.5/2.0 Flash/Pro.', where: 'Connections · Gemini', links: [{ label: 'aistudio.google.com', href: 'https://aistudio.google.com' }], tags: ['ia'] },
'conn.aws-bedrock': { title: 'AWS Bedrock', body: 'Modelos de Amazon (Claude, Titan, Llama…) via AWS. Requiere Access Key + Secret + región. Más robusto para producción.', where: 'Connections · AWS Bedrock', tags: ['ia', 'aws'] },
'conn.media': { title: 'Media · Foto/Vídeo', body: 'Proveedores de generación de imagen y vídeo con IA: DALL·E, Stable Diffusion, fal.ai, Pollinations (gratis), HuggingFace.', where: 'Connections · Media', tags: ['media', 'config'] },
'conn.pollinations': { title: 'Pollinations', body: 'Generación de imagen gratuita sin key. Calidad inferior a DALL·E pero sin coste. Bueno para mockups rápidos.', where: 'Connections · Pollinations', links: [{ label: 'pollinations.ai', href: 'https://pollinations.ai' }], tags: ['media', 'gratis'] },
'conn.data-radar': { title: 'Data & Radar', body: 'APIs de geolocalización y enriquecimiento de leads. Google Places da los resultados más completos. El resto son fuentes de datos complementarias.', where: 'Connections · Data', tags: ['radar', 'config'] },
'conn.google-places': { title: 'Google Places', body: 'API de negocios de Google Maps. Requiere key con "Places API" activada Y facturación habilitada en el proyecto (sin billing responde 403/429). Da nombre, teléfono, web, reseñas, horarios y coordenadas. El barrido usa todas las categorías sin recorte; ante cuota agotada se detiene y avisa.', where: 'Connections · Google Places', links: [{ label: 'console.cloud.google.com', href: 'https://console.cloud.google.com' }], tags: ['radar', 'datos'] },
'conn.messaging': { title: 'Messaging', body: 'Canales de envío: EmailJS (email sin backend), Telegram Bot (notificaciones), Webhooks (integración custom), WhatsApp Business.', where: 'Connections · Messaging', tags: ['mensajes', 'config'] },
'conn.emailjs': { title: 'EmailJS', body: 'Envía emails directamente desde el navegador sin servidor. Requiere cuenta emailjs.com + Service ID + Template ID + Public Key.', where: 'Connections · EmailJS', links: [{ label: 'emailjs.com', href: 'https://www.emailjs.com' }], tags: ['email'] },
'conn.telegram': { title: 'Telegram Bot', body: 'Notificaciones y mensajes via bot de Telegram. Crea el bot con @BotFather, copia el token y el Chat ID del canal destino.', where: 'Connections · Telegram', tags: ['mensajes'] },
'conn.whatsapp-business': { title: 'WhatsApp Business Cloud', body: 'API oficial de Meta para enviar mensajes WhatsApp. Requiere cuenta Meta Business + Phone Number ID + token permanente.', where: 'Connections · WhatsApp', tags: ['mensajes'] },
'conn.voz': { title: 'Voz · TTS', body: 'Text-to-speech para propuestas en audio. ElevenLabs ofrece voces realistas. Requiere key de elevenlabs.io.', where: 'Connections · Voz', tags: ['voz', 'config'] },
'conn.commerce': { title: 'Commerce', body: 'Conecta tu Shopify o WooCommerce para gestionar productos desde MiaLike. Requiere API key de la tienda.', where: 'Connections · Commerce', tags: ['tienda', 'config'] },
'conn.backup': { title: 'Backup', body: 'Exporta e importa todo el estado de la app (leads, configuración, keys). Guarda el ZIP en lugar seguro antes de cualquier cambio.', where: 'Connections · Backup', tags: ['backup'] },

'panel.agency': { title: 'Agency Panel', body: 'Vista principal de trabajo diario. Sprint activo, métricas de cierre y acceso rápido a CRM, Pipeline y Dossier.', where: 'Agency Panel', tags: ['panel'] },
'panel.sprint': { title: 'Sprint de cierre rápido', body: 'Lista priorizada de los leads más calientes para trabajar hoy. Se alimenta automáticamente de tu Pipeline y Score.', where: 'Agency Panel · Sprint', tags: ['panel', 'crm'] },

'radar': { title: 'Radar', body: 'Busca negocios en cualquier ciudad usando Google Places o OpenStreetMap. Los resultados se guardan en tu cartera para análisis y contacto.', where: 'Radar', tags: ['radar', 'captar'] },
'radar.zone': { title: 'Zona de radar', body: 'Ciudad o área que quieres barrer. Escribe al menos 2 letras o usa Auto-locate. Requiere Google Places conectado para mejores resultados.', where: 'Radar · Zona', tags: ['radar'] },
'radar.depth': { title: 'Profundidad', body: 'Número de negocios a traer por zona (10–50). Más profundidad = más resultados pero más cuota de API consumida.', where: 'Radar · Profundidad', tags: ['radar'] },
'radar.search-tools': { title: 'Herramientas de búsqueda', body: 'Selecciona la fuente: Google Places (más completo, requiere key), OSM/Nominatim (gratis, menos datos), o importación manual CSV.', where: 'Radar · Búsqueda', tags: ['radar', 'datos'] },
'radar.manual-capture': { title: 'Captura manual', body: 'Añade negocios uno a uno con nombre, dirección y sector. Útil para leads que ya conoces y quieres añadir a la cartera.', where: 'Radar · Manual', tags: ['radar'] },

'scanners': { title: 'Opportunity Scanners', body: 'Analiza automáticamente los leads capturados: presencia web, redes sociales, NAP (nombre/dirección/teléfono). Detecta huecos = oportunidades de venta.', where: 'Scanners', tags: ['scanners', 'captar'] },

'portfolio': { title: 'Business Portfolio', body: 'Tu cartera de leads en vista mapa + lista. Filtra por zona, estado, sector. Los pines de colores indican el estado de cada lead.', where: 'Portfolio', tags: ['crm', 'mapa'] },
'portfolio.client-finder': { title: 'Client Finder', body: 'Busca leads en el mapa por nombre, sector o zona. Filtra y selecciona para añadir al CRM o iniciar análisis.', where: 'Portfolio · Client Finder', tags: ['crm'] },

'score': { title: 'Score de leads', body: 'Puntúa cada lead de 0–100 según criterios configurables: reseñas, cercanía, ficha completa, presencia social, demanda. Ayuda a priorizar a quién llamar primero.', where: 'Score', tags: ['score', 'vender'] },
'score.agent': { title: 'Agente multi-modelo', body: 'Usa varios modelos de IA en paralelo para analizar leads. Configura cuántos modelos y qué pesos usar en la puntuación.', where: 'Score · Agente', tags: ['score', 'ia'] },

'dossier': { title: 'Dossier inteligencia', body: 'Expediente completo de cada lead: datos reales de APIs conectadas, huecos detectados (sin web, sin reseñas…) y ángulo de venta recomendado por IA.', where: 'Dossier', tags: ['dossier', 'vender'] },

'ia-models': { title: 'AI Models', body: 'Vista general de todos los proveedores de IA configurados. Activa/desactiva proveedores y configura el enrutado de tareas.', where: 'AI Models', tags: ['ia', 'config'] },
'ia.providers': { title: 'Proveedores y claves', body: 'Lista de todos los proveedores de IA disponibles. Verde = conectado y listo. Rojo = sin key. Configura en Connections.', where: 'AI Models · Proveedores', tags: ['ia'] },
'ia.routing': { title: 'Enrutado de tareas', body: 'Asigna qué modelo de IA se usa para cada tipo de tarea: Chat, Análisis 360, Webs, Propuestas… Cambia el modelo sin tocar el código.', where: 'AI Models · Enrutado', tags: ['ia', 'config'] },
'ia.cost-estimator': { title: 'Estimador de coste', body: 'Calcula el coste aproximado en tokens de tus operaciones según el modelo seleccionado. Solo informativo.', where: 'AI Models · Coste', tags: ['ia'] },

'term.chat': { title: 'AI Chat', body: 'Chat completo con modelos de IA. Soporta proyectos, chats guardados, artefactos (HTML, código) y modo agencia para tareas de ventas.', where: 'AI Chat', tags: ['ia', 'chat'] },
'term.projects': { title: 'Proyectos', body: 'Organiza tus conversaciones por proyecto (Ventas, Web, SMM…). Cada proyecto mantiene contexto propio.', where: 'AI Chat · Proyectos', tags: ['ia'] },
'term.artifacts': { title: 'Artefactos', body: 'El modelo puede generar HTML, código o documentos que se guardan como artefactos. Puedes previsualizar y exportar.', where: 'AI Chat · Artefactos', tags: ['ia'] },

'webs': { title: 'Web Generator', body: 'Genera landing pages y webs completas con IA a partir de los datos del negocio. Incluye diseño, copy y código HTML listo para entregar.', where: 'Webs', tags: ['webs', 'generar'] },
'webs.pro-multi': { title: 'Web PRO Multi-modelos', body: 'Genera la misma web con varios modelos de IA en paralelo y elige la mejor versión. Requiere al menos 2 proveedores conectados.', where: 'Webs · PRO', tags: ['webs', 'ia'] },
'webs.marketing-chat': { title: 'Marketing Chat', body: 'Chatbot de marketing integrado en la web generada. Responde preguntas del cliente potencial usando IA.', where: 'Webs · Chat Marketing', tags: ['webs', 'chat'] },

'agenda': { title: 'Agenda', body: 'Calendario de citas, seguimientos y tareas. Sincroniza con tus leads del CRM. Vista día/semana/mes.', where: 'Agenda', tags: ['agenda'] },
'cuenta': { title: 'Cuenta', body: 'Tu nombre, tu contraseña y tu avatar. El avatar se ve en el chat de equipo.', where: 'Cuenta', tags: ['cuenta'] },

'pipeline': { title: 'Pipeline', body: 'Tablero Kanban de stages de venta con drag & drop. Mueve leads entre etapas (Prospecto → Contactado → Demo → Propuesta → Cerrado) y sigue el avance.', where: 'Pipeline', tags: ['pipeline', 'vender'] },

'crm': { title: 'CRM', body: 'Cartera completa de leads con filtros avanzados, detalle editable y acciones por lead: llamar, enviar propuesta, analizar, añadir al pipeline.', where: 'CRM', tags: ['crm', 'vender'] },

'analisis': { title: 'Análisis 360', body: 'Informe profundo de un negocio: estado por canal, servicios recomendados e informe narrativo generado por IA. Usa datos reales de APIs conectadas.', where: 'Análisis 360', tags: ['analisis', 'dossier'] },

'propuestas': { title: 'Proposals', body: 'Genera propuestas comerciales personalizadas por email, mensaje o audio. Elige idioma, tono y entrega en segundos con IA.', where: 'Propuestas', tags: ['propuestas', 'vender'] },

'servicios': { title: 'Services', body: 'Catálogo de servicios de tu agencia con precios, packs y calculadora de rentabilidad. Define qué vendes y a qué precio.', where: 'Servicios', tags: ['servicios', 'vender'] },

'entrega': { title: 'Client Delivery', body: 'Área de entrega de trabajos al cliente. Sube webs generadas, informes y propuestas. El cliente recibe un enlace limpio.', where: 'Entrega', tags: ['entrega'] },

'campanas': { title: 'Marketing Campaigns', body: 'Planifica y ejecuta campañas de email/mensajería masiva a tus leads. Usa plantillas de IA y segmenta por sector o zona.', where: 'Campañas', tags: ['campanas', 'mensajes'] },

'auto': { title: 'Autopilot', body: 'Automatiza el ciclo de prospección: escanea, puntúa y envía propuestas de forma automática según los criterios que definas.', where: 'Autopilot', tags: ['auto', 'captar'] },

'smm': { title: 'SMM Panel', body: 'Pack de redes sociales: genera posts, programar publicaciones y calcula paquetes SMM para ofrecer a tus clientes.', where: 'SMM', tags: ['smm', 'generar'] },

'taller': { title: 'Taller · Entregable', body: 'Elige qué tipo de entregable quieres generar: landing, propuesta, informe, email… El motor de IA lo construye según el perfil del negocio.', where: 'Taller', tags: ['taller', 'generar'] },

'media': { title: 'AI Media', body: 'Genera fotos, imágenes de producto y vídeos con IA. Úsalos en webs, posts SMM o propuestas. Requiere proveedor de imagen conectado.', where: 'AI Media', tags: ['media', 'generar'] },

'datos': { title: 'Data Sources', body: 'Importa leads desde CSV, Excel o APIs externas. Verifica emails y dominios DNS. Fuente de verdad para el CRM.', where: 'Datos', tags: ['datos', 'radar'] },
'datos.importer': { title: 'Importador unificado', body: 'Sube un CSV con leads (nombre, teléfono, web, sector) y los importa directamente a tu cartera. Compatible con Google Sheets exportado.', where: 'Datos · Importer', tags: ['datos'] },
'datos.dns': { title: 'Verificador DNS', body: 'Comprueba si un dominio tiene registros MX (email activo) y A (web activa). Útil para calificar leads antes de contactar.', where: 'Datos · DNS', tags: ['datos'] },

'osint': { title: 'OSINT', body: 'Herramientas de inteligencia abierta: DNS, IP, certificados, cabeceras HTTP, Wayback Machine, WHOIS. Para investigar negocios antes de contactar.', where: 'OSINT', tags: ['osint', 'datos'] },

'users': { title: 'Users Panel', body: 'Gestión de usuarios del equipo. Admin puede crear/editar/desactivar usuarios comerciales. Roles: Admin, Jefe, Comercial.', where: 'Users', tags: ['usuarios', 'admin'] },

'admin': { title: 'Admin Panel', body: 'Configuración global de la agencia: nombre, features activadas, catálogo de servicios, keys globales y límites por usuario.', where: 'Admin', tags: ['admin', 'config'] },

'smspool': { title: 'SMSPool', body: 'Verificación de números de teléfono via SMS temporal. Útil para registros en plataformas. Requiere cuenta SMSPool.io.', where: 'SMSPool', links: [{ label: 'smspool.net', href: 'https://www.smspool.net' }], tags: ['smspool'] },

'shops': { title: 'Shops', body: 'Crea mini-tiendas y catálogos de servicios para ofrecer a tus clientes. Conecta con Shopify o WooCommerce si ya tienes tienda.', where: 'Shops', tags: ['shops', 'entregar'] },

'webbook': { title: 'Webbook', body: 'Portfolio web con sistema de citas integrado. Muestra tus trabajos al cliente y permite reservar reuniones directamente.', where: 'Webbook', tags: ['webbook', 'entregar'] },

'clientes': { title: 'Client Database', body: 'Base de datos de clientes activos (distinto a leads). Historial de trabajos, facturas y comunicaciones por cliente.', where: 'Clientes', tags: ['clientes', 'crm'] },

'bots': { title: 'AI Bots', body: 'Crea agentes de IA configurables: define su personalidad, skills y a qué modelos pueden acceder. Útil para automatizar respuestas y tareas repetitivas.', where: 'Bots', tags: ['bots', 'ia'] },

'guia': { title: 'Guía completa', body: 'Manual completo de MiaLike: flujo de trabajo, módulos, monetización, fallos comunes y rutina diaria. Léelo antes de empezar.', where: 'Guía', tags: ['guia'] },

'servicio': { title: 'Self-Service', body: 'Portal de autoservicio para que tus clientes pidan presupuestos o accedan a sus entregables sin intermediación.', where: 'Self-Service', tags: ['servicio', 'entregar'] },

'apps': { title: 'Team Apps', body: 'Apps y herramientas internas del equipo. Acceso rápido a utilidades de productividad para comerciales y diseñadores.', where: 'Apps', tags: ['apps'] },

'tools': { title: 'Herramientas', body: 'Registro de todas las herramientas y módulos de MiaLike con estado de conexión, coste y guía rápida. Filtra por categoría.', where: 'Herramientas', tags: ['tools'] },

'guia.antes-de-empezar': { title: 'Antes de empezar', body: 'Entra con tu cuenta del equipo y haz Backup antes de tocar nada. Con servidor, las claves del equipo viven cifradas en el Vault; en modo local solo se recuerdan si marcas «Recordar».', where: 'Guía · Antes de empezar', tags: ['guia', 'fundamental'] },
'guia.mapa-app': { title: 'Mapa de la app', body: 'Hub arriba siempre. 4 zonas: Inteligencia (radar→score), Producción (webs→media), Ventas (pipeline→propuestas), Sistema (connections→admin).', where: 'Guía · Mapa', tags: ['guia'] },
'guia.flujo-dinero': { title: 'Flujo del dinero', body: '1 Buscar (Radar) → 2 Enriquecer (Enrich) → 3 Puntuar (Score ≥70) → 4 Pack (Taller) → 5 Propuesta (1 pág) → 6 Enviar (WA/email) → 7 Pipeline → 8 Cobro.', where: 'Guía · Flujo', tags: ['guia', 'fundamental'] },
'guia.modulos': { title: 'Módulos uno a uno', body: 'Cada módulo es una herramienta con propósito, coste y guía. Filtra por Internas / Captar / Vender / Generar en Herramientas.', where: 'Guía · Módulos', tags: ['guia'] },
'guia.monetiza': { title: 'Monetiza mejor', body: 'Cobra setup + cuota. Usa SMM, Shops y Webbook como packs recurrentes. Calcula margen en SMM y capital en Servicios.', where: 'Guía · Monetiza', tags: ['guia', 'fundamental'] },
'guia.fallos': { title: 'Fallos comunes', body: 'El dock no se mueve: desliza horizontal o gira la rueda sobre él. Si un modelo no responde, revisa Connections y Test.', where: 'Guía · Fallos', tags: ['guia'] },
'guia.glosario': { title: 'Glosario', body: 'N/D = sin dato real (no inventado). Pipeline = Kanban de cierres. Score = priorización por pesos. Enrich = completar teléfono/email/web.', where: 'Guía · Glosario', tags: ['guia'] },
'guia.rutina': { title: 'Rutina diaria', body: '(2 min) Revisa sprint en Panel, responde seguimientos en Clientes DB sin respuesta 3 días, lanza Radar en nueva ciudad, genera 1 propuesta.', where: 'Guía · Rutina', tags: ['guia', 'fundamental'] },

'hub.streaming': { title: 'Streaming', body: 'Panel secundario: Kick, Twitch y YouTube. Gestión de directos y chat integrado. Solo informativo por ahora.', where: 'Hub · Streaming', tags: ['hub'] },
'hub.blockchain': { title: 'Blockchain', body: 'Pagos en cripto y facturación on-chain. En desarrollo — se activará tras Secure. No interfiere con Marketing.', where: 'Hub · Blockchain', tags: ['hub'] },

'fund.radar-gratis': { title: 'Radar gratis vs Places', body: 'Sin Google Places usa OSM/Overpass gratis: menos campos (a menudo sin teléfono/web). Con key Places tienes teléfono, web, horarios y reseñas reales.', where: 'Fundamental · Radar', tags: ['fundamental', 'radar'] },
'fund.scoring': { title: 'Scoring transparente', body: 'Score no inventa: promedia pesos visibles (reseñas, cercanía, ficha, social, demanda). Si dudas, abre Data Sources y verifica cada campo — N/D es mejor que mentir.', where: 'Fundamental · Score', tags: ['fundamental', 'score'] },
'fund.propuesta-idioma': { title: 'Propuesta multi-idioma', body: 'Detecta idioma por país del negocio. El chip en Propuestas indica el idioma que usará la IA. Cambia país del lead si sale mal.', where: 'Fundamental · Propuestas', tags: ['fundamental'] },
'fund.pipeline-cierre': { title: 'Pipeline es cierre', body: 'Kanban real: mueve el lead de Contactado→Reunión→Propuesta→Cierre. Si metes 100+ de golpe, filtra primero por Score ≥70 o se vuelve eterno.', where: 'Fundamental · Pipeline', tags: ['fundamental', 'pipeline'] },
'fund.smm-margen': { title: 'SMM margen', body: 'En SMM el margen lo calculas tú: precio de compra vs venta. Usa la calculadora integrada antes de enviar pack al cliente.', where: 'Fundamental · SMM', tags: ['fundamental', 'smm'] },
'fund.dock': { title: 'Dock horizontal', body: 'El dock móvil no se mueve solo: desliza con el dedo de lado a lado o pasa la rueda del ratón por encima. El degradado en el borde avisa de que hay más iconos.', where: 'Fundamental · Navegación', tags: ['fundamental'] },
'fund.backup': { title: 'Backup antes de tocar', body: 'Exporta el ZIP en Connections → Backup antes de cualquier barrido grande. Si algo se desordena, importas y vuelves al estado anterior.', where: 'Fundamental · Backup', tags: ['fundamental', 'admin'] },
'fund.secure-vs-local': { title: 'Local vs Secure', body: 'Clean local = solo este navegador, sin multi-usuario real. Secure (próximo) guardará en servidor con login real y proxy server-side de keys.', where: 'Fundamental · Sistema', tags: ['fundamental', 'secure'] }
};

export function getHelp(key: string) {
    if (!key)
        return null;
    return HELP_CONTENT[key] || null;
}

export function getHelpAll() {
    return HELP_CONTENT;
}
export interface HelpDotOpts {
small?: boolean;
place?: string;
}
export function helpDotHtml(key: string, opts?: HelpDotOpts) {
    if (!key)
        return '';
    const entry = getHelp(key);

    if (!entry && !HELP_CONTENT[key])
        return '';
    const small = (opts && opts.small) ? ' help-dot--sm' : '';
    const place = (opts && opts.place) ? opts.place : 'bottom';
    const label = entry ? esc(entry.title) : esc(key);
    const k = esc(key);
    return '<button type="button" class="help-dot' + small + '" ' +
'data-act="toggleHelp" data-arg="' + k + '" data-help-key="' + k + '" data-help-place="' + place + '" ' +
'aria-label="Ayuda: ' + label + '" aria-expanded="false">?</button>';
}
