import { describe, expect, it } from 'vitest';
import { termWantsVideoGen, termWantsImageGen } from '../termintent';

describe('termintent puro', () => {
it('vídeo: ES/EN/modelos', () => {
expect(termWantsVideoGen('genera un vídeo de la tienda')).toBe(true);
expect(termWantsVideoGen('usa sora por favor')).toBe(true);
expect(termWantsVideoGen('escribe un email')).toBe(false);
  });
it('imagen: ES/EN/modelos', () => {
expect(termWantsImageGen('dibuja un logo')).toBe(true);
expect(termWantsImageGen('txt2img un gato')).toBe(true);
expect(termWantsImageGen('escribe un email')).toBe(false);
  });
});
