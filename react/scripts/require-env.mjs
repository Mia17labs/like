
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const envFile = resolve(here, '..', '.env');

function fromFile() {
  if (!existsSync(envFile)) return {};
  const out = {};
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

const fileEnv = fromFile();
const pick = (k) => String(process.env[k] || fileEnv[k] || '').trim();

const url = pick('VITE_SUPABASE_URL');
const key = pick('VITE_SUPABASE_ANON_KEY');

const miss = [];
if (!/^https:\/\/[a-z0-9.-]+/i.test(url)) miss.push('VITE_SUPABASE_URL');
if (key.length < 30) miss.push('VITE_SUPABASE_ANON_KEY');

if (miss.length) {
  console.error('');
  console.error('BUILD ABORTED — prebuild env guard: missing ' + miss.join(', '));
  console.error('  .env checked: ' + envFile + (existsSync(envFile) ? ' (exists)' : ' (missing)'));
  console.error('  Repo recipe: cp .env.example .env && npm run build && rm .env');
  console.error('  In CI: repo secrets VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  console.error('');
  process.exit(1);
}

console.log('prebuild env guard: OK (VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY present)');
