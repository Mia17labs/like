export function botsParseFaqs(text: string | undefined) {

    return String(text || '').split('\n').flatMap(function (l) {
        const p = l.split('|');
        if (p.length < 2)
            return [];
        return [{
q: p[0].trim().toLowerCase(),
a: p.slice(1).join('|').trim()
        }];
    });
}
export interface BotsBrain {
escalate?: string;
rules?: { trigger?: string; action?: string; value?: string }[];
faqs?: string;
captureLead?: boolean;
}
export function botsLocalReply(b: BotsBrain, msg: string) {
    const m = String(msg || '').toLowerCase();
    const escWords = String(b.escalate || '').split(',').map(function (s) {
        return s.trim().toLowerCase();
    }).filter(Boolean);
    for (let i = 0; i < escWords.length; i++) {
        if (escWords[i] && m.indexOf(escWords[i]) >= 0)
            return {
text: 'Te paso con una persona del equipo. Déjame tu teléfono y te llaman en breve.',
escalate: true
            };
    }
    const rules = b.rules || [];
    for (let i = 0; i < rules.length; i++) {
        const r = rules[i];
        if (r.trigger && m.indexOf(String(r.trigger).toLowerCase()) >= 0) {
            if (r.action === 'escalate')
                return {
text: r.value || 'Te conecto con el equipo.',
escalate: true
                };
            return {
text: r.value || 'OK',
escalate: false
            };
        }
    }
    const faqs = botsParseFaqs(b.faqs);
    for (let i = 0; i < faqs.length; i++) {
        if (m.indexOf(faqs[i].q) >= 0)
            return {
text: faqs[i].a,
escalate: false
            };
    }
    const phone = m.match(/(\+?\d[\d\s]{7,}\d)/);
    if (phone && b.captureLead !== false) {
        return {
text: 'Perfecto, me quedo con el ' + phone[1].trim() + '. El equipo te contactará pronto.',
escalate: false,
leadPhone: phone[1].trim()
        };
    }
    return null;
}
