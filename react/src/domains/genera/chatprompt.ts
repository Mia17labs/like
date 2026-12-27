import { SKILLS_CATALOG as SKILLS } from './tallerskills';
import { TERM_PROJECTS as PROJECTS } from './termprojects';
export const MODES = {
normal: {
id: 'normal',
hubKey: 'chat-normal',
title: 'Chat IA',
short: 'Native',
brand: 'Chat IA',
sub: 'Native',
desc: 'Señal nativa del modelo. Sin skills de agencia ni contexto comercial.',
color: '#7ee8ff'
    },
agency: {
id: 'agency',
hubKey: 'chat-agency',
title: 'MiaLike Chat',
short: 'Agency',
brand: 'MiaLike Chat',
sub: 'Agency',
desc: 'Motor de marketing: proyectos, skills, packs y aprendizaje de cartera.',
color: '#84b2fc'
    }
};
export function safeMode(m?: string) {
    return m === 'agency' ? 'agency' : 'normal';
}
export function modeMeta(m?: string) {
    return MODES[safeMode(m)] || MODES.normal;
}
export function skillById(id: string) {
    for (let i = 0; i < SKILLS.length; i++)
        if (SKILLS[i].id === id)
            return SKILLS[i];
    return null;
}
export function projectById(id: string) {
    return PROJECTS[id] || PROJECTS.ventas;
}
export interface SystemPromptOpts {
mode?: string;
effortExtra?: string;
skills?: string[];
project?: string;
agencyName?: string;
clientContext?: string;
learningHint?: string;
}
export function buildSystemPrompt(opts?: SystemPromptOpts) {
opts = opts || {};
    const mode = safeMode(opts.mode);
    const effortExtra = opts.effortExtra || '';
    const skillsIds = opts.skills || [];
    const projectId = opts.project || 'ventas';
    const agencyName = opts.agencyName || 'MiaLike';
    const clientContext = opts.clientContext || '';
    const learningHint = opts.learningHint || '';
    if (mode === 'normal') {
        let normal = 'You are a helpful AI assistant (Chat IA · native). Respond in the language of the user. ' +
'Be clear and direct. If the user asks for code or HTML, return it in a complete fenced code block. ' +
'Do not inject marketing-agency context, sales packs, or CRM assumptions unless the user explicitly asks.';
        if (effortExtra)
normal += ' ' + effortExtra;
        return normal.trim();
    }

    let sys = 'Eres el motor de marketing de ' +
agencyName +
' (MiaLike Chat · Agency). CRM de marketing local (ES, IT, PT, US). ' +
'Responde en el idioma del usuario. Si piden código o HTML, devuélvelo en un bloque ```html o ``` completo y funcional. ' +
'Prioriza cierre comercial local: WhatsApp/email, packs one-shot y siguiente paso concreto. ' +
'REGLA DE VERDAD: no inventes datos (teléfonos, emails, estadísticas, ROI, valoraciones, cifras de mercado). Usa SOLO datos del contexto o de la conversación; si falta un dato, dilo o escribe [completar]. Nunca presentes estimaciones como mediciones reales.';
    const proj = projectById(projectId);
    if (proj && proj.system)
sys += ' ' + proj.system;
    if (effortExtra)
sys += ' ' + effortExtra;
    if (clientContext) {
sys +=
'\n\n[CARTERA / CLIENTES RECIENTES — usa este tono y datos cuando ayuden]\n' +
String(clientContext).slice(0, 1800);
    }
    if (learningHint) {
sys +=
'\n\n[APRENDIZAJE LOCAL DE LA AGENCIA — patrones útiles de turnos previos]\n' +
String(learningHint).slice(0, 1200);
    }
    const active = [];
    for (let i = 0; i < skillsIds.length; i++) {
        const sk = skillById(skillsIds[i]);
        if (sk)
active.push(sk);
    }
    if (active.length) {
sys +=
'\n\n[SKILLS ACTIVAS]\n' +
active
                    .map(function (s) {
                    return '### ' + s.name + '\n' + s.prompt;
                })
                    .join('\n\n');
    }
    return sys.trim();
}
