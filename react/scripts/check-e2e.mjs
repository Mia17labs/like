// check-e2e.mjs — split specs (<= 35 tests per file), no .only/.skip/.fixme.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const E2E = join(ROOT, 'e2e');
const MAX_TESTS = 35;
const bad = [];
let specs = 0;
let total = 0;
let maxSeen = 0;

for (const name of readdirSync(E2E).filter((n) => n.endsWith('.spec.mjs')).sort()) {
  specs++;
  const text = readFileSync(join(E2E, name), 'utf8');
  const tests = (text.match(/^test\s*\(/gm) || []).length;
  total += tests;
  maxSeen = Math.max(maxSeen, tests);
  if (tests > MAX_TESTS) bad.push(`${name}: ${tests} tests > ${MAX_TESTS}`);
  if (/\b(?:test|it|describe)\.(?:only|skip|fixme)\b/.test(text)) {
    bad.push(`${name}: uses .only/.skip/.fixme`);
  }
}

if (bad.length) {
  console.error('e2e out of guard:\n- ' + bad.join('\n- '));
  process.exit(1);
}
console.log(`e2e OK (${specs} specs, ${total} tests; max ${maxSeen}/${MAX_TESTS} per spec)`);
