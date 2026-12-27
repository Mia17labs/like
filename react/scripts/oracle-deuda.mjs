import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { compareMetrics, printComparison } from './oracle-lib.mjs';

const ROOT = resolve(join(dirname(process.argv[1] ?? '.'), '..'));
const SRC = join(ROOT, 'src');
const BASE = join(ROOT, 'scripts', 'oracle-baseline.json');

function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== 'node_modules') walk(p, acc); }
    else if ((p.endsWith('.ts') || p.endsWith('.tsx') || p.endsWith('.mjs')) && !p.endsWith('.d.ts')) acc.push(p);
  }
  return acc;
}
function strip(ln) {
  let s = ln.replace(/'[^']*'/g, "''").replace(/"[^"]*"/g, '""').replace(/`[^`]*`/g, '``');
  const ci = s.indexOf('//');
  if (ci >= 0) s = s.slice(0, ci);
  return s;
}
const srcFiles = walk(SRC);
const noTest = srcFiles.filter((f) => !f.includes('__tests__'));
const bodies = noTest.map((f) => readFileSync(f, 'utf8'));
const joined = bodies.join('\n');

const gdts = readFileSync(join(SRC, 'globals.d.ts'), 'utf8');
const declares = [...gdts.matchAll(/^declare var ([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
const declaresPriv = [...gdts.matchAll(/^declare var (__[A-Za-z_$][\w$]*)/gm)].length;

const VENDOR = new Set(['L', 'puter', 'Intl', 'globalThis']);
const HARNESS_FNS = ['renderCurrentView', 'showView', 'mountView', 'doLogin', 'doLogout', 'goWebsFor', 'toggleGeoSource', 'geoSourceOn', 'openMapConnections', 'bkPickPlat', 'renderAdmin', 'renderTerm', 'renderSMM', 'addUser', 'termSend', 'termNewChat'];
let seamSown = new Set();
try {
  const testFiles = walk(SRC).filter((f) => f.includes('__tests__'));
  const e2eDir = join(ROOT, 'e2e');
  const e2eFiles = existsSync(e2eDir) ? walk(e2eDir) : [];
  const sowSrc = testFiles.map((f) => readFileSync(f, 'utf8')).join('\n') + e2eFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const m of sowSrc.matchAll(/\(globalThis as any\)\.([A-Za-z_$][\w$]*) =/g)) seamSown.add(m[1]);
  for (const m of sowSrc.matchAll(/(?<![\w$])g\.([A-Za-z_$][\w$]*) =/g)) seamSown.add(m[1]);
  for (const m of sowSrc.matchAll(/window\.([A-Za-z_$][\w$]*) =/g)) seamSown.add(m[1]);
} catch { /* */ }
const cat = { vendor: 0, harness: 0, seam: 0, resto: 0 };
for (const d of declares) {
  if (VENDOR.has(d)) cat.vendor++;
  else if (HARNESS_FNS.includes(d)) cat.harness++;
  else if (seamSown.has(d)) cat.seam++;
  else cat.resto++;
}

const gcUses = (joined.match(/_gc[A-Za-z0-9_]*/g) || []).length;
const gcFiles = new Set();
noTest.forEach((f, i) => { if (/_gc[A-Za-z0-9_]*/.test(bodies[i])) gcFiles.add(f); });
let gcPubs = 0;
for (const b of bodies) {
  for (const ln of b.split('\n')) {
    const s = strip(ln);
    if (/\b(_gc[A-Za-z0-9_]*|scope[A-Z][A-Za-z0-9_]*|_g[A-Z][A-Za-z0-9_]*)\.[A-Za-z_$][\w$]*\s*=(?!=|>)/.test(s)) gcPubs++;
  }
}
let sCode = 0;
for (const f of noTest) {
  if (!/src\/(domains|lib|core)\//.test(f) && !f.endsWith('src/boot.ts')) continue;
  for (const ln of readFileSync(f, 'utf8').split('\n')) {
    if (/__tests__/.test(f)) continue;
    const t = ln.trim();
    if (t.startsWith('*') || t.startsWith('//') || t.includes('/*')) continue;
    if (/[^._A-Za-z"'(\[]S\.[a-zA-Z_]/.test(ln)) sCode++;
  }
}
const boot = readFileSync(join(SRC, 'boot.ts'), 'utf8');
const bootStrict = (boot.match(/(window\.|\(globalThis\)\.|win\.)[A-Za-z_$][A-Za-z0-9_$]* *=/g) || []).length;
const bootCast = (boot.match(/\(window as unknown as Record<string, unknown>\)\.[A-Za-z_$][\w$]* *=/g) || []).length
  + (boot.match(/\(globalThis as unknown as Record<string, unknown>\)\.[A-Za-z_$][\w$]* *=/g) || []).length;
let e2eS = 0, e2eSV = 0;
try {
  const e2eFiles = walk(join(ROOT, 'e2e'));
  const ej = e2eFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
  e2eS = (ej.match(/window\.S\b/g) || []).length;
  e2eSV = (ej.match(/window\.showView\b/g) || []).length;
} catch { /* */ }
const byIdUses = (joined.match(/(?<![\w$])_?byId\(/g) || []).length;
const renderNodeUses = [];
for (const f of noTest) {
  const n = (readFileSync(f, 'utf8').match(/(?<![\w$.])renderNode\(/g) || []).length;
  if (n) renderNodeUses.push(f.replace(ROOT + '/', '') + ':' + n);
}
let anyTotal = -1;
try {
  const out = execSync('node src/harness/any-ceiling.mjs', { cwd: ROOT, encoding: 'utf8' });
  const m = out.match(/any:\s*(\d+)/);
  if (m) anyTotal = parseInt(m[1], 10);
} catch { /* */ }
let important = 0;
try {
  const css = readFileSync(join(ROOT, 'public', 'styles.css'), 'utf8');
  important = (css.match(/!important/g) || []).length;
} catch { /* */ }
let todos = 0;
for (const f of noTest) {
  for (const ln of readFileSync(f, 'utf8').split('\n')) {
    if (/\bTODO\b|\bFIXME\b|\bXXX\b|\bHACK\b/.test(ln) && !/file-picker-hack/i.test(ln)) todos++;
  }
}
let lcTextContent = 0;
for (const f of noTest) {
  for (const ln of readFileSync(f, 'utf8').split('\n')) {
    const s = ln.trim();
    if (s.startsWith('*') || s.startsWith('//')) continue;
    const m = ln.match(/\.textContent\s*=[^=]/g);
    if (m) lcTextContent += m.length;
  }
}
let maxLocProd = 0;
let maxLocFile = '';
for (const f of noTest) {
  const n = readFileSync(f, 'utf8').split('\n').length;
  if (n > maxLocProd) {
    maxLocProd = n;
    maxLocFile = f.replace(ROOT + '/', '');
  }
}

const snap = {
  fecha: new Date().toISOString().slice(0, 10),
  declares: declares.length,
  declaresPriv: declaresPriv,
  declaresCat: cat,
  gcUsos: gcUses,
  gcFicheros: gcFiles.size,
  gcPublishes: gcPubs,
  sCodigo: sCode,
  bridgePublishes: 0,
  bootPublishesEstrictos: bootStrict,
  bootPublishesCast: bootCast,
  bootPublishes: bootStrict + bootCast,
  e2eWindowS: e2eS,
  e2eShowView: e2eSV,
  byIdUsos: byIdUses,
  renderNodeCalls: renderNodeUses,
  anyNuevos: anyTotal,
  important,
  todoMarkers: todos,
  lcTextContent,
  maxLocProd,
  maxLocFile,
};

const mode = process.argv[2];
if (mode === '--save') {
  writeFileSync(BASE, JSON.stringify(snap, null, 1) + '\n');
  console.log('baseline saved to scripts/oracle-baseline.json');
} else if (mode === '--diff' || mode === '--check') {
  
  if (!existsSync(BASE)) {
    console.log('no baseline; run --save first');
    process.exit(1);
  }
  const base = JSON.parse(readFileSync(BASE, 'utf8'));
  const cmp = compareMetrics(snap, base, { ignore: ['fecha'] });
  printComparison(cmp, { clean: 'ORACLE: no changes vs baseline', header: 'ORACLE diff vs baseline:' });
  if (mode === '--check' && cmp.regressed.length) process.exit(1);
  if (mode === '--diff') {
    try {
      console.log(execSync('node scripts/oracle-datos.mjs --diff', { cwd: ROOT, encoding: 'utf8' }).trim());
    } catch { /* no data oracle */ }
    try {
      console.log(execSync('node scripts/oracle-w3.mjs --diff', { cwd: ROOT, encoding: 'utf8' }).trim());
    } catch { /* no W3 oracle */ }
    try {
      console.log(execSync('node scripts/oracle-lifecycle.mjs --diff', { cwd: ROOT, encoding: 'utf8' }).trim());
    } catch { /* no lifecycle oracle */ }
  }
} else {
  console.log(JSON.stringify(snap, null, 1));
}
