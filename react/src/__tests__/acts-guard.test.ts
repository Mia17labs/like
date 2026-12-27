import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCAN_DIRS = ['domains', 'store', 'lib', 'core'].map((d) => join(root, 'src', d));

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
const files = [...SCAN_DIRS.flatMap((d) => walk(d)), ...walkRoot()];

function codeOnly(t: string): string {
  return t
    .split('\n')
    .filter((ln) => {
      const s = ln.trim();
      return !(s.startsWith('/*') || s.startsWith('*') || s.startsWith('//'));
    })
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}
const code: Array<[string, string]> = files.map((f) => [f, codeOnly(readFileSync(f, 'utf8'))]);

function grab(pat: RegExp): Set<string> {
  const out = new Set<string>();
  for (const [, t] of code) {
    const re = new RegExp(pat.source, 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(t))) {
      for (let i = 1; i < m.length; i++) {
        if (m[i]) out.add(m[i]);
      }
    }
  }
  return out;
}

const emitted = new Set<string>([
  ...grab(/data-act="([A-Za-z0-9_]+)"/),
  ...grab(/data-act=\{'([A-Za-z0-9_]+)'\}/),
  ...grab(/data-act=\{`([A-Za-z0-9_]+)`\}/),
  ...grab(/data-change-act="([A-Za-z0-9_]+)"/),
  ...grab(/data-change-act=\{'([A-Za-z0-9_]+)'\}/),
  ...grab(/act:\s*'([A-Za-z0-9_]+)'/),
]);
const registered = grab(/registerAct\('([A-Za-z0-9_]+)'/);
const resolvedStatic = new Set<string>([
  ...grab(/resolveAct\('([A-Za-z0-9_]+)'/),
  ...grab(/evFn\('([A-Za-z0-9_]+)'/),
]);

const wrappers = new Set<string>();
function fnBodies(t: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const starts: Array<[string, number]> = [];
  const reFn = /^(?:export\s+)?function (\w+)\([^)]*\)[^{]*\{/gm;
  let m: RegExpExecArray | null;
  while ((m = reFn.exec(t))) starts.push([m[1], m.index + m[0].length]);
  const reConst = /^(?:export\s+)?const (\w+) = \([^)]*\)[^=]*=> \{/gm;
  while ((m = reConst.exec(t))) starts.push([m[1], m.index + m[0].length]);
starts.sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < starts.length; i++) {
    const [name, start] = starts[i];
    const nextFn = i + 1 < starts.length ? starts[i + 1][1] : t.length;
    const close = t.indexOf('\n}', start);
    const end = close === -1 || close > nextFn ? nextFn : close;
out.push([name, t.slice(start, end)]);
  }
  return out;
}
for (const [, t] of code) {
  for (const [name, body] of fnBodies(t)) {
    if (/resolveAct\(\s*name\b/.test(body) || /evFn\(\s*name\b/.test(body)) wrappers.add(name);
  }
}
const dispatched = new Set<string>();
for (const w of wrappers) {
  for (const a of grab(new RegExp('\\b' + w + '\\(\\s*[\'"`]([A-Za-z0-9_]+)[\'"`]'))) dispatched.add(a);
}
const reached = new Set<string>([...resolvedStatic, ...dispatched]);

describe('acts-guard (bus por string con tipos en test)', () => {
it('todo data-act emitido tiene registerAct', () => {
    const orphans = [...emitted].filter((a) => !registered.has(a)).sort();
expect(orphans, 'data-act sin registerAct: ' + orphans.join(', ')).toEqual([]);
  });
it('todo registerAct tiene otra referencia (wiring dual directo+act es legítimo)', () => {

    const orphans = [...registered].filter((a) => {
      if (emitted.has(a) || reached.has(a)) return false;
      const pat = new RegExp('\\b' + a + '\\b');
      for (const [, t] of code) {
        for (const ln of t.split('\n')) {
          if (ln.includes('registerAct') || !pat.test(ln)) continue;
          return false;
        }
      }
      return true;
    }).sort();
expect(orphans, 'registerAct sin ninguna referencia: ' + orphans.join(', ')).toEqual([]);
  });
it('todo resolve estático/dispatcher/evFn apunta a act registrada', () => {
    const orphans = [...reached].filter((a) => !registered.has(a)).sort();
expect(orphans, 'resolve a act no registrada: ' + orphans.join(', ')).toEqual([]);
  });
});
