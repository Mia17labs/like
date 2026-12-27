import { describe, expect, it } from 'vitest';
import { botsParseFaqs, botsLocalReply } from '../botslogic';

describe('botslogic puro', () => {
it('parseFaqs: líneas q|a', () => {
expect(botsParseFaqs('Precio?|Cuesta 249€\nmal')).toEqual([{ q: 'precio?', a: 'Cuesta 249€' }]);
expect(botsParseFaqs('')).toEqual([]);
  });
it('localReply: escalado, regla, faq, teléfono, null', () => {
    const b: any = { escalate: 'humano', rules: [{ trigger: 'precio', action: 'x', value: 'V' }], faqs: 'hola|Buenas', captureLead: true };
expect(botsLocalReply(b, 'quiero un HUMANO')?.escalate).toBe(true);
expect(botsLocalReply(b, 'dime el precio')).toEqual({ text: 'V', escalate: false });
expect(botsLocalReply(b, 'hola')).toEqual({ text: 'Buenas', escalate: false });
expect(botsLocalReply(b, 'llámame al 600 123 456')?.leadPhone).toBe('600 123 456');
expect(botsLocalReply({ rules: [], faqs: '' }, 'zzz')).toBeNull();
  });
});
