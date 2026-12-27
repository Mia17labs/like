
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ANSI = /\x1b\[[0-9;]*m/g;

export function fullVerdict(exitCode, log) {
  const txt = String(log || '').replace(ANSI, '');
  if (Number(exitCode) !== 0) return { ok: false, why: 'exit ' + exitCode };
  if (!/^\s*Tests\s+.*\d+ passed/m.test(txt)) return { ok: false, why: 'missing test summary' };
  if (/\d+ failed/.test(txt)) return { ok: false, why: 'failed tests' };
  if (/Unhandled (Errors?|Rejection)/i.test(txt)) return { ok: false, why: 'unhandled errors' };
  return { ok: true, why: '' };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let log = '';
  try {
    log = readFileSync(process.argv[3], 'utf8');
  } catch {
    log = '';
  }
  const v = fullVerdict(process.argv[2], log);
  if (!v.ok) console.log('FULL red: ' + v.why);
  process.exit(v.ok ? 0 : 1);
}
