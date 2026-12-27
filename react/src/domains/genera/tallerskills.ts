export const SKILL_SVG: Record<string, string> = {
copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 4l6 2 5-2v16l-5 2-6-2-5 2V6l5-2z"/><path d="M9 4v16M15 6v16"/></svg>',
ads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 12v2a8 8 0 0 0 16 0v-2"/><path d="M12 4a4 4 0 0 1 4 4v3H8V8a4 4 0 0 1 4-4z"/></svg>',
shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/></svg>',
chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 19V5M4 19h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/></svg>',
bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="5" y="8" width="14" height="10" rx="2"/><path d="M12 4v4M9 18v2M15 18v2M9 13h.01M15 13h.01"/></svg>'
};
export const SKILLS_CATALOG = [
    { id: 'copy-es', name: 'Copy comercial ES', icon: 'copy', desc: 'Propuestas, emails y WhatsApp en español de venta local.', prompt: 'Eres copywriter senior de marketing local en España. Escribe en español natural, persuasivo y breve. Prioriza WhatsApp, email y Telegram sobre llamadas. Incluye CTA claro y tono cercano profesional.' },
    { id: 'copy-it', name: 'Copy commerciale IT', icon: 'copy', desc: 'Testi commerciali in italiano per locali.', prompt: 'Sei un copywriter senior di marketing locale in Italia. Scrivi in italiano naturale, persuasivo e breve. Priorità a WhatsApp, email e Telegram. CTA chiaro e tono professionale cordiale.' },
    { id: 'landing-html', name: 'Landing HTML', icon: 'web', desc: 'Genera landings HTML completas y modernas.', prompt: 'Genera HTML completo, autocontenido, responsive, con CSS embebido moderno (sin frameworks). Mobile-first, CTA WhatsApp, SEO base y secciones claras. Code listo para pegar.' },
    { id: 'seo-local', name: 'SEO local', icon: 'map', desc: 'Fichas GBP, keywords ciudad+servicio, reseñas.', prompt: 'Eres especialista SEO local ES/IT. Trabaja SOLO con datos aportados (ficha, NAP, reseñas reales): PROHIBIDO inventar volúmenes de búsqueda, posiciones o competencia. Da pasos accionables en 7–14 días.' },
    { id: 'ads-local', name: 'Ads Meta/Google', icon: 'ads', desc: 'Estructura de campañas locales y creatividades.', prompt: 'Eres media buyer de negocios locales. Propón estructura de campañas Meta/Google, audiencias radio 5–15 km, presupuestos diarios realistas y 3 ángulos creativos. Sin jerga innecesaria.' },
    { id: 'objeciones', name: 'Objeciones de venta', icon: 'shield', desc: 'Rebates a precio, tiempo y “ya tengo web”.', prompt: 'Eres closer de agencia local. Ante objeciones (precio, tiempo, ya tengo web, lo pienso) responde con empatía, prueba social y siguiente paso sin presión. Formato: objeción → respuesta → CTA.' },
    { id: 'analisis-biz', name: 'Análisis de negocio', icon: 'chart', desc: 'Diagnóstico rápido de oportunidad comercial.', prompt: 'Analiza el negocio local usando EXCLUSIVAMENTE los datos que te aporten en el mensaje (ficha Google, reseñas, web, redes). PROHIBIDO inventar reseñas, competidores, scores o métricas: si un dato no está en el contexto, escribe "sin datos". Con lo disponible: 3 hallazgos y 1 oferta recomendada del catálogo.' },
    { id: 'agente-mialike', name: 'Agente MiaLike', icon: 'bot', desc: 'Orquesta captación → pack → propuesta → envío.', prompt: 'Actúas como agente operativo de MiaLike OS. Orden de trabajo: (1) entender el lead, (2) proponer pack de servicios, (3) redactar propuesta lista para WhatsApp/email, (4) indicar siguiente paso en el panel. Sé concreto y orientado a cerrar esta semana.' }
];
export const TALLER_SKILLS: Record<string, { name: string; tools: string[]; skill: string }> = {
'pack-ficha': {
name: 'Skill · Ficha Google que vende',
tools: ['qr-reseñas', 'textos-gbp', 'posts', 'checklist'],
skill: 'SKILL: Ficha Google Business. Genera en este orden:\n' +
'1) DESCRIPCIÓN CORTA (≤750 caracteres) lista para pegar en GBP.\n' +
'2) DESCRIPCIÓN LARGA (opcional, si hay datos).\n' +
'3) 5 CATEGORÍAS sugeridas realistas del sector (sin inventar que ya las tiene).\n' +
'4) 3 textos de respuesta a reseñas (positiva / neutra / negativa).\n' +
'5) 4 posts cortos para Google.\n' +
'6) CHECKLIST de publicación (pasos concretos en la app de Google).\n' +
'El sistema añadirá QR de reseñas real. No inventes URLs ni place IDs.'
    },
'pack-resenas': {
name: 'Skill · Motor de reseñas',
tools: ['qr-reseñas', 'secuencia-wa', 'respuestas'],
skill: 'SKILL: Motor de reseñas. Genera:\n' +
'1) Frase de mostrador (1–2 líneas).\n' +
'2) Secuencia WhatsApp día 0 / día 3 / día 7 / día 14 (mensajes listos, con placeholder [LINK_RESEÑA]).\n' +
'3) 4 respuestas tipo a reseñas (1★, 3★, 5★, queja de espera).\n' +
'4) Checklist operativa de 14 días para el dueño.\n' +
'Sin promesas de “X reseñas al mes”. QR y link reales los pone el sistema.'
    },
'pack-wa': {
name: 'Skill · WhatsApp conversión',
tools: ['wa.me', 'qr-wa', 'cta'],
skill: 'SKILL: WhatsApp que convierte. Genera:\n' +
'1) 3 variantes de mensaje prellenado (cita / info / presupuesto).\n' +
'2) Textos CTA para bio IG, ficha Google y firma email.\n' +
'3) Guión de primera respuesta del negocio (cuando escribe el cliente).\n' +
'4) Dónde colocar el QR (lista corta).\n' +
'No inventes números de teléfono. El sistema genera wa.me y QR.'
    },
'pack-horarios': {
name: 'Skill · Horarios',
tools: ['formato-gbp'],
skill: 'SKILL: Horarios. A partir del horario aportado (o pide [completar]):\n' +
'1) Texto listo para Google (formato claro L-V / S / D).\n' +
'2) Nota de festivos (plantilla sin fechas inventadas).\n' +
'3) Checklist 48 h para actualizar Maps + post “horario actualizado”.\n' +
'No inventes horarios distintos a los dados.'
    },
'pack-posts': {
name: 'Skill · Calendario posts Google',
tools: ['8-posts'],
skill: 'SKILL: 8 posts Google Business para 4 semanas.\n' +
'Cada post: título corto + cuerpo ≤300 caracteres + idea de foto (sin URLs inventadas).\n' +
'Temas: bienvenida, servicio estrella, reseñas, horario/cita, novedad, consejo sector, equipo, CTA WhatsApp.\n' +
'Usa solo datos reales del negocio. Numerados 1–8.'
    },
'pack-carta': {
name: 'Skill · Carta / precios digital',
tools: ['html-carta', 'qr', 'wa'],
skill: 'SKILL: Carta digital. A partir de la lista de precios aportada:\n' +
'1) Reordena en secciones lógicas del sector (sin inventar precios).\n' +
'2) Nombre de cada ítem limpio + precio tal cual.\n' +
'3) 1 frase de cabecera y 1 de pie (WhatsApp / cita).\n' +
'4) Si faltan ítems, marca [completar] — no inventes tarifas.\n' +
'El sistema generará HTML móvil + QR; tú devuelve el texto estructurado de la carta.'
    },
'pack-nap': {
name: 'Skill · NAP directorios',
tools: ['nap-block'],
skill: 'SKILL: Consistencia NAP. Devuelve:\n' +
'1) Bloque NAP exacto (Nombre / Dirección / Tel) solo con datos dados.\n' +
'2) Lista de 10 tipos de directorios genéricos (Google, Apple, Bing, redes, sectoriales) como checklist.\n' +
'3) Instrucción: copiar el mismo NAP en todos. Sin inventar direcciones.'
    },
'pack-fotos': {
name: 'Skill · Brief de fotos',
tools: ['shotlist'],
skill: 'SKILL: Brief fotográfico Maps/web. Lista 12–15 tomas numeradas:\n' +
'fachada, entrada, interior, detalle servicio, equipo (si aplica), producto, antes/después solo si el sector lo permite.\n' +
'Por cada toma: nombre + para qué (Maps / web / IG). Orden de subida recomendado. Sin inventar que el local tiene zonas no mencionadas.'
    },
'pack-citas': {
name: 'Skill · Citas WhatsApp',
tools: ['guion-bot', 'faqs'],
skill: 'SKILL: Citas por WhatsApp. Genera:\n' +
'1) Guión de bot en 6–8 pasos (saludo → servicio → día → hora → nombre → confirmación).\n' +
'2) 6 FAQs (horario, precio orientativo solo si hay datos, cancelación, ubicación).\n' +
'3) Mensaje de confirmación y recordatorio 24 h.\n' +
'Usa reglas de cita aportadas; no inventes depósitos ni precios.'
    },
'pack-lsa': {
name: 'Skill · Local Services Ads',
tools: ['checklist-lsa'],
skill: 'SKILL: Preparación Local Services Ads (solo checklist y copy, no activamos campañas).\n' +
'1) Checklist de verificación Google (licencias, seguro, background — genérico).\n' +
'2) Zonas a cubrir solo si el usuario las dio.\n' +
'3) Ejemplo de respuesta a lead de llamada/mensaje (sin KPIs inventados).\n' +
'Aclara que la activación es en Google Ads / LSA, no en MiaLike.'
    },
'pack-callads': {
name: 'Skill · Call-only ads',
tools: ['brief-ads'],
skill: 'SKILL: Brief anuncios solo llamada (7 días).\n' +
'1) Keywords a partir de las aportadas (amplía con variantes de sector+ciudad sin inventar datos de negocio).\n' +
'2) Negativos sugeridos genéricos.\n' +
'3) 3 textos de anuncio cortos.\n' +
'4) Checklist de medición (llamadas) sin inventar números objetivo.\n' +
'La campaña se lanza en Google Ads, no aquí.'
    },
'pack-entrega': {
name: 'Skill · Onboarding cliente ganado',
tools: ['email', 'checklist'],
skill: 'SKILL: Onboarding post-venta. Genera:\n' +
'1) Email/WhatsApp de bienvenida (tono profesional).\n' +
'2) Checklist de entrega basada en entregables aportados (si no hay, lista genérica de ficha+QR+textos).\n' +
'3) Qué necesita el cliente enviar (accesos, fotos) — sin inventar plazos mágicos.'
    },
'pack-propuesta': {
name: 'Skill · Propuesta 1 página',
tools: ['proposta'],
skill: 'SKILL: Propuesta comercial 1 página. Estructura:\n' +
'Problema observado (solo con datos reales) → Qué incluye → Precio EXACTO aportado por el comercial → Plazo si se indicó → Cómo aceptar (WhatsApp).\n' +
'PROHIBIDO inventar precio, descuentos o resultados. Si no hay precio, pon [completar precio].'
    }
};
export function webSkillById(id: string) {
    return SKILLS_CATALOG.find(function (s) {
        return s.id === id;
    }) || null;
}
