import { describe, expect, it } from 'vitest';
import { cleanSocialUrl, parseSocialAnswer, socialPrompt, respModel, socialAiNote } from '../social-ai';
import { humanType, typeTags } from '../place-types';
import { placeIdOf, photoNames } from '../place-photo';

describe('modelo real de la respuesta', () => {
  it('respModel: lo que declara la respuesta gana; el pedido es solo fallback', () => {
    expect(respModel('sonar-pro', 'sonar')).toBe('sonar-pro');
    expect(respModel('perplexity/sonar-reasoning', 'perplexity/sonar')).toBe('perplexity/sonar-reasoning');
    expect(respModel(null, 'gemini-4-neon')).toBe('gemini-4-neon');
    expect(respModel('   ', 'x')).toBe('x');
  });
  it('socialAiNote: atribución con modelo real; sin modelo → N/D; vacío sin datos', () => {
    expect(socialAiNote({ provider: 'Perplexity', model: 'sonar-pro', at: 1761000000000, sources: ['https://a.com'] })).toContain('modelo sonar-pro');
    expect(socialAiNote({ provider: 'Google', model: 'gemini-4-neon + Google Search', at: 1761000000000 })).toContain('modelo gemini-4-neon + Google Search');
    expect(socialAiNote({ provider: 'Perplexity' })).toContain('modelo N/D');
    expect(socialAiNote({ provider: 'Perplexity', sources: ['https://a.com', 'https://b.com'] })).toContain('2 fuentes');
    expect(socialAiNote({ provider: '', model: '' })).toBe('');
    expect(socialAiNote(undefined)).toBe('');
    expect(socialAiNote({})).toBe('');
  });
  it('la nota siempre convida a verificar (DATA TRUTH de la etiqueta IA)', () => {
    expect(socialAiNote({ provider: 'OpenRouter', model: 'perplexity/sonar' })).toEqual(expect.stringContaining('verifica antes de usar'));
  });
});

describe('validación', () => {
  it('acepta perfiles reales y rechaza genéricos/otros dominios', () => {
    expect(cleanSocialUrl('instagram', 'instagram.com/ejemplo/')).toBe('https://instagram.com/ejemplo');
    expect(cleanSocialUrl('instagram', 'https://www.instagram.com/explore/')).toBe('');
    expect(cleanSocialUrl('facebook', 'https://m.facebook.com/ClienteBA')).toBe('https://facebook.com/ClienteBA');
    expect(cleanSocialUrl('facebook', 'https://facebook.com/sharer/sharer.php?u=x')).toBe('');
    expect(cleanSocialUrl('instagram', 'https://evil.com/instagram.com/x')).toBe('');
    expect(cleanSocialUrl('linkedin', 'https://linkedin.com/feed')).toBe('');
    expect(cleanSocialUrl('linkedin', 'https://www.linkedin.com/company/mialike')).toBe('https://linkedin.com/company/mialike');
    expect(cleanSocialUrl('youtube', 'https://youtube.com/watch?v=1')).toBe('');
    expect(cleanSocialUrl('youtube', 'https://youtube.com/@mialike')).toBe('https://youtube.com/@mialike');
    expect(cleanSocialUrl('x', 'null')).toBe('');
  });
  it('extrae el JSON del texto del modelo (con prosa y twitter→x)', () => {
    const t = 'Encontré esto:\n```json\n{"instagram":"https://instagram.com/bar","facebook":null,"twitter":"https://twitter.com/bar","tiktok":"https://example.com/x"}\n```';
    expect(parseSocialAnswer(t)).toEqual({ instagram: 'https://instagram.com/bar', x: 'https://twitter.com/bar' });
    expect(parseSocialAnswer('sin json')).toEqual({});
  });
  it('el prompt pide no inventar y lleva los datos reales', () => {
    const p = socialPrompt({ name: 'Cliente', city: 'Buenos Aires', phone: '011 4382-2141' });
    expect(p.system).toContain('Nunca inventes');
    expect(p.user).toContain('Cliente');
    expect(p.user).toContain('Buenos Aires');
  });
});

describe('FICHA etiquetas y placeId', () => {
  it('tipos en español, sin genéricos ni «—» ni duplicados', () => {
    expect(humanType('sports_complex')).toBe('Complejo deportivo');
    expect(humanType('point_of_interest')).toBe('');
    expect(humanType('padel_court')).toBe('Padel court');
    expect(typeTags(['Estadio', '—', 'stadium', 'sports_club', 'establishment'])).toEqual(['Estadio', 'Club deportivo']);
  });
  it('placeId del item o del nombre de foto', () => {
    expect(placeIdOf({ placeId: 'A' })).toBe('A');
    expect(placeIdOf({ photos: [{ name: 'places/ChIJ9/photos/r' }] })).toBe('ChIJ9');
    expect(placeIdOf({ photos: [] })).toBe('');
    expect(photoNames([{ name: 'a' }, {}, { name: 'b' }])).toEqual(['a', 'b']);
  });
});
