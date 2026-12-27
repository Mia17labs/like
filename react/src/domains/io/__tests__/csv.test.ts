import { describe, expect, it } from 'vitest';
import { buildCsvRows, csvCell } from '../csv';

describe('buildCsvRows', () => {
it('cabecera + filas con entrecomillado y etiquetas 1:1', () => {
    const csv = buildCsvRows([
      { name: 'Bar "El" Faro', sector: 'Bar', city: 'C1', country: 'ES', rating: 4.5, reviews: 120, phone: '600', dist: 1.2, website: 'https://x.es', stage: 'nuevo', source: 'google' },
      { name: 'Sin datos', stage: 'x-desconocida', source: 'osm' },
    ]);
    const lines = csv.split('\n');
expect(lines[0]).toBe('"Nombre","Sector","Ciudad","Pais","Valoracion","Resenas","Telefono","Distancia_km","Web","Etapa","Fuente"');
expect(lines[1]).toContain('"Bar ""El"" Faro"');
expect(lines[1]).toContain('"Google Places"');
expect(lines[2]).toContain('"OpenStreetMap"');

expect(lines[1]).toContain('Nuevo');
expect(lines[2]).toContain('"x-desconocida"');
  });
it('ausente = celda vacía (antes el texto «undefined»)', () => {
    const csv = buildCsvRows([{ name: undefined, rating: null } as any]);
    const row = csv.split('\n')[1];
expect(row).not.toContain('undefined');
expect(row).not.toContain('null');
expect(row.startsWith('"",')).toBe(true);
  });
});

describe('csvCell (inyección de fórmulas)', () => {
it('neutraliza = + - @ tab CR con comilla simple DENTRO de las comillas', () => {
    for (const p of ['=HYPERLINK("x")', '+1+1', '-2+3', '@SUM(A1)', '\tcmd', '\rcmd']) {
      const c = csvCell(p);
expect(c.startsWith(`"'`)).toBe(true);
expect(c.endsWith('"')).toBe(true);
    }
  });
it('números (también negativos) y texto normal intactos', () => {
expect(csvCell(-12.5)).toBe('"-12.5"');
expect(csvCell('-3')).toBe('"-3"');
expect(csvCell(4)).toBe('"4"');
expect(csvCell('Bar Pepe')).toBe('"Bar Pepe"');
  });
it('comillas dobles escapadas y saltos de línea dentro de la celda', () => {
expect(csvCell('di "hola"')).toBe('"di ""hola"""');
expect(csvCell('a\nb')).toBe('"a\nb"');
  });
it('fila completa sigue siendo CSV válido (mismo nº de columnas)', () => {
    const csv = buildCsvRows([{ name: "=cmd|' /C calc'!A0", sector: '@x', city: 'Madrid' } as any]);
    const row = csv.split('\n')[1];
expect(row.startsWith(`"'=cmd`)).toBe(true);
expect(row.match(/","/g)?.length).toBe(10);
  });
});
