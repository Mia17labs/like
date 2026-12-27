// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { GUIA_MODULES, GUIA_FALLOS } from '../guia-data';

const by = (name: string): unknown[] | null => GUIA_MODULES.find((m) => m[2] === name) || null;
const txt = (m: unknown[] | null): string => (m ? m.join(' | ') : '');

describe('guía al día', () => {
it('Panel/Agenda/Pipeline/Score hablan de los datos reales nuevos', () => {
    expect(txt(by('Panel'))).toContain('Con IA');
    expect(txt(by('Agenda'))).toContain('rating medido');
    expect(txt(by('Pipeline'))).toContain('7 columnas iguales');
    expect(txt(by('Score'))).toContain('fichas IA del portfolio');
  });
it('Auto Pilot y Auto-Servicio describen huella real y alcance real', () => {
    expect(txt(by('Auto Pilot'))).toContain('huella real');
    expect(txt(by('Auto-Servicio'))).toContain('alcance REAL');
  });
it('Connections menciona OpenCode v2 (servidor HTTP con usuario/password)', () => {
    expect(txt(by('Connections'))).toContain('OpenCode 2');
  });
it('Clientes DB menciona la fila enriquecida del escaneo', () => {
    expect(txt(by('Clientes DB'))).toContain('redes detectadas');
  });
it('fallos: login honesto — sin admin/admin; nota del piloto-restore presente', () => {
    const login = GUIA_FALLOS.find((f) => f[0].indexOf('login') >= 0) as string[] | undefined;
expect(login).not.toBeUndefined();
expect((login as string[]).join(' ')).not.toContain('admin / admin');
expect((login as string[]).join(' ')).toContain('Usuarios');
    const pil = GUIA_FALLOS.find((f) => f[0].indexOf('piloto') >= 0) as string[] | undefined;
expect((pil as string[]).join(' ')).toContain('0.7.19');
  });
});
