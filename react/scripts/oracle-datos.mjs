import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { compareMetrics, printComparison } from './oracle-lib.mjs';

const ROOT = resolve(join(dirname(process.argv[1] ?? '.'), '..'));
const SRC = join(ROOT, 'src');
const BASE = join(ROOT, 'scripts', 'oracle-datos-baseline.json');

function walk(dir, acc = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (e !== 'node_modules') walk(p, acc); }
    else if ((p.endsWith('.ts') || p.endsWith('.tsx')) && !p.endsWith('.d.ts')) acc.push(p);
  }
  return acc;
}
function codeLines(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n').map((ln) => {
      const prot = ln.replace(/:\/\//g, 'PROTOslashslash');
      const ci = prot.indexOf('//');
      const cut = ci >= 0 ? prot.slice(0, ci) : prot;
      return cut.replace(/PROTOslashslash/g, '://');
    }).filter((ln) => ln.trim().length > 0).join('\n');
}
const noTest = walk(SRC).filter((f) => !f.includes('__tests__'));
const files = {};
for (const f of noTest) files[f] = codeLines(readFileSync(f, 'utf8'));
const rel = (f) => f.replace(ROOT + '/', '');

function census(re, label) {
  const hits = [];
  for (const f of noTest) {
    const m = files[f].match(re);
    if (m) hits.push(rel(f) + ':' + m.length);
  }
  return { total: hits.reduce((n, h) => n + parseInt(h.split(':').pop(), 10), 0), hits };
}

const seedFicticios = census(/u-com-1|u-com-2|Demo Propietario|Marco Rossi|Ana Jefe|Bar Pepe/g, 'seed');
const miaLocal = census(/mialike\.local/g, 'mialike.local');
const exampleCom = census(/example\.com/g, 'example.com');
const geoMaps = census(/madrid:\s*'ES'|roma:\s*'IT'|rome:\s*'IT'|lisbo[an]:\s*'PT'|barcelona:\s*'ES'|valencia:\s*'ES'|sevilla:\s*'ES'/gi, 'geomaps');
const nationalZones = census(/NATIONAL_ZONES|NATIONAL_ZONE\b/g, 'national');
const fallbacks = census(/\|\|\s*'[^']*(Madrid|Barcelona|example\.com|mialike\.local|Bar Pepe|Acme)[^']*'/g, 'fallbacks');

const snap = {
  fecha: new Date().toISOString().slice(0, 10),
  seedFicticios: seedFicticios.total,
  mialikelocal: miaLocal.total,
  exampleCom: exampleCom.total,
  geoMaps: geoMaps.total,
  nationalZones: nationalZones.total,
  fallbacksFabrica: fallbacks.total,
  detalle: {
    seedFicticios: seedFicticios.hits,
    mialikelocal: miaLocal.hits,
    exampleCom: exampleCom.hits,
    geoMaps: geoMaps.hits,
    nationalZones: nationalZones.hits,
    fallbacksFabrica: fallbacks.hits,
  },
};

const mode = process.argv[2];
if (mode === '--save') {
  writeFileSync(BASE, JSON.stringify(snap, null, 1) + '\n');
  console.log('data baseline saved to scripts/oracle-datos-baseline.json');
} else if (mode === '--diff' || mode === '--check') {
  
  if (!existsSync(BASE)) {
    console.log('no data baseline; run --save first');
    process.exit(1);
  }
  const base = JSON.parse(readFileSync(BASE, 'utf8'));
  const cmp = compareMetrics(snap, base, { ignore: ['fecha', 'detalle'] });
  const anyChange = printComparison(cmp, { clean: 'ORACLE-DATA: no changes vs baseline', header: 'ORACLE-DATA diff vs baseline:' });
  if (anyChange) console.log(JSON.stringify(snap.detalle, null, 1));
  if (mode === '--check' && cmp.regressed.length) process.exit(1);
} else {
  console.log(JSON.stringify(snap, null, 1));
}
