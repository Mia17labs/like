import { describe, expect, it } from 'vitest';
import { waMeLink, normalizeWaPhone, probableMobile, telHref, waFichaIntro, waIntroText, waRowLink } from '../wa';

describe('wa ficha por fuente', () => {
  it('google → menciona la ficha de Google Places', () => {
    expect(waFichaIntro('google', 'Bar Pepe')).toBe('Hola, vi tu ficha en Google Places y me gustaría conocer más sobre tu negocio.');
  });
  it('google-manual → ficha de Google Maps (guardado manual del usuario)', () => {
    expect(waFichaIntro('google-manual', 'Bar Pepe')).toBe('Hola, vi tu ficha en Google Maps y me gustaría conocer más sobre tu negocio.');
  });
  it('osm/import/sin fuente → intro neutra, sin prometer ficha de Google', () => {
    expect(waFichaIntro('osm', 'Bar Pepe')).toBe(waIntroText('Bar Pepe'));
    expect(waFichaIntro('', null)).toBe(waIntroText(null));
    expect(waFichaIntro(undefined, 'Panadería Ana')).toBe(waIntroText('Panadería Ana'));
    expect(waFichaIntro(null, null)).toBe(waIntroText(null));
  });
});

describe('wa puro', () => {
it('waMeLink compone wa.me con texto codificado', () => {
expect(waMeLink('+34 600 123 456', 'Hola, ¿qué tal?')).toBe('https://wa.me/34600123456?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F');
expect(waMeLink('', '')).toBe('https://wa.me/?text=');
expect(waMeLink(null, null)).toBe('https://wa.me/?text=');
  });
it('normalizeWaPhone: dígitos, 00 fuera, 9-10 dígitos antepone dial (isoDial por import)', () => {
expect(normalizeWaPhone('+34 600-123-456', 'ES')).toBe('34600123456');
expect(normalizeWaPhone('0034600123456', 'ES')).toBe('34600123456');
expect(normalizeWaPhone('600123456', 'ES')).toBe('34600123456');
expect(normalizeWaPhone('123', 'ES')).toBe('123');
expect(normalizeWaPhone('', '')).toBe('');
  });
});

describe('wa IA-1 (probable móvil compartido + enlaces de fila)', () => {
  it('probableMobile ES: 6/7 de 9 dígitos (con o sin dial)', () => {
    expect(probableMobile('600 111 222', 'ES')).toBe(true);
    expect(probableMobile('34600111222', 'ES')).toBe(true);
    expect(probableMobile('+34600111222', 'ES')).toBe(true);
    expect(probableMobile('912 345 678', 'ES')).toBe(false);
    expect(probableMobile('123', 'ES')).toBe(false);
    expect(probableMobile('600111222', 'MX')).toBe(false);
    expect(probableMobile('600111222', '')).toBe(false);
    expect(probableMobile('', 'ES')).toBe(false);
  });

  it('probableMobile otros países con metodología (IT/PT/FR/GB)', () => {
    expect(probableMobile('31 2345 6789', 'IT')).toBe(true);
    expect(probableMobile('06 2345 6789', 'IT')).toBe(false);
    expect(probableMobile('912 345 678', 'PT')).toBe(true);
    expect(probableMobile('612 345 678', 'FR')).toBe(true);
    expect(probableMobile('21 345 6789', 'FR')).toBe(false);
    expect(probableMobile('7123 456789', 'GB')).toBe(true);
  });

  it('waRowLink: wa.me solo en móvil real por metadatos + intro neutra', () => {
    const l = waRowLink('600 111 222', 'ES', 'Bar Pepe');
    expect(l.indexOf('https://wa.me/34600111222?text=')).toBe(0);
    expect(decodeURIComponent(l.split('?text=')[1] || '')).toContain('Bar Pepe');
    expect(waRowLink('912 345 678', 'ES', 'X')).toBe('');
    expect(waRowLink('(717) 436-8522', 'US', 'X')).toBe('');
    expect(waRowLink('600111222', 'MX', 'X')).toBe('');
    expect(waRowLink('0151 2345 6789', 'DE', 'X').indexOf('https://wa.me/4915123456789?text=')).toBe(0);
    expect(waRowLink('030 12345678', 'DE', 'X')).toBe('');
    expect(waRowLink('', 'ES', 'X')).toBe('');
    expect(waIntroText('Bar Pepe')).toContain('Bar Pepe');
  });

  it('normalizeWaPhone: nacional +00 + ya-internacional', () => {
    expect(normalizeWaPhone('600111222', 'ES')).toBe('34600111222');
    expect(normalizeWaPhone('0034600111222', 'ES')).toBe('34600111222');
    expect(normalizeWaPhone('34600111222', 'ES')).toBe('34600111222');
  });

  it('telHref: sin espacios y vacío cuando no hay número', () => {
    expect(telHref('600 111 222')).toBe('tel:600111222');
    expect(telHref('')).toBe('');
  });
});
