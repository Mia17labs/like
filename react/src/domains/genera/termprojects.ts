export const TERM_PROJECTS: Record<string, { label: string; hint: string; system: string }> = {
ventas: { label: 'Ventas locales', hint: 'prospección, packs, cierre', system: 'Contexto de proyecto: Ventas locales. Prioriza mensajes WhatsApp/Email, packs one-shot (Ficha 249€, Landing+WA) y scripts de cierre sin llamada en frío.' },
webs: { label: 'Webs / landings', hint: 'HTML, UI, prototipos', system: 'Contexto de proyecto: Webs y landings. Cuando pida web, devuelve HTML completo en un bloque ```html funcional, móvil primero, CTA WhatsApp.' },
copy: { label: 'Copy & propuestas', hint: 'emails, textos, objeciones', system: 'Contexto de proyecto: Copy y propuestas. Redacta textos comerciales cortos listos para WhatsApp, Telegram o email en ES/IT según el lead.' }
};
