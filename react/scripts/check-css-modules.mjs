// check-css-modules.mjs — css/*.css modules must live inside @layer base.
// tail.css is the legacy overrides stylesheet and is exempt from this guard.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(join(dirname(process.argv[1] ?? '.'), '..'));
const DIR = join(ROOT, 'public', 'css');
const legacy = new Set(['tail.css']);
const bad = [];
let checked = 0;
for (const name of readdirSync(DIR).filter((n) => n.endsWith('.css')).sort()) {
  if (legacy.has(name)) continue;
  const text = readFileSync(join(DIR, name), 'utf8').trim();
  checked++;
  if (!/^@layer\s+base\s*\{/.test(text) || !text.endsWith('}')) {
    bad.push('public/css/' + name);
  }
}
if (bad.length) {
  console.error('CSS without @layer base: ' + bad.join(', '));
  process.exit(1);
}
console.log('css modules OK (' + checked + ' in @layer base; legacy: tail.css)');
