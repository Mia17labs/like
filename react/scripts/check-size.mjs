// check-size.mjs — E3-SPLIT: production (src/) and e2e without monolithic files.
// Limit: 30 KiB per file; above it, extract a module or function with a clear owner.
import { readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const LIMIT = 30 * 1024;
const bad = [];
let checked = 0;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === '__tests__' || name === 'dist') continue;
      walk(p, out);
    } else {
      out.push(p);
    }
  }
  return out;
}

for (const p of walk(join(ROOT, 'src'))) {
  if (!/\.(?:ts|tsx)$/.test(p) || p.endsWith('.d.ts') || p.includes('__tests__')) continue;
  checked++;
  const size = statSync(p).size;
  if (size > LIMIT) bad.push(`${relative(ROOT, p)}: ${size} bytes > ${LIMIT}`);
}

const e2eDir = join(ROOT, 'e2e');
for (const name of readdirSync(e2eDir)) {
  if (!name.endsWith('.mjs')) continue;
  const p = join(e2eDir, name);
  if (!statSync(p).isFile()) continue;
  checked++;
  const size = statSync(p).size;
  if (size > LIMIT) bad.push(`${relative(ROOT, p)}: ${size} bytes > ${LIMIT}`);
}

if (bad.length) {
  console.error('E3-SPLIT: extract a module/function before exceeding 30 KiB:\n- ' + bad.join('\n- '));
  process.exit(1);
}
console.log(`size OK (${checked} files <= 30 KiB)`);
