
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'module';

const here = dirname(fileURLToPath(import.meta.url));
const react = resolve(here, '..');
const dist = join(react, 'dist');

let fail = 0;
function bad(msg) {
  fail = 1;
  console.error('SMOKE-FAIL ' + msg);
}

const idxPath = join(dist, 'index.html');
if (!existsSync(idxPath)) {
  bad('dist/index.html does not exist (build before smoke testing)');
}
const idxHtml = existsSync(idxPath) ? readFileSync(idxPath, 'utf8') : '';
const entry = (idxHtml.match(/assets\/index-[\w-]+\.js/) || [])[0];
if (!entry) bad('index.html does not reference assets/index-*.js');
else console.log('SMOKE entry: ' + entry);

function walk(dir, out) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const files = existsSync(dist) ? walk(dist, []) : [];
const envFiles = files.filter((p) => /(^|\/)\.env/i.test(p.slice(dist.length)));
if (envFiles.length) bad('dist contains .env file(s): ' + envFiles.join(', '));

let hasSb = false;
for (const p of files) {
  if (!/\.js$/.test(p)) continue;
  try {
    if (readFileSync(p, 'utf8').indexOf('supabase.co') >= 0) {
      hasSb = true;
      console.log('SMOKE config host present in: ' + p.slice(dist.length + 1));
      break;
    }
  } catch {
    /* */
  }
}
if (!hasSb) bad('no chunk in dist carries the Supabase host (env not embedded → silent bundle)');

const port = 8903;
const srv = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], {
  cwd: react,
  stdio: 'ignore',
  detached: true,
});
async function killSrv() {
  try {
    process.kill(-srv.pid, 'SIGTERM');
  } catch {
    /* noop */
  }
}

try {
  if (fail) throw new Error('previous failures');
  const req = createRequire(join(react, 'package.json'));
  const { chromium } = req('playwright-core');
  const b = await chromium.launch();
  const pg = await b.newPage();
  let sawAuth = false;
  pg.on('request', (r) => {
    if (String(r.url()).indexOf('/auth/v1/token') >= 0) sawAuth = true;
  });

  let serving = false;
  for (let i = 0; i < 40 && !serving; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      const st = await fetch('http://127.0.0.1:' + port + '/', { signal: AbortSignal.timeout(1500) });
      if (st.ok) serving = true;
    } catch {
      /* */
    }
  }
  if (!serving) bad('preview did not start on :' + port);
  else {
    await pg.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await pg.fill('#loginUser', 'smoke@mialike.invalid').catch((e) => bad('gate without #loginUser: ' + e));
    await pg.fill('#loginPass', 'not-the-password').catch((e) => bad('gate without #loginPass: ' + e));
    await pg.click('#loginBtn').catch((e) => bad('gate without #loginBtn: ' + e));
    for (let i = 0; i < 60 && !sawAuth; i++) await new Promise((r) => setTimeout(r, 200));
    if (!sawAuth) bad('built login does not call /auth/v1/token (silent bundle: no env)');
    else console.log('SMOKE-OK auth request observed in the BUILT app');
  }
  await b.close();
} catch (e) {
  if (!fail) bad('live smoke: ' + String((e && e.message) || e).slice(0, 140));
} finally {
  
  await killSrv();
}

if (fail) process.exit(1);
console.log('SMOKE-OK full dist');
