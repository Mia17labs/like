// check-docs.mjs — commands and links in canonical documentation really exist.
// Also requires every npm `check:*` script to be wired into gate-fast and gate-full.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const REPO = resolve(ROOT, '..');

const docs = [
  join(REPO, 'README.md'),
  join(REPO, 'README.es.md'),
  join(REPO, 'CONTRIBUTING.md'),
  join(REPO, 'CONTRIBUTING.es.md'),
  join(REPO, '.github', 'workflows', 'gate.yml'),
];

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const scripts = new Set(Object.keys(pkg.scripts || {}));
const bad = [];
let commands = 0;
let links = 0;

for (const file of docs) {
  if (!existsSync(file)) {
    bad.push(`missing document: ${file}`);
    continue;
  }
  const text = readFileSync(file, 'utf8');

  for (const m of text.matchAll(/npm run ([a-zA-Z0-9:._-]+)/g)) {
    commands++;
    if (!scripts.has(m[1])) bad.push(`${file}: npm run ${m[1]} does not exist in react/package.json`);
  }
  for (const m of text.matchAll(/\b(?:sh|bash)\s+(?:\.\.\/)?scripts\/([A-Za-z0-9._/-]+\.sh)/g)) {
    commands++;
    if (!existsSync(join(ROOT, 'scripts', m[1]))) bad.push(`${file}: missing scripts/${m[1]}`);
  }
  for (const m of text.matchAll(/\bnode\s+((?:scripts|src\/harness)\/[A-Za-z0-9._/-]+\.mjs)/g)) {
    commands++;
    if (!existsSync(join(ROOT, m[1]))) bad.push(`${file}: missing ${m[1]}`);
  }
  if (file.endsWith('.md')) {
    for (const m of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
      let target = m[1].trim().split(/\s+/)[0].replace(/^<|>$/g, '');
      if (!target || /^(https?:|mailto:|data:|#)/i.test(target)) continue;
      target = target.split('#')[0];
      if (!target) continue;
      links++;
      const abs = resolve(dirname(file), decodeURIComponent(target));
      if (!existsSync(abs)) bad.push(`${file}: broken link ${target}`);
    }
  }
}

for (const gate of ['gate-fast.sh', 'gate-full.sh']) {
  const path = join(ROOT, 'scripts', gate);
  const text = readFileSync(path, 'utf8');
  for (const name of [...scripts].filter((s) => s.startsWith('check:')).sort()) {
    if (!text.includes(`npm run ${name}`)) bad.push(`${gate}: missing npm run ${name}`);
  }
}

if (bad.length) {
  console.error('docs/guards not wired:\n- ' + [...new Set(bad)].join('\n- '));
  process.exit(1);
}
console.log(`docs OK (${docs.length} docs, ${commands} commands, ${links} links; ${scripts.size} npm scripts)`);
