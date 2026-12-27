import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ALLOW: Record<string, Record<string, number>> = {
getElementById: {
'src/boot.ts': 3,
'src/core/viewmount.ts': 1,
'src/domains/captura/city-parts.tsx': 4,
'src/domains/captura/mapviews.tsx': 1,
'src/domains/captura/radarview.tsx': 2,
'src/domains/captura/zonefan.tsx': 3,
'src/domains/comercial/comercial-msg.ts': 3,
'src/domains/comercial/comercial-prop.ts': 4,

'src/domains/comercial/chat-files.ts': 1,
'src/domains/genera/iaview.tsx': 1,
'src/domains/genera/shops-ops.ts': 3,
'src/domains/genera/shopsview.tsx': 1,
'src/domains/genera/taller-correct.tsx': 1,
'src/domains/genera/taller-hosts.ts': 1,
'src/domains/genera/term-ops.ts': 2,
'src/domains/genera/webs-core.ts': 8, 
'src/domains/genera/webs-lab.ts': 6, 
'src/domains/genera/websview.tsx': 2,
'src/domains/mount.tsx': 1,
'src/domains/sistema/auto.tsx': 1,
'src/domains/sistema/connect-geo.ts': 1,

'src/domains/sistema/connect-keys.ts': 2,
'src/domains/sistema/connect-sbkeys.ts': 15,
'src/domains/sistema/connect-panel.tsx': 2,
'src/domains/sistema/connect-tail.ts': 2,

'src/domains/sistema/connect-sec-datos2.tsx': 2,

'src/domains/sistema/connect-sec-media.tsx': 2,
'src/domains/sistema/connectview.tsx': 2,
'src/domains/sistema/guiaview.tsx': 1,
'src/domains/sistema/help.tsx': 1,
'src/domains/sistema/hub-run.ts': 1,
'src/domains/sistema/hubgateview.tsx': 1,
'src/domains/sistema/logingateview.tsx': 2,
'src/domains/sistema/misc.tsx': 1,
'src/domains/sistema/modalsview.tsx': 7, 
'src/domains/sistema/topbarview.tsx': 3,
'src/domains/sistema/users-sb.tsx': 4,
'src/domains/sistema/admin-teamkeys.tsx': 1,
'src/domains/sistema/agendaview.tsx': 1,
'src/domains/sistema/usersview.tsx': 2,
'src/lib/events.ts': 1,
'src/lib/jobs.ts': 1,
'src/main.tsx': 2,
  },
querySelector: {
'src/boot-a11y.ts': 1,
'src/domains/captura/city-parts.tsx': 1,
'src/domains/captura/finder.tsx': 1,
'src/domains/captura/geoscan.ts': 1,
'src/domains/captura/mapviews.tsx': 2,
'src/domains/captura/radar-scan.ts': 1,
'src/domains/captura/radarbox.tsx': 2,
'src/domains/captura/zonefan.tsx': 2,
'src/domains/comercial/comercial-base.ts': 2,
'src/domains/comercial/comercial-msg.ts': 1,
'src/domains/genera/mediaview.tsx': 6,
'src/domains/genera/mpick-models.ts': 1,
'src/domains/genera/mpick-mount.tsx': 1,
'src/domains/genera/term-ops-chat.ts': 1,
'src/domains/genera/term-ops.ts': 3,
'src/domains/genera/webs-core.ts': 2,
'src/domains/genera/webs-lab.ts': 2,
'src/domains/genera/win98menu.tsx': 1,
'src/domains/intel/intel-base.ts': 1,
'src/domains/sistema/agenda.tsx': 1,
'src/domains/sistema/auto.tsx': 1,
'src/domains/sistema/connectview.tsx': 1,
'src/domains/sistema/sidebarview.tsx': 1,

'src/lib/app-inert.ts': 1,
  },

textContent: {
'src/main.tsx': 1,

'src/domains/sistema/logingateview.tsx': 3,

'src/domains/comercial/chat-files.ts': 2,
  },

replaceChildren: {
'src/domains/comercial/comercial-prop.ts': 1,
'src/domains/intel/intel-net.ts': 1,
'src/domains/intel/intel-score.ts': 1,
'src/domains/sistema/modalsview.tsx': 1,
'src/lib/sanitize.ts': 1,
  },

};

function walk(dir: string, out: string[]): void {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { walk(p, out); continue; }
    if (/\.tsx?$/.test(p)) out.push(p);
  }
}

function census(): Record<string, Record<string, number>> {
  const got: Record<string, Record<string, number>> = { getElementById: {}, querySelector: {}, textContent: {}, replaceChildren: {} };
  const files: string[] = [];
walk(join(__dirname, '..'), files);
  for (const f of files) {
    const rel = 'src/' + f.slice(f.indexOf('src/') + 4).replace(/\\/g, '/');
    if (rel.includes('__tests__') || rel.includes('/harness/')) continue;
    const lines = readFileSync(f, 'utf8').split('\n');
    for (const ln of lines) {
      if (ln.includes('document.getElementById')) got.getElementById[rel] = (got.getElementById[rel] || 0) + 1;
      if (/document\.querySelector(All)?\(/.test(ln)) got.querySelector[rel] = (got.querySelector[rel] || 0) + 1;
      const s = ln.trim();
      if (s.startsWith('*') || s.startsWith('//')) continue;
      if (/\.(textContent|innerText|nodeValue)\s*=[^=]/.test(ln)) got.textContent[rel] = (got.textContent[rel] || 0) + 1;
      if (/\.replaceChildren\(/.test(ln)) got.replaceChildren[rel] = (got.replaceChildren[rel] || 0) + 1;
    }
  }
  return got;
}

describe('dom-census', () => {
it('censo exacto por fichero (site nuevo = clasificar)', () => {
    const got = census();
    const diff: string[] = [];
    for (const fam of Object.keys(ALLOW)) {
      const want = ALLOW[fam];
      const seen = got[fam];
      for (const f of Object.keys(seen)) {
        if ((want[f] || 0) !== seen[f]) diff.push(fam + ' ' + f + ': censo ' + (want[f] || 0) + ' vs real ' + seen[f]);
      }
      for (const f of Object.keys(want)) {
        if (!(f in seen)) diff.push(fam + ' ' + f + ': censo ' + want[f] + ' vs real 0 (¿eliminado? actualiza)');
      }
    }
expect(diff, diff.join('\n')).toEqual([]);
  });
it('helpers de texto imperativo muertos + excepción fatal única', () => {
    const dom = readFileSync(join(__dirname, '..', 'lib', 'dom.ts'), 'utf8');
expect(/export (const|function) (setText|animNum)\b/.test(dom)).toBe(false);
    const main = readFileSync(join(__dirname, '..', 'main.tsx'), 'utf8');
    const writes = main.split('\n').filter((l) => /\.textContent\s*=[^=]/.test(l));
expect(writes.length).toBe(1);
expect(writes[0]).toContain('errBox.textContent');
  });
});
