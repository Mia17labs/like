import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { compareMetrics, printComparison } from './oracle-lib.mjs';

const ROOT = resolve(join(dirname(process.argv[1] ?? '.'), '..'));
const SRC = join(ROOT, 'src');
const BASE = join(ROOT, 'scripts', 'oracle-lifecycle-baseline.json');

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
const lines = noTest.flatMap(codeLines);
const code = lines.join('\n');

const count = (re) => (code.match(re) || []).length;
const lcAddListener = count(/addEventListener/g);
const lcRemoveListener = count(/removeEventListener/g);
const lcSetTimeout = count(/setTimeout/g);
const lcSetInterval = count(/setInterval/g);
const lcClearTimeout = count(/clearTimeout/g);
const lcClearInterval = count(/clearInterval/g);
let lcPersistSync = 0;
let lcPersistDebounced = 0;
for (const ln of lines) {
  if (/persistDebounced/.test(ln)) {
    if (!/function persistDebounced\(/.test(ln)) lcPersistDebounced += (ln.match(/persistDebounced\(/g) || []).length;
    continue;
  }
  if (/function persist\(/.test(ln)) continue;
  lcPersistSync += (ln.match(/(?<![\w$])persist\(/g) || []).length;
}
const lcMutationObserver = count(/new MutationObserver/g);

const lcUseEffect = count(/useEffect\(/g);

let lcPersistWrappers = 0;
for (const ln of lines) {
  lcPersistWrappers += (ln.match(/_?persistDirect\(/g) || []).length;
}
let lcBootImports = 0;
try {
  const boot = readFileSync(join(SRC, 'boot.ts'), 'utf8');
  lcBootImports = boot.split('\n').filter((ln) => /^import /.test(ln)).length;
} catch { /* */ }
let lcExhaustiveDeps = -1;
try {
  const out = execSync('npx eslint src --format json', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const report = JSON.parse(out);
  lcExhaustiveDeps = report.reduce((n, f) => n + (f.messages || []).filter((m) => m.ruleId === 'react-hooks/exhaustive-deps').length, 0);
} catch (e) {
  console.error('ORACLE-LC: eslint json failed, no honest number');
  process.exit(2);
}

const snap = {
  fecha: new Date().toISOString().slice(0, 10),
  lcAddListener,
  lcRemoveListener,
  lcSetTimeout,
  lcSetInterval,
  lcClearTimeout,
  lcClearInterval,
  lcPersistSync,
  lcPersistDebounced,
  lcMutationObserver,
  lcUseEffect,
  lcPersistWrappers,
  lcBootImports,
  lcExhaustiveDeps,
};

const mode = process.argv[2];
if (mode === '--save') {
  writeFileSync(BASE, JSON.stringify(snap, null, 1) + '\n');
  console.log('LC baseline saved to scripts/oracle-lifecycle-baseline.json');
} else if (mode === '--diff' || mode === '--check') {
  
  if (!existsSync(BASE)) {
    console.log('no LC baseline; run --save first');
    process.exit(1);
  }
  const base = JSON.parse(readFileSync(BASE, 'utf8'));
  const cmp = compareMetrics(snap, base, { ignore: ['fecha'] });
  printComparison(cmp, { clean: 'ORACLE-LC: no changes vs baseline', header: 'ORACLE-LC diff vs baseline:' });
  if (mode === '--check' && cmp.regressed.length) process.exit(1);
} else {
  console.log(JSON.stringify(snap, null, 1));
}
