#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(here, '..', 'react', 'src');

const SRC_METRIC = /score|rating|probabilit|%|kpi|mrr|roi|revenue|ingreso|percent|conversion/i;

const SPLIT_HINT = /(duration|layout|exec|cpu)/i;

function* files(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name === '__tests__') continue; yield* files(p); continue; }
    if (!/\.(ts|tsx)$/.test(e.name)) continue;
    yield p;
  }
}

const out = { date: new Date().toISOString().slice(0, 10), idGen: [], seedGen: [], hash: [], suspicious: [] };
const push = (arr, rel, ln, text, tag) => arr.push({ f: rel, l: ln, t: text.trim().slice(0, 180), tag });

for (const f of files(srcDir)) {
  const rel = path.relative(path.join(here, '..'), f);
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((raw, i) => {
    const ln = i + 1;
    if (Math.random !== undefined && raw.includes('Math.random(')) {
      const near = lines.slice(Math.max(0, i - 3), i + 4).join('\n');
      const metricNear = SRC_METRIC.test(near) && !SPLIT_HINT.test(near);
      const funcNear = (raw.includes("'") || raw.includes('"')) && /id|key|seed|nonce|token/i.test(raw);
      if (metricNear && !funcNear) push(out.suspicious, rel, ln, raw, 'random-near-metric');
      else push(funcNear || /seed/i.test(raw) ? out.seedGen : out.idGen, rel, ln, raw, funcNear ? 'seed-param' : 'id-gen');
    }
    if (raw.includes('charCodeAt(')) {
      const near = lines.slice(Math.max(0, i - 3), i + 4).join('\n');
      if (SRC_METRIC.test(near) && !SPLIT_HINT.test(near)) push(out.suspicious, rel, ln, raw, 'hash-near-metric');
      else push(out.hash, rel, ln, raw, 'hash-det');
    }
  });
}

const json = process.argv.includes('--json');
const sum = { idGen: out.idGen.length, seedGen: out.seedGen.length, hash: out.hash.length, suspicious: out.suspicious.length };
if (json) process.stdout.write(JSON.stringify(out, null, 1));
else {
  console.log('AUDIT-DATA-PATTERNS ' + out.date);
  console.log('  idGen (random/ts ids, legitimate): ' + sum.idGen);
  console.log('  seedGen (generation seeds, legitimate): ' + sum.seedGen);
  console.log('  deterministic hash with a purpose (legitimate if it produces no metric): ' + sum.hash);
  console.log('  SUSPICIOUS (read and classify by hand): ' + sum.suspicious);
  for (const s of out.suspicious) console.log('   • ' + s.tag + ' ' + s.f + ':' + s.l + ' → ' + s.t);
  if (!out.suspicious.length) console.log('   (none) — census with no fabricated metrics');
}
