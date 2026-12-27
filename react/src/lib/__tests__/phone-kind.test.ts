
import { beforeAll, describe, expect, it } from 'vitest';
import { phoneKind, phoneMetaReady, toWa164 } from '../phone-kind';
import { probableMobile } from '../../domains/comercial/wa';

beforeAll(async () => { await phoneMetaReady(); });

describe('phoneKind ES', () => {
  it('móvil 9 dígitos (6/7), con o sin +34', () => {
    expect(phoneKind('612345678', 'ES')).toBe('movil');
    expect(phoneKind('+34 612 345 678', 'ES')).toBe('movil');
    expect(phoneKind('712345678', 'ES')).toBe('movil');
  });
  it('fijo 9 dígitos (8/9), con o sin +34', () => {
    expect(phoneKind('913456789', 'ES')).toBe('fijo');
    expect(phoneKind('+34 913 456 789', 'ES')).toBe('fijo');
    expect(phoneKind('0034 915223344', 'ES')).toBe('fijo');
  });
  it('8/9 fija empieza 80x/90x → N/D (servicio)', () => {
    expect(phoneKind('902112233', 'ES')).toBe('nd');
    expect(phoneKind('900123456', 'ES')).toBe('nd');
    expect(phoneKind('807112233', 'ES')).toBe('nd');
  });
  it('longitudes imposibles → N/D', () => {
    expect(phoneKind('612', 'ES')).toBe('nd');
    expect(phoneKind('6123456789', 'ES')).toBe('nd');
    expect(phoneKind('34612345678', 'ES')).toBe('movil'); 
  });
});

describe('phoneKind IT/PT/FR/GB', () => {
  it('IT: 3 → móvil, 0 → fijo (9-10 dígitos); móvil 391… bajo +39 no se come el dial', () => {
    expect(phoneKind('3471234567', 'IT')).toBe('movil');
    expect(phoneKind('+39 06 3912 3456', 'IT')).toBe('fijo');
    expect(phoneKind('+39 391 234 5678', 'IT')).toBe('movil');
    
    expect(phoneKind('06123456', 'IT')).toBe('fijo');
  });
  it('PT: 9 → móvil, 2 → fijo (9 dígitos)', () => {
    expect(phoneKind('912345678', 'PT')).toBe('movil');
    expect(phoneKind('213456789', 'PT')).toBe('fijo');
  });
  it('FR: 6/7 → móvil, 1-5 → fijo; 09 → N/D (no geográfica)', () => {
    expect(phoneKind('0612345678', 'FR')).toBe('movil');
    expect(phoneKind('142345678', 'FR')).toBe('fijo');
    expect(phoneKind('+33 9 42 34 56 78', 'FR')).toBe('nd');
  });
  it('GB: 7 → móvil, 1/2 → fijo (10 dígitos; con y sin trunk 0)', () => {
    expect(phoneKind('7700900123', 'GB')).toBe('movil');
    expect(phoneKind('02079460099', 'GB')).toBe('fijo');
    expect(phoneKind('+44 20 7946 0999', 'GB')).toBe('fijo');
  });
});

describe('phoneKind AR (cartera real del dueño)', () => {
  it('+54 9 … E.164 → móvil', () => {
    expect(phoneKind('+54 9 11 4382 2141', 'AR')).toBe('movil');
    expect(phoneKind('549358416898', 'AR')).toBe('movil');
  });
  it('fijos domésticos reales → fijo', () => {
    expect(phoneKind('011 4382-2141', 'AR')).toBe('fijo');
    expect(phoneKind('(011) 4382 2141', 'AR')).toBe('fijo');
    expect(phoneKind('0358 416 8980', 'AR')).toBe('fijo');
  });
  it('móviles domésticos con «15» tras la zona → móvil', () => {
    expect(phoneKind('011 15 4321-4321', 'AR')).toBe('movil');
    expect(phoneKind('0358 155 416 898', 'AR')).toBe('movil');
  });
});

describe('phoneKind global por metadatos', () => {
  it('DE: 15 → móvil, 30 → fijo', () => {
    expect(phoneKind('0151 2345 6789', 'DE')).toBe('movil');
    expect(phoneKind('030 12345678', 'DE')).toBe('fijo');
  });
  it('BR: 9 → móvil, fija geográfica → fijo', () => {
    expect(phoneKind('+55 11 91234 5678', 'BR')).toBe('movil');
    expect(phoneKind('+55 11 3123 4567', 'BR')).toBe('fijo');
  });
  it('con «+» y sin país: los metadatos deciden igual (global de verdad)', () => {
    expect(phoneKind('+34 612 345 678', '')).toBe('movil');
    expect(phoneKind('+44 20 7946 0999', undefined)).toBe('fijo');
  });
});

describe('phoneKind honestidad', () => {
  it('MX/US (NANP) → siempre N/D', () => {
    expect(phoneKind('+52 55 1234 5678', 'MX')).toBe('nd');
    expect(phoneKind('(415) 555-1234', 'US')).toBe('nd');
    expect(phoneKind('415551234', 'US')).toBe('nd');
  });
  it('país sin norma, vacío o basura → N/D', () => {
    expect(phoneKind('612345678', 'ZZ')).toBe('nd');
    expect(phoneKind('', 'ES')).toBe('nd');
    expect(phoneKind(undefined, 'ES')).toBe('nd');
    expect(phoneKind('abc', 'ES')).toBe('nd');
  });
});

describe('compatibilidad con la estimación previa (wa.ts re-exporta)', () => {
  it('probableMobile ≡ phoneKind === movil', () => {
    expect(probableMobile('612345678', 'ES')).toBe(true);
    expect(probableMobile('913456789', 'ES')).toBe(false);
    expect(probableMobile('+54 9 11 4382 2141', 'AR')).toBe(true);
    expect(probableMobile('415551234', 'US')).toBe(false);
  });
});

describe('toWa164 — E.164 por país', () => {
  const t = (raw: string, cc: string): string => toWa164(raw, cc);
  it('ES: móvil y fijo en E.164', () => {
    expect(t('630 32 30 64', 'ES')).toBe('34630323064');
    expect(t('910 42 27 42', 'ES')).toBe('34910422742');
  });
  it('IT/GB/FR: canónico de Google — el trunk 0 no va tras el dial (excepción: la fija de IT conserva el 0 en E.164)', () => {
    expect(t('0234 567 890', 'IT')).toBe('390234567890'); 
    expect(t('07598 123456', 'GB')).toBe('447598123456');
    expect(t('06 12 34 56 78', 'FR')).toBe('33612345678');
  });
  it('AR: fijo sin trunk; móvil con 54+9 y sin «15»', () => {
    expect(t('011 4382-2141', 'AR')).toBe('541143822141');
    expect(t('011 15 4321-4321', 'AR')).toBe('5491143214321');
    expect(t('+54 9 11 4382 2141', 'AR')).toBe('5491143822141');
  });
  it('NANP (US/MX) y Argentina: dial + dígitos', () => {
    expect(t('(717) 436-8522', 'US')).toBe('17174368522');
    expect(t('+1 (717) 436-8522', 'US')).toBe('17174368522');
    expect(t('(469) 257-2090', 'MX')).toBe('524692572090');
  });
  it('sin país: dígitos tal cual; vacío → ""', () => {
    expect(t('+34 600 000 000', '')).toBe('34600000000');
    expect(toWa164('', 'ES')).toBe('');
    expect(toWa164(undefined)).toBe('');
  });
});
