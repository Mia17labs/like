
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const BUDGET = join(ROOT, 'scripts', 'bundle-budget.json');

export function measure(dist = DIST) {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const initial = new Set();
  for (const m of html.matchAll(/(?:src|href)="\/?(assets\/[^"]+\.js)"/g)) initial.add(m[1]);
  const files = readdirSync(join(dist, 'assets')).filter((f) => f.endsWith('.js'));
  const out = { initialRaw: 0, initialGzip: 0, totalRaw: 0, totalGzip: 0, maxChunkRaw: 0, maxChunk: '', jsFiles: files.length };
  for (const f of files) {
    const buf = readFileSync(join(dist, 'assets', f));
    const gz = gzipSync(buf).length;
    out.totalRaw += buf.length;
    out.totalGzip += gz;
    if (initial.has('assets/' + f)) {
      out.initialRaw += buf.length;
      out.initialGzip += gz;
    }
    if (buf.length > out.maxChunkRaw) {
      out.maxChunkRaw = buf.length;
      out.maxChunk = f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '.js');
    }
  }
  return out;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  if (!existsSync(join(DIST, 'index.html'))) {
    console.error('BUNDLE: missing dist/ (run a build first)');
    process.exit(2);
  }
  const m = measure();
  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  console.log(`BUNDLE: initial ${kb(m.initialRaw)} (gzip ${kb(m.initialGzip)}) · total ${kb(m.totalRaw)} (gzip ${kb(m.totalGzip)}) · largest ${m.maxChunk} ${kb(m.maxChunkRaw)} · ${m.jsFiles} JS`);
  if (process.argv.includes('--update')) {
    const lim = {};
    for (const k of ['initialRaw', 'initialGzip', 'totalRaw', 'totalGzip', 'maxChunkRaw']) lim[k] = Math.ceil(m[k] * 1.03);
    writeFileSync(BUDGET, JSON.stringify({ medido: m, techo: lim }, null, 1) + '\n');
    console.log('BUNDLE: budget re-pinned');
    process.exit(0);
  }
  const b = JSON.parse(readFileSync(BUDGET, 'utf8')).techo;
  const over = Object.keys(b).filter((k) => m[k] > b[k]);
  if (over.length) {
    for (const k of over) console.error(`BUNDLE BROKEN ${k}: ${m[k]} > ceiling ${b[k]}`);
    process.exit(1);
  }
  console.log('BUNDLE: within budget');
}
