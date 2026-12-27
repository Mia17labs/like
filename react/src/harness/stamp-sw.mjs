
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REACT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(REACT, 'dist');
const PH = '__MIALIKE_SW_VERSION__';

const css = join(DIST, 'styles.css');
const html = join(DIST, 'index.html');
const sw = join(DIST, 'sw.js');
for (const f of [css, html, sw]) {
  if (!existsSync(f)) {
    console.error('[stamp-sw] missing ' + f + ' — build first?');
    process.exit(1);
  }
}
const cssDir = join(DIST, 'css');
const h = createHash('sha1').update(readFileSync(css));
if (existsSync(cssDir)) for (const f of readdirSync(cssDir).filter((n) => n.endsWith('.css')).sort()) h.update(readFileSync(join(cssDir, f)));
const digest = h
  .update(readFileSync(html))
  .digest('hex')
  .slice(0, 12);
const version = 'mialike-' + digest;
const body = readFileSync(sw, 'utf8');
if (body.includes(PH)) {
  writeFileSync(sw, body.split(PH).join(version));
  console.log('[stamp-sw] ' + version);
} else {
  const m = body.match(/const VERSION = '(mialike-[0-9a-f]{12})';/);
  if (!m || m[1] !== version) {
    console.error('[stamp-sw] dist/sw.js is stale (has ' + (m ? m[1] : '??') + ', expected ' + version + ') — rebuild');
    process.exit(1);
  }
  console.log('[stamp-sw] ok ' + version + ' (already stamped)');
}
