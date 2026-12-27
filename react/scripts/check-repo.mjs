// check-repo.mjs — nothing forbidden committed, active ignores and no obvious secrets.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const REPO = resolve(ROOT, '..');

const tracked = execFileSync('git', ['-C', REPO, 'ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const bad = [];
const forbiddenDir = /(^|\/)(?:node_modules|dist|coverage|test-results|playwright-report|\.playwright-mcp|__MACOSX|\.temp)(\/|$)/;
const binaryExt = /\.(?:png|jpe?g|gif|webp|ico|woff2?|ttf|eot|pdf|mp4|mov|zip)$/i;

for (const rel of tracked) {
  const base = rel.split('/').pop() || '';
  if (
    (base === '.env' || base.startsWith('.env.')) &&
    base !== '.env.example'
  ) {
    bad.push(`committed environment file: ${rel}`);
  }
  if (forbiddenDir.test(rel) || /(^|\/)(?:server\/data|client\/data|supabase\/\.temp)\//.test(rel)) {
    bad.push(`committed artifact/data: ${rel}`);
  }
  if (/\.(?:tgz|log)$/i.test(rel) || base === '.DS_Store') {
    bad.push(`committed artifact: ${rel}`);
  }
  if (!binaryExt.test(rel) && existsSync(join(REPO, rel))) {
    const raw = readFileSync(join(REPO, rel));
    if (!raw.includes(0)) {
      const text = raw.toString('utf8');
      const secretPatterns = [
        ['private key', /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/],
        ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/],
        ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{20,}\b/],
        ['AWS key', /\bAKIA[0-9A-Z]{16}\b/],
        ['JWT', /\beyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/],
      ];
      for (const [label, re] of secretPatterns) {
        if (re.test(text)) bad.push(`possible secret (${label}): ${rel}`);
      }
    }
  }
}

const ignoreSamples = [
  '.env',
  'react/.env',
  'react/.env.local',
  'react/dist/index.html',
  'react/node_modules/x.js',
  'react/coverage/index.html',
  'react/test-results/x.json',
  'react/server/data/secret.json',
  'server/data/secret.json',
  '.DS_Store',
  'foo.tgz',
  'foo.log',
];
for (const sample of ignoreSamples) {
  try {
    execFileSync('git', ['-C', REPO, 'check-ignore', '-q', sample], { stdio: 'ignore' });
  } catch {
    bad.push(`.gitignore does not cover: ${sample}`);
  }
}

if (bad.length) {
  console.error('repo findings:\n- ' + [...new Set(bad)].join('\n- '));
  process.exit(1);
}
console.log(`repo OK (${tracked.length} tracked files; ${ignoreSamples.length} ignore rules)`);
