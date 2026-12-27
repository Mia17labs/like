import { getAws, syncAwsFromS } from '../../store/slices/aws';
import { getSmspool, syncSmspoolFromS } from '../../store/slices/smspool';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getAiKeys, syncAiKeysFromS } from '../../store/slices/aiKeys';

import { getPuter } from '../../lib/puter-sdk';
function toolSnap(): { aw: Record<string, unknown>; sp: Record<string, unknown>; c: Record<string, unknown>; k: Record<string, unknown> } {
    let aw: Record<string, unknown> = {}, sp: Record<string, unknown> = {}, c: Record<string, unknown> = {}, k: Record<string, unknown> = {};
    try { syncAwsFromS(); aw = (getAws() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    try { syncSmspoolFromS(); sp = (getSmspool() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    try { syncConnFromS(); c = (getConn() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    try { syncAiKeysFromS(); k = (getAiKeys() as unknown as Record<string, unknown>) || {}; } catch { /* noop */ }
    return { aw, sp, c, k };
}

export const TOOLS_META = [

    { id: 'puter', name: 'Puter', cat: 'IA texto', purpose: ['generar'], cost: 'Freemium', keyId: 'puterEnabled', connType: 'flag', connectId: 'puter', mods: ['AI Chat', 'IA', 'Taller', 'Análisis 360'], what: 'Pasarela de IA sin key propia para chat, análisis y generación de textos.', how: 'Activa el toggle Puter en Conexiones · 1·Inteligencia e inicia sesión en la ventana Puter.' },
    { id: 'openrouter', name: 'OpenRouter', cat: 'IA texto', purpose: ['generar'], cost: 'Freemium', keyId: 'openrouter', connType: 'key', connectId: 'openrouter', mods: ['AI Chat', 'IA', 'Webs'], what: 'Cientos de modelos de texto con una sola key, con modelos free.', how: 'Crea la key en openrouter.ai/keys y guárdala en su tarjeta de Conexiones.' },
    { id: 'orcarouter', name: 'OrcaRouter', cat: 'IA texto', purpose: ['generar'], cost: 'Freemium', keyId: 'orcarouter', connType: 'key', connectId: 'orcarouter', mods: ['AI Chat', 'IA'], what: 'Router de LLMs alternativo con catálogo free y pagado.', how: 'Guarda tu API key en la tarjeta OrcaRouter de Conexiones.' },
    { id: 'gemini', name: 'Google AI (Gemini)', cat: 'IA texto', purpose: ['generar', 'competencia'], cost: 'Freemium', keyId: 'gemini', connType: 'key', connectId: 'gemini', mods: ['AI Chat', 'IA', 'Media', 'Análisis 360'], what: 'Modelos Gemini multimodales y grounding con Google Search citado.', how: 'Key de aistudio.google.com/apikey (no es la key de Places). Pégala en Conexiones.' },
    { id: 'anthropic', name: 'Anthropic (Claude)', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'anthropic', connType: 'key', connectId: 'anthropic', mods: ['IA', 'AI Chat'], what: 'Modelos Claude para análisis largo y redacción.', how: 'Consola Anthropic → API Keys. Paga por uso.' },
    { id: 'openai', name: 'OpenAI', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'openai', connType: 'key', connectId: 'openai', mods: ['IA', 'Media TTS'], what: 'GPT para texto y voz (TTS).', how: 'platform.openai.com/api-keys.' },
    { id: 'deepseek', name: 'DeepSeek', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'deepseek', connType: 'key', connectId: 'deepseek', mods: ['IA'], what: 'Modelos V4/R1 económicos para razonamiento y chat.', how: 'platform.deepseek.com → API keys.' },
    { id: 'xai', name: 'xAI (Grok)', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'xai', connType: 'key', connectId: 'xai', mods: ['IA'], what: 'Modelos Grok con ACLs configurables en consola.', how: 'console.x.ai → API Keys; activa endpoint/model ACLs.' },
    { id: 'mistral', name: 'Mistral', cat: 'IA texto', purpose: ['generar'], cost: 'Freemium', keyId: 'mistral', connType: 'key', connectId: 'mistral', mods: ['IA'], what: 'Modelos Mistral con capa europea.', how: 'console.mistral.ai → API keys.' },
    { id: 'cohere', name: 'Cohere', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'cohere', connType: 'key', connectId: 'cohere', mods: ['IA'], what: 'Command para RAG y chat empresarial.', how: 'dashboard.cohere.com → API keys.' },
    { id: 'qwen', name: 'Qwen (DashScope)', cat: 'IA texto', purpose: ['generar'], cost: 'Freemium', keyId: 'qwen', connType: 'key', connectId: 'qwen', mods: ['IA', 'AI Chat'], what: 'Familia Qwen vía modo compatible OpenAI.', how: 'API key de DashScope en Conexiones · Qwen.' },
    { id: 'meta', name: 'Meta / Llama', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'meta', connType: 'key', connectId: 'meta', mods: ['IA'], what: 'Llama vía proveedores compatibles OpenAI.', how: 'Usa la key del proveedor que sirva Llama y pégala en su tarjeta.' },
    { id: 'perplexity', name: 'Perplexity', cat: 'IA texto', purpose: ['competencia', 'generar'], cost: 'PPU', keyId: 'perplexity', connType: 'key', connectId: 'perplexity', mods: ['IA'], what: 'Respuestas con búsqueda web incorporada.', how: 'perplexity.ai/settings/api.' },
    { id: 'together', name: 'Together', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: 'together', connType: 'key', connectId: 'together', mods: ['IA'], what: 'Catálogo open-source servido a escala.', how: 'api.together.xyz → API keys.' },
    { id: 'bedrock', name: 'AWS Bedrock', cat: 'IA texto', purpose: ['generar'], cost: 'PPU', keyId: '__aws', connType: 'aws', connectId: 'aws', mods: ['IA'], what: 'Modelos fundacionales en tu cuenta AWS.', how: 'Conexiones · AWS: access/secret key + región con Bedrock habilitado.' },
    { id: 'opencodego', name: 'OpenCode Go', cat: 'IA texto', purpose: ['generar'], cost: 'Suscripción Go', keyId: 'opencodego', connType: 'key', connectId: 'opencodego', mods: ['IA', 'AI Chat'], what: 'Modelos del plan Go de OpenCode vía API compatible OpenAI.', how: 'Key de opencode.ai con plan Go en Conexiones · Otros → OpenCode Go.' },
    { id: 'opencode-agent', name: 'OpenCode (agente local)', cat: 'IA texto', purpose: ['generar'], cost: 'Gratis', keyId: 'opencodeOn', connType: 'flag', connectId: 'opencode', mods: ['AI Chat'], what: 'Agente open-source local (`opencode serve` :4096) con herramientas.', how: 'Arranca `opencode serve` en tu equipo y activa el toggle en Conexiones.' },

    { id: 'huggingface', name: 'HuggingFace', cat: 'IA media', purpose: ['generar'], cost: 'Freemium', keyId: 'huggingface', connType: 'key', connectId: 'huggingface', mods: ['Media'], what: 'Modelos de imagen generales.', how: 'hf.co/settings/tokens.' },
    { id: 'stability', name: 'Stability AI', cat: 'IA media', purpose: ['generar'], cost: 'PPU', keyId: 'stability', connType: 'key', connectId: 'stability', mods: ['Media'], what: 'SDXL para creatividades publicitarias.', how: 'platform.stability.ai → API keys.' },
    { id: 'fal', name: 'fal.ai', cat: 'IA media', purpose: ['generar'], cost: 'PPU', keyId: 'fal', connType: 'key', connectId: 'fal', mods: ['Media'], what: 'Difusión rápida (Flux) para banners y fotos.', how: 'fal.ai/dashboard → keys.' },
    { id: 'elevenlabs', name: 'ElevenLabs', cat: 'IA media', purpose: ['generar'], cost: 'Freemium', keyId: 'elevenKey', connType: 'key', connectId: 'elevenlabs', mods: ['Media', 'Voz'], what: 'Voz realista para vídeos y spots locales.', how: 'elevenlabs.io → Profile → API key.' },
    { id: 'openai-tts', name: 'OpenAI TTS', cat: 'IA media', purpose: ['generar'], cost: 'PPU', keyId: 'openaiTtsKey', connType: 'key', connectId: 'voice', mods: ['Media', 'Voz'], what: 'Locuciones automáticas para reels.', how: 'Reutiliza tu key OpenAI en Conexiones · Voz.' },
    { id: 'pollinations', name: 'Pollinations', cat: 'IA media', purpose: ['generar'], cost: 'Gratis', keyId: 'pollinationsEnabled', connType: 'flag', connectId: 'pollinations', mods: ['Media'], what: 'Imagen gratuita sin key para prototipos visuales.', how: 'Toggle Pollinations en Conexiones · Media.' },

    { id: 'places', name: 'Google Places (New)', cat: 'Datos negocio', purpose: ['captar', 'competencia'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['Radar', 'Enriquecer', 'CRM'], what: 'Text/Nearby Search, Details, fotos y reseñas reales de Maps.', how: 'Google Cloud → Places API → key (misma para toda la familia Google). Restricción por referrer recomendada.' },
    { id: 'geocoding', name: 'Geocoding API', cat: 'Datos negocio', purpose: ['captar'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['Radar', 'Manual capture'], what: 'Coordenadas exactas de zonas y direcciones (fallback aditivo del Radar).', how: 'Habilita Geocoding API en el mismo proyecto Google y usa la misma key.' },
    { id: 'addrval', name: 'Address Validation', cat: 'Datos negocio', purpose: ['enriquecer'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['CRM', 'Dossier', 'Propuestas'], what: 'Valida direcciones completas/inferidas al crear leads.', how: 'Habilita Address Validation API en tu proyecto Google (misma key).' },
    { id: 'places-aggregate', name: 'Places Aggregate', cat: 'Datos negocio', purpose: ['competencia'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['Radar', 'Análisis 360', 'Dossier'], what: 'Presión competitiva: densidad real de negocios por tipo/rating/precio en un área.', how: 'Habilita Places Aggregate Insights (areainsights) en tu proyecto Google.' },
    { id: 'streetview', name: 'Street View Static', cat: 'Datos negocio', purpose: ['vender'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['CRM', 'Dossier', 'Webs'], what: 'Foto real de fachada para fichas y propuestas.', how: 'Habilita Street View Static API (misma key).' },
    { id: 'pagespeed', name: 'PageSpeed Insights', cat: 'Datos negocio', purpose: ['vender', 'competencia'], cost: 'Gratis', keyId: 'google', connType: 'key', connectId: 'google', mods: ['Dossier', 'Análisis 360'], what: 'Score/LCP real de su web: argumento de venta directo.', how: 'Sin key extra; se usa en el enriquecimiento cuando el lead tiene web.' },
    { id: 'custom-search', name: 'Custom Search JSON', cat: 'Datos negocio', purpose: ['competencia'], cost: 'Freemium', keyId: 'csKey', connType: 'key2', connectId: 'google', mods: ['Dossier'], what: 'Huella web del negocio fuera de Maps (presencia, menciones).', how: 'API key + cx del motor en Programable Search. Campos opcionales de la tarjeta Google.' },
    { id: 'vision', name: 'Cloud Vision', cat: 'Datos negocio', purpose: ['enriquecer'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['Dossier', 'Marca'], what: 'LOGO/TEXT detection sobre la foto subida o de fachada.', how: 'Habilita Cloud Vision API en tu proyecto (misma key).' },
    { id: 'youtube', name: 'YouTube Data', cat: 'Datos negocio', purpose: ['competencia', 'vender'], cost: 'Freemium', keyId: 'google', connType: 'key', connectId: 'google', mods: ['Análisis 360', 'Dossier'], what: 'Canal del negocio: subs, vídeos y actividad → señal pack vídeo.', how: 'Habilita YouTube Data API v3 en el proyecto Google (misma key).' },
    { id: 'nominatim', name: 'Nominatim / OSM', cat: 'Datos negocio', purpose: ['captar'], cost: 'Gratis', keyId: 'geoNominatim', connType: 'flag', connectId: null, mods: ['Radar', 'Mapa'], what: 'Geocoding y POIs libres como respaldo sin key.', how: 'Nada que conectar; sujeto a CORS del navegador y fair-use de OSM.' },
    { id: 'open-meteo', name: 'Open-Meteo', cat: 'Datos negocio', purpose: [], cost: 'Gratis', keyId: 'geoOpenMeteo', connType: 'flag', connectId: null, mods: ['Agenda'], what: 'Meteorología para planificar rutas comerciales.', how: 'Sin key. Toggle geo en Conexiones.' },
    { id: 'azuremaps', name: 'Azure Maps', cat: 'Datos negocio', purpose: ['captar'], cost: 'Freemium', keyId: 'azuremaps', connType: 'key', connectId: 'azuremaps', mods: ['Radar'], what: 'Search POI aditivo en la cadena de fallback del Radar.', how: 'Azure Portal → Azure Maps → subscription-key. Pégala en Conexiones · 3·Datos.' },

    { id: 'openmart', name: 'Openmart', cat: 'Enriquecimiento', purpose: ['enriquecer'], cost: 'PPU', keyId: 'openmart', connType: 'key', connectId: 'openmart', mods: ['CRM', 'Radar'], what: 'Por place_id: email, teléfono y decisor verificados (Main Street).', how: 'X-API-Key de api.openmart.ai en Conexiones · 3·Datos.' },
    { id: 'outscraper', name: 'Outscraper', cat: 'Enriquecimiento', purpose: ['captar'], cost: 'PPU', keyId: 'outscraper', connType: 'key', connectId: 'outscraper', mods: ['Radar'], what: 'Listas de Google Maps por ciudad/nicho a escala (pay-per-use).', how: 'X-API-KEY de outscraper.com en Conexiones · 3·Datos.' },
    { id: 'yelp', name: 'Yelp Fusion', cat: 'Enriquecimiento', purpose: ['competencia'], cost: 'Freemium', keyId: 'yelp', connType: 'key', connectId: 'yelp', mods: ['Biz-intel', 'Dossier'], what: 'Reputación local y texto de reseñas para el Dossier.', how: 'yelp.com/developers → App con API key.' },
    { id: 'foursquare', name: 'Foursquare Places', cat: 'Enriquecimiento', purpose: ['captar'], cost: 'Freemium', keyId: 'foursquare', connType: 'key', connectId: 'foursquare', mods: ['Radar', 'Biz-intel'], what: 'POI discovery como fuente alternativa del Radar.', how: 'location.foursquare.com → developer key.' },
    { id: 'hunter', name: 'Hunter.io', cat: 'Enriquecimiento', purpose: ['enriquecer'], cost: 'Freemium', keyId: 'hunter', connType: 'key', connectId: 'hunter', mods: ['Email finder', 'CRM'], what: 'Emails corporativos por dominio.', how: 'hunter.io/api-keys.' },
    { id: 'anymail', name: 'AnyMail Finder', cat: 'Enriquecimiento', purpose: ['enriquecer'], cost: 'PPU', keyId: 'anymail', connType: 'key', connectId: 'anymail', mods: ['Email finder'], what: 'Email verificado por persona + dominio.', how: 'anymailfinder.com → API docs.' },
    { id: 'apollo', name: 'Apollo.io', cat: 'Enriquecimiento', purpose: ['enriquecer'], cost: 'Freemium', keyId: 'apollo', connType: 'key', connectId: 'apollo', mods: ['Radar tools', 'CRM'], what: 'Organización + contactos B2B (decisores).', how: 'app.apollo.io → Settings → API.' },
    { id: 'clearbit', name: 'Clearbit', cat: 'Enriquecimiento', purpose: ['enriquecer'], cost: 'PPU', keyId: 'clearbit', connType: 'key', connectId: 'clearbit', mods: ['Radar tools'], what: 'Company enrichment por dominio.', how: 'dashboard.clearbit.com.' },
    { id: 'builtwith', name: 'BuiltWith', cat: 'Enriquecimiento', purpose: ['competencia'], cost: 'Suscripción', keyId: 'builtwith', connType: 'key', connectId: 'builtwith', mods: ['Radar tools'], what: 'Stack tecnológico del dominio objetivo.', how: 'api.builtwith.com → clave de cuenta.' },
    { id: 'wappalyzer', name: 'Wappalyzer', cat: 'Enriquecimiento', purpose: ['competencia'], cost: 'Suscripción', keyId: 'wappalyzer', connType: 'key', connectId: 'wappalyzer', mods: ['Radar tools'], what: 'Technologies lookup (alternativa BuiltWith).', how: 'wappalyzer.com/api → x-api-key.' },
    { id: 'iplogger', name: 'IPLogger', cat: 'Enriquecimiento', purpose: ['enriquecer'], cost: 'Freemium', keyId: 'iplogger', connType: 'key', connectId: 'iplogger', mods: ['Osint'], what: 'Apertura de links y geolocalización de interacción.', how: 'iplogger.org → Account → API (admin only).' },
    { id: 'brandfetch', name: 'Brandfetch', cat: 'Enriquecimiento', purpose: ['generar'], cost: 'Freemium', keyId: 'brandfetch', connType: 'key', connectId: 'brandfetch', mods: ['Webs', 'Marca'], what: 'Logo, colores y fuentes del dominio para webs/proposals.', how: 'developers.brandfetch.com → client/key.' },

    { id: 'whatsapp', name: 'WhatsApp Cloud API', cat: 'Mensajería/comercio', purpose: ['enviar'], cost: 'Freemium', keyId: 'waUrl', connType: 'url', connectId: null, mods: ['Messaging', 'Pipeline', 'Bots'], what: 'Envío real de plantillas WA desde tu número Meta.', how: 'Meta for Developers → WhatsApp → webhook/URL de envío en Conexiones · Messaging.' },
    { id: 'telegram', name: 'Telegram Bot', cat: 'Mensajería/comercio', purpose: ['enviar'], cost: 'Gratis', keyId: 'tgBotToken', connType: 'key', connectId: null, mods: ['Messaging', 'Bots'], what: 'Bot gratuito para avisos, leads y team chat.', how: '@BotFather → token → Conexiones · Messaging.' },
    { id: 'emailjs', name: 'EmailJS', cat: 'Mensajería/comercio', purpose: ['enviar'], cost: 'Freemium', keyId: 'emailJsKey', connType: 'key3', connectId: 'emailjs', mods: ['Messaging', 'Pipeline'], what: 'Email real desde el navegador sin backend.', how: 'emailjs.com → Public Key + Service ID + Template ID.' },
    { id: 'smspool', name: 'SMSPool', cat: 'Mensajería/comercio', purpose: ['enviar'], cost: 'PPU', keyId: '__smspool', connType: 'smspool', connectId: 'smspool', mods: ['SMS'], what: 'SMS pay-per-use para mercados sin WhatsApp dominante.', how: 'smspool.net → API key en la vista SMS.' },
    { id: 'shopify', name: 'Shopify', cat: 'Mensajería/comercio', purpose: ['vender'], cost: 'Suscripción', keyId: 'shopifyToken', connType: 'key2', connectId: 'shopify', mods: ['Shops'], what: 'Tienda nativa: productos y pedidos del cliente.', how: 'Admin Shopify → Apps → custom app token.' },
    { id: 'woo', name: 'WooCommerce', cat: 'Mensajería/comercio', purpose: ['vender'], cost: 'Gratis', keyId: 'wooKey', connType: 'key3', connectId: 'woo', mods: ['Shops'], what: 'E-commerce WordPress self-hosted del cliente.', how: 'URL + consumer key + secret con permisos read/write.' },

    { id: 'radar', name: 'Radar', cat: 'Internas', purpose: ['captar'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Radar'], what: 'Barrido territorial multi-fuente con cadena de fallback.', how: 'Integrada: configura sus fuentes (Places/Azure/Openmart…) en Conexiones.' },
    { id: 'scanners', name: 'Scanners', cat: 'Internas', purpose: ['captar', 'competencia'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Scanners'], what: 'GBP/NAP/social scanners sobre los leads capturados.', how: 'Integrada.' },
    { id: 'score', name: 'Score', cat: 'Internas', purpose: ['vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Score'], what: 'Prioriza la cartera con pesos transparentes y datos observables.', how: 'Integrada: ajusta pesos en Score.' },
    { id: 'analisis360', name: 'Análisis 360', cat: 'Internas', purpose: ['competencia', 'vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Análisis 360'], what: 'Diagnóstico multi-señal + informe IA con grounding opcional.', how: 'Integrada: elige modelo y lanza sobre un lead.' },
    { id: 'dossier', name: 'Dossier inteligencia', cat: 'Internas', purpose: ['vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Dossier'], what: 'Expediente con fuentes reales, huecos detectados y ángulo de venta.', how: 'Integrada: botón Dossier en CRM/360.' },
    { id: 'webs', name: 'Webs', cat: 'Internas', purpose: ['generar'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Webs'], what: 'Generación de landing/web con IA + skills.', how: 'Integrada: requiere algún proveedor IA conectado.' },
    { id: 'webbook', name: 'Webbook', cat: 'Internas', purpose: ['vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Webbook'], what: 'Portfolio web-libro de tus trabajos para mostrar al cliente.', how: 'Integrada.' },
    { id: 'shops', name: 'Shops', cat: 'Internas', purpose: ['vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Shops'], what: 'Mini-shops y catálogos para clientes de servicios.', how: 'Integrada; Shopify/Woo amplían a tienda real.' },
    { id: 'smm', name: 'SMM', cat: 'Internas', purpose: ['generar', 'enviar'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['SMM'], what: 'Pack de redes sociales: posts programados y copy.', how: 'Integrada.' },
    { id: 'bots', name: 'Bots', cat: 'Internas', purpose: ['captar', 'enviar'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Bots'], what: 'Bots de captura de leads por Telegram/WA.', how: 'Integrada: necesita Bot Token de Telegram para operar.' },
    { id: 'auto', name: 'Auto', cat: 'Internas', purpose: ['captar', 'enviar'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Auto'], what: 'Piloto automático: escanea, genera proto y contacta en ciclos.', how: 'Integrada: configúralo en la vista Auto.' },
    { id: 'pipeline', name: 'Pipeline', cat: 'Internas', purpose: ['vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['Pipeline'], what: 'Kanban de stages con drag & drop y contadores.', how: 'Integrada.' },
    { id: 'crm', name: 'CRM', cat: 'Internas', purpose: ['vender'], cost: 'Gratis', keyId: null, connType: 'none', connectId: null, mods: ['CRM'], what: 'Cartera con filtros, detalle editable y acciones por lead.', how: 'Integrada.' }
];
export interface ToolMetaRow {
id?: string;
keyId?: string | null;
connType?: string | null;
}
export function toolState(t: ToolMetaRow) {
    if (!t.keyId)
        return 'N/D';
    const { aw, sp, c, k } = toolSnap();
    if (t.connType === 'aws')
        return (aw && aw.accessKey && aw.secretKey) ? 'Conectada' : 'Sin clave';
    if (t.connType === 'smspool')
        return (sp && sp.key) ? 'Conectada' : 'Sin clave';
    if (t.id === 'puter') {

        const p = getPuter();
        const puterOk = (c && c.puterEnabled === true) && (typeof p !== 'undefined') && p && p.ai;
        return puterOk ? 'Conectada' : 'Sin clave';
    }
    if (t.connType === 'flag') {
        return (c && c[t.keyId] === true) ? 'Conectada' : 'Sin clave';
    }
    const v = String((c && c[t.keyId]) || (k && k[t.keyId]) || '');
    if (t.connType === 'key2') {
        const second = t.id === 'custom-search' ? (c && c.csCx) : '';
        return (v && second) ? 'Conectada' : 'Sin clave';
    }
    if (t.connType === 'key3') {
        const map: Record<string, string[]> = { emailjs: ['emailJsService', 'emailJsTemplate'], shopify: ['shopifyShop'], woo: ['wooUrl', 'wooSecret'] };
        const rest = ((map[t.id ?? ''] || []) as string[]).every(function (f: string) { return String((c && c[f]) || '').trim() !== ''; });
        return (v && rest) ? 'Conectada' : 'Sin clave';
    }
    return v.trim() ? 'Conectada' : 'Sin clave';
}
