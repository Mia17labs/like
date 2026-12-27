import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { compareMetrics, printComparison } from './oracle-lib.mjs';

const ROOT = resolve(join(dirname(process.argv[1] ?? '.'), '..'));
const SRC = join(ROOT, 'src');
const BASE = join(ROOT, 'scripts', 'oracle-w3-baseline.json');

function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== 'node_modules') walk(p, acc); }
    else if ((p.endsWith('.ts') || p.endsWith('.tsx') || p.endsWith('.mjs')) && !p.endsWith('.d.ts')) acc.push(p);
  }
  return acc;
}
function codeLines(f) {
  const out = [];
  let block = false;
  for (const ln of readFileSync(f, 'utf8').split('\n')) {
    let s = ln;
    if (!block) {
      const t = s.trim();
      if (t.startsWith('//')) continue;
      const bi = s.indexOf('/*');
      if (bi >= 0) {
        const ei = s.indexOf('*/', bi + 2);
        s = ei >= 0 ? s.slice(0, bi) + s.slice(ei + 2) : s.slice(0, bi);
        if (ei < 0) block = true;
      }
      if (!s.trim()) continue;
      out.push(s);
    } else {
      const ei = s.indexOf('*/');
      if (ei < 0) continue;
      block = false;
      s = s.slice(ei + 2);
      if (s.trim()) out.push(s);
    }
  }
  return out;
}
const noTest = walk(SRC).filter((f) => !f.includes('__tests__') && !f.includes('/harness/'));
const code = noTest.flatMap(codeLines).join('\n');

const sGlobalThis = (code.match(/globalThis\.S\b/g) || []).length;
const gcNames = new Set([...code.matchAll(/_gc[A-Za-z0-9_]*\.[A-Za-z_$][\w$]*/g)].map((m) => m[0]));
let gcPublishes = 0;
for (const ln of code.split('\n')) {
  const s = ln.replace(/'[^']*'/g, "''").replace(/"[^"]*"/g, '""');
  if (/\b(_gc[A-Za-z0-9_]*|scope[A-Z][A-Za-z0-9_]*|_g[A-Z][A-Za-z0-9_]*)\.[A-Za-z_$][\w$]*\s*=(?!=|>)/.test(s)) gcPublishes++;
}
let miaPublishes = 0;
for (const ln of code.split('\n')) {
  if (/(^|[^.\w$])(global\.)?MIALIKE\.\w+\s*=(?!=|>)|\.MIALIKE\s*=(?!=|>)/.test(ln)) miaPublishes++;
}
const catalogDeadBranch = (code.match(/MIALIKE\.Catalog/g) || []).length;
const sinkInsert = (code.match(/insertAdjacentHTML/g) || []).length;
const sinkFragment = (code.match(/createContextualFragment/g) || []).length;
const sinkDanger = (code.match(/dangerouslySetInnerHTML/g) || []).length;
const windowS = (code.match(/window\.S\b/g) || []).length;
const miaHarness = (code.match(/__miaHarness/g) || []).length;
let cssLines = 0, cssImportant = 0;
try {
  const css = readFileSync(join(ROOT, 'public', 'styles.css'), 'utf8');
  cssLines = css.split('\n').length;
  cssImportant = (css.match(/!important/g) || []).length;
} catch { /* */ }

const snap = {
  fecha: new Date().toISOString().slice(0, 10),
  sGlobalThis,
  gcNombres: gcNames.size,
  gcPublishes,
  miaPublishes,
  catalogDeadBranch,
  sinkInsert,
  sinkFragment,
  sinkDanger,
  windowS,
  miaHarness,
  cssLines,
  cssImportant,
};

const mode = process.argv[2];
if (mode === '--save') {
  writeFileSync(BASE, JSON.stringify(snap, null, 1) + '\n');
  console.log('W3 baseline saved to scripts/oracle-w3-baseline.json');
} else if (mode === '--diff' || mode === '--check') {
  
  if (!existsSync(BASE)) {
    console.log('no W3 baseline; run --save first');
    process.exit(1);
  }
  const base = JSON.parse(readFileSync(BASE, 'utf8'));
  const cmp = compareMetrics(snap, base, { ignore: ['fecha'] });
  printComparison(cmp, { clean: 'ORACLE-W3: no changes vs baseline', header: 'ORACLE-W3 diff vs baseline:' });
  if (mode === '--check' && cmp.regressed.length) process.exit(1);
} else {
  console.log(JSON.stringify(snap, null, 1));
}
