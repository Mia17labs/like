import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const SCAN_DIRS = ['domains', 'store', 'lib', 'core'].map((d) => join(root, 'src', d));
const SHARED_DTS = join(root, 'src', 'globals.d.ts');

const GLOBALS_BASELINE = 0;

function walk(dir: string, acc: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e === '__tests__' || e === 'node_modules') continue;
walk(p, acc);
    } else if (p.endsWith('.ts') || p.endsWith('.tsx')) acc.push(p);
  }
  return acc;
}

function walkRoot(acc: string[] = []): string[] {
  for (const e of readdirSync(join(root, 'src'))) {
    const p = join(root, 'src', e);
    if (!statSync(p).isDirectory() && (p.endsWith('.ts') || p.endsWith('.tsx'))) acc.push(p);
  }
  return acc;
}

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((ln) => !ln.trim().startsWith('//') && !ln.trim().startsWith('*'))
    .join('\n');
}

const files = [...SCAN_DIRS.flatMap((d) => walk(d)), ...walkRoot()];
const codeOf = (p: string) => stripComments(readFileSync(p, 'utf8'));

describe('higiene del código', () => {
it('0 escrituras .innerHTML fuera de tests', () => {
    const re = /\.innerHTML\s*(\+)?=/;
    const bad = files.filter((p) => re.test(codeOf(p)));
expect(bad, 'innerHTML en: ' + bad.join(', ')).toEqual([]);
  });
it('0 eval / new Function fuera de tests', () => {
    const bad = files.filter((p) => {
      const c = codeOf(p);
      return /\beval\s*\(/.test(c) || /\bnew\s+Function\s*\(/.test(c);
    });
expect(bad, 'eval en: ' + bad.join(', ')).toEqual([]);
  });
it('0 marcadores de deuda TODO/FIXME/XXX/HACK', () => {
    const bad = files.filter((p) => {
      const lines = codeOf(p).split('\n');
      return lines.some((ln) => {
        const s = ln.replace(/file-picker-hack/g, '');
        return /\bTODO\b|\bFIXME\b|\bXXX\b|\bHACK\b/.test(s);
      });
    });
expect(bad, 'marcador de deuda en: ' + bad.join(', ')).toEqual([]);
  });
it('setInterval solo en dueños auditados (todo intervalo con clear)', () => {
    const allowed = new Set([
join(root, 'src', 'lib', 'team-chat.ts'),
join(root, 'src', 'lib', 'team-tasks.ts'),
join(root, 'src', 'lib', 'team-leads.ts'),
join(root, 'src', 'domains', 'genera', 'webs-protos.ts'),
join(root, 'src', 'domains', 'genera', 'websview.tsx'),
join(root, 'src', 'domains', 'genera', 'webs-core.ts'),
join(root, 'src', 'domains', 'sistema', 'topbarview.tsx'),
join(root, 'src', 'domains', 'sistema', 'clock.tsx'),
join(root, 'src', 'domains', 'sistema', 'auth-sb.ts'),
join(root, 'src', 'boot.ts'),
    ]);
    const bad = files.filter((p) => !allowed.has(p) && /setInterval\s*\(/.test(codeOf(p)));
expect(bad, 'setInterval fuera de dueños en: ' + bad.join(', ')).toEqual([]);
  });
it('console solo tras __DEV__ (0 ruido en prod)', () => {

    const bad: string[] = [];
    for (const p of files) {
      const lines = codeOf(p).split('\n');
lines.forEach((ln, i) => {
        if (/console\.(log|error|debug)\s*\(/.test(ln)) bad.push(p + ':' + (i + 1));
        if (/console\.(warn|info)\s*\(/.test(ln)) {
          if (p.endsWith(join('lib', 'utils.ts'))) return;
          const ctx = lines.slice(Math.max(0, i - 2), i + 1).join('\n');
          if (!/__DEV__|forceLog/.test(ctx)) bad.push(p + ':' + (i + 1));
        }
      });
    }
expect(bad, 'console sin gate en: ' + bad.join(', ')).toEqual([]);
  });
it('shared.d.ts congelado en ' + GLOBALS_BASELINE + ' globales', () => {
    const n = readFileSync(SHARED_DTS, 'utf8')
      .split('\n')
      .filter((ln) => ln.startsWith('declare var')).length;
expect(n).toBe(GLOBALS_BASELINE);
  });
it('boot no pisa active en section.view (TRAMO ACTIVE: pinta React)', () => {    const bad = files.filter(
      (p) =>
/section\.view/.test(codeOf(p)) &&
/classList/.test(codeOf(p)),
    );
expect(bad, 'classList sobre section.view en: ' + bad.join(', ')).toEqual([]);
  });
it("nadie togglear 'active' a mano (TRAMO B: lo pinta React vía useView)", () => {    const bad = files.filter(
      (p) =>
/classList\.toggle\(['"]active['"]/.test(codeOf(p)),
    );
expect(bad, "toggle('active') a mano: " + bad.join(', ')).toEqual([]);
  });
it('mounts no tocan shell/gates/nav (F4.2: ownership React)', () => {
    const bad = files.filter(
      (p) =>
p.includes('/domains/') &&
        (/(appSidebar|appTopbar|loginGate|hubGate)/.test(codeOf(p)) ||
/section\.view/.test(codeOf(p)) ||
/[^-a-zA-Z]nav-item(?![a-z-])/.test(codeOf(p))),
    ).filter(
      (p) =>
        !p.includes('sidebarview.tsx') &&
        !p.includes('topbarview.tsx') &&
        !p.includes('hubgateview.tsx') &&
        !p.includes('logingateview.tsx'),
    );
expect(bad, 'shell/nav tocado fuera de su dueño: ' + bad.join(', ')).toEqual([]);
  });
it('fetch pelado solo en lib/utils.ts', () => {    const allowed = new Set([join(root, 'src', 'lib', 'utils.ts')]);
    const re = /[^._a-zA-Z]fetch\s*\(/;
    const bad = files.filter((p) => !allowed.has(p) && re.test(codeOf(p)));
expect(bad, 'fetch pelado en: ' + bad.join(', ')).toEqual([]);
  });
it('sin `global` pelado (usar globalThis en el navegador)', () => {
    const bad = files.filter((p) => {
      const src = codeOf(p);
      if (/^ *(const|let|var) global\b/m.test(src)) return false;
      return src.split('\n').some((ln) => /[^._a-zA-Z]global\.[A-Za-z]/.test(ln) && !/typeof global\b/.test(ln));
    });
expect(bad, '`global` pelado en: ' + bad.join(', ')).toEqual([]);
  });
it('flags del body solo por el escritor único (bodyFlags)', () => {
    const allowed = new Set([join(root, 'src', 'store', 'slices', 'bodyFlags.ts')]);
    const re = /document\.(body|documentElement)\.classList/;
    const bad = files.filter((p) => !allowed.has(p) && re.test(codeOf(p)));
expect(bad, 'body.classList fuera del slice: ' + bad.join(', ')).toEqual([]);
  });
it('docs de arranque sin capa hardcodeada', async () => {

    const { docsRoot } = await import('./paths');
    const docs = ['README.md', 'README.es.md', 'CONTRIBUTING.md', 'CONTRIBUTING.es.md'].map((f) => join(docsRoot(), f));
    const res = [/C\d{1,3}\s+cerrada/i, /Última capa cerrada:\s*\*\*C/i, /última:\s*C\d+/i, /ACTUALIZADO[^\n]*\(C\d+\)/, /C0–C\d+\s+cerradas/];
    const bad: string[] = [];
    for (const p of docs) {
      const txt = readFileSync(p, 'utf8');
      for (const re of res) {
        if (re.test(txt)) bad.push(p + ' :: ' + String(txt.match(re)).slice(0, 60));
      }
    }
expect(bad, 'capa hardcodeada en: ' + bad.join(' | ')).toEqual([]);
  });
it('dominios React-first (intel, comercial) sin dangerouslySetInnerHTML', () => {

    const first = files.filter((p) => p.includes(join('domains', 'intel')) || p.includes(join('domains', 'comercial')));
    const bad = first.filter((p) => /dangerouslySetInnerHTML/.test(codeOf(p)));
expect(bad, 'dangerously en React-first: ' + bad.join(', ')).toEqual([]);
  });
it('dangerouslySetInnerHTML pineado: solo zonas auditadas', () => {

    const allowed = new Set(
      [] as string[],
    );
    const found = files.filter((p) => /dangerouslySetInnerHTML/.test(codeOf(p)));
    const bad = found.filter((p) => !allowed.has(p));
expect(bad, 'dangerously fuera de allowlist: ' + bad.join(', ')).toEqual([]);
expect(found.length, 'zonas dangerously inesperadas (allowlist desfasada)').toBe(allowed.size);
  });
it('insertAdjacentHTML/outerHTML pineados: solo builders auditados', () => {

    const allowed = new Set(
      [] as string[],
    );
    const found = files.filter((p) => /insertAdjacentHTML|outerHTML\s*=/.test(codeOf(p)));
    const bad = found.filter((p) => !allowed.has(p));
expect(bad, 'insertAdjacentHTML fuera de allowlist: ' + bad.join(', ')).toEqual([]);
expect(found.length, 'zonas insertAdjacentHTML inesperadas (allowlist desfasada)').toBe(allowed.size);
  });
it('sinks crudos por renderRichHtml (sin parse, allowlist)', () => {

    const sinks = [
'domains/genera/tallerview.tsx',
'domains/comercial/comercial-crm.ts',
    ].map((f) => join(root, 'src', ...f.split('/')));
    const bad = sinks.filter((p) => !/renderRichHtml/.test(codeOf(p)));
expect(bad, 'sink sin renderRichHtml: ' + bad.join(', ')).toEqual([]);
  });
it('0 style={{...}} inline (estáticos van a clases u-*)', () => {

    const bad = files.filter((p) => /style=\{\{/.test(codeOf(p)));
expect(bad, 'style inline en: ' + bad.join(', ')).toEqual([]);
  });
it('ciclos de imports con techo (SPLIT: code-split por vista exige DAG)', () => {

    const MADGE_CEILING = 0;
    const runMadge = (): number => {
      try {
        const out = execFileSync('node', ['node_modules/madge/bin/cli.js', '--extensions', 'ts,tsx', '--circular', 'src/main.tsx'], { cwd: root, encoding: 'utf8', timeout: 180000 });
        return String(out).split('\n').filter((ln: string) => /^\d+\)/.test(ln.trim())).length;
      } catch (e: any) {

        const out = String((e && e.stdout) || '');
        if (/Found .* circular/.test(out) || /^\d+\)/m.test(out))
          return out.split('\n').filter((ln: string) => /^\d+\)/.test(ln.trim())).length;
        return -1;
      }
    };

    let n = runMadge();
    if (n < 0) n = runMadge();
expect(n, 'madge no ejecutable (¿npm install?)').toBeGreaterThanOrEqual(0);
expect(n, 'ciclos por encima del techo ' + MADGE_CEILING + ' (revisar aristas nuevas)').toBeLessThanOrEqual(MADGE_CEILING);
  }, 60000);
it('0 dispatch dinámico por globalThis (registry-only)', () => {

    const ev = join(root, 'src', 'lib', 'events.ts');
expect(/global\[\s*act\s*\]/.test(codeOf(ev)), 'fallback global[act] en events.ts').toBe(false);
  });
it('globalThis sin dispatch dinámico ni escrituras', () => {

    const dyn = files.filter((p) => /globalThis as unknown as Record<string,\s*unknown>\)\s*\[/.test(codeOf(p)));
expect(dyn, 'dispatch dinámico en: ' + dyn.join(', ')).toEqual([]);
    const wr = files.filter((p) => /globalThis\.[A-Za-z_$][\w$]*\s*=[^=]/.test(codeOf(p)));
expect(wr, 'escritura bare en: ' + wr.join(', ')).toEqual([]);
  });
it('0 persistencia síncrona en dominios (hot paths a debounced)', () => {

    const bad = files.filter((p) => /_?persistDirect\(/.test(codeOf(p)));
expect(bad, 'persist sync fuera de lib: ' + bad.join(', ')).toEqual([]);
  });
it('io/ sin DOM-search (piloto React puro)', () => {
    const ioFiles = files.filter((p) => p.includes(join('domains', 'io')) && !p.endsWith('OvResults.tsx'));
    const bad = ioFiles.filter((p) => /querySelector|getElementById|getElementsBy/.test(codeOf(p)));
expect(bad, 'DOM-search en io/: ' + bad.join(', ')).toEqual([]);
  });
it('Los eventos se delegan mediante data-act', () => {

    const badFn = files.filter((p) => /upgradeInlineOnclicks/.test(codeOf(p)));
expect(badFn, 'upgrade onclick vivo en: ' + badFn.join(', ')).toEqual([]);
    const badEmit = files.filter((p) => /onclick\s*=/.test(codeOf(p)));
expect(badEmit, 'emisores onclick en: ' + badEmit.join(', ')).toEqual([]);
  });
it('Longitud de línea limitada a 1000 caracteres', () => {

    const MAXLEN = 1000;
    const bad: string[] = [];
    for (const p of files) {
      const ls = readFileSync(p, 'utf8').split('\n');
      for (let i = 0; i < ls.length; i++) {
        if (ls[i].length > MAXLEN) bad.push(p + ':' + (i + 1) + ' (' + ls[i].length + ')');
      }
    }
expect(bad, 'líneas >1000: ' + bad.join(', ')).toEqual([]);
  });
it('access.ts no fusiona valores del Vault (solo centinela)', () => {
    const p = join(root, 'src', 'lib', 'access.ts');
    const c = codeOf(p);
expect(c.indexOf('serverKeyCached') < 0, 'access.ts vuelve a leer valores del Vault').toBe(true);
expect(c.indexOf('serverCachedProviders') < 0, 'access.ts vuelve a fusionar Vault').toBe(true);
expect(c.indexOf("'vault'") >= 0, 'access.ts perdió el centinela').toBe(true);
  });
it('transports con secreto pasan por sbOn/provFetch', () => {
    const need = [
      ['domains/genera/ai-call.ts', 'sbOnDirect'],
      ['domains/genera/ai-google.ts', 'sbOnDirect'],
      ['domains/genera/ai-mistral.ts', 'sbOnDirect'],
      ['domains/genera/models-providers.ts', 'supabaseReady'],
      ['domains/genera/models-remote-sync.ts', 'sbOnDirect'],
      ['domains/genera/media-run.ts', 'sbOnDirect'],
      ['domains/genera/media-providers.ts', 'sbOnDirect'],
      ['domains/genera/voice.ts', 'sbOnDirect'],
      ['domains/genera/ai-keys.ts', 'sbOnDirect'],
      ['domains/genera/shops-run.ts', 'sbOnDirect'],
      ['domains/captura/geoscan.ts', '_sbOn'],
      ['domains/captura/ds-async.ts', 'sbOnDirect'],
      ['domains/captura/fuentes.ts', '_sbOn'],
      ['domains/captura/finder.tsx', '_sbOn'],
      ['domains/intel/adapters.ts', 'sbOnDirect'],
      ['domains/intel/enrich-run.ts', 'sbOnDirect'],
      ['domains/intel/intel-net.ts', '_sbOn'],
      ['domains/sistema/misc.tsx', 'sbOnDirect'],
      ['domains/comercial/mensajeria-run.ts', '_sbOn'],
      ['domains/comercial/comercial-sms.ts', '_sbOn'],
    ];
    const bad = need.filter(function ([f, mark]) {
      try {
        return codeOf(join(root, 'src', f)).indexOf(mark) < 0;
      } catch {
        return true;
      }
    });
expect(bad.map(function ([f]) { return f; }), 'transports sin puerta SB: ' + JSON.stringify(bad)).toEqual([]);
  });
});
