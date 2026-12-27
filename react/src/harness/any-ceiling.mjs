
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(root, 'src');
const BASE_FILE = join(root, 'src', 'harness', 'any-baseline.json');

function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e === '__tests__' || e === 'node_modules') continue;
      walk(p, acc);
    } else if ((p.endsWith('.ts') || p.endsWith('.tsx')) && !p.endsWith('.test.ts') && !p.endsWith('.test.tsx') && !p.endsWith('.d.ts')) acc.push(p);
  }
  return acc;
}

export function anyNodes(text, fileName = 'x.tsx') {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const out = [];
  (function visit(n) {
    if (n.kind === ts.SyntaxKind.AnyKeyword) out.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1);
    ts.forEachChild(n, visit);
  })(sf);
  return out;
}

function measure() {
  const byFile = {};
  let total = 0;
  for (const f of walk(SRC)) {
    const n = anyNodes(readFileSync(f, 'utf8'), f).length;
    if (n) byFile[relative(root, f)] = n;
    total += n;
  }
  return { total, byFile };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const cur = measure();
  if (process.argv.includes('--list')) {
    for (const f of walk(SRC)) for (const l of anyNodes(readFileSync(f, 'utf8'), f)) console.log(relative(root, f) + ':' + l);
  }
  if (process.argv.includes('--update')) {
    writeFileSync(BASE_FILE, JSON.stringify(cur, null, 1) + '\n');
    console.log('baseline updated: ' + cur.total);
    process.exit(0);
  }
  const base = JSON.parse(readFileSync(BASE_FILE, 'utf8'));
  const baseFiles = base.byFile || {};
  console.log(`any: ${cur.total} (base ${base.total}; AST, ${Object.keys(cur.byFile).length} files)`);
  const over = Object.entries(cur.byFile).filter(([f, n]) => n > (baseFiles[f] || 0));
  if (cur.total > base.total || over.length) {
    for (const [f, n] of over) console.error(`CEILING BROKEN ${f}: ${n} > base ${baseFiles[f] || 0}. Type new code or re-baseline with --update (with a log entry).`);
    if (cur.total > base.total) console.error(`CEILING BROKEN total: ${cur.total} > ${base.total}`);
    process.exit(1);
  }
  console.log('ceiling OK');
}
