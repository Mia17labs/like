import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VENDOR = join(root, 'public', 'assets', 'puter.js');
const LOADER = join(root, 'src', 'lib', 'puter-sdk.ts');

describe('vendor Puter compatible con CSP', () => {
it('sin constructos eval-like (bloqueados por script-src)', () => {
    const src = readFileSync(VENDOR, 'utf8');
expect(src).not.toMatch(/\beval\s*\(/);
expect(src).not.toMatch(/new Function/);
expect(src).not.toMatch(/Function\("return/);
  });
it('SRI del loader coincide con el fichero vendorizado', () => {
    const loader = readFileSync(LOADER, 'utf8');
    const m = loader.match(/PUTER_SDK_SRI = '(sha384-[A-Za-z0-9+/=]+)'/);
expect(m).not.toBeNull();
    const digest = createHash('sha384').update(readFileSync(VENDOR)).digest('base64');
expect(m && m[1]).toBe(`sha384-${digest}`);
  });
it('connect-src e img-src sin wildcard https: (allowlist pineada)', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    const csp = html.match(/Content-Security-Policy" content="([^"]*)"/);
expect(csp).not.toBeNull();
    const pol = (csp && csp[1]) || '';
    const conn = (pol.match(/connect-src ([^;]*)/) || [])[1] || '';
    const img = (pol.match(/img-src ([^;]*)/) || [])[1] || '';
    for (const [name, dir, min] of [['connect', conn, 40], ['img', img, 5]] as Array<[string, string, number]>) {
      const toks = dir.trim().split(/\s+/);
      expect(toks.indexOf('https:') >= 0, name + '-src con wildcard https:').toBe(false);
      expect(toks.length, name + '-src recortado').toBeGreaterThan(min);
    }
    for (const h of ['graph.facebook.com', 'api.hunter.io', 'overpass-api.de', 'raw.githubusercontent.com', '*.supabase.co', 'api.puter.com']) {
      expect(conn.indexOf(h) >= 0, 'connect-src sin ' + h).toBe(true);
    }
    
    expect(img.indexOf('gstatic.com') >= 0, 'img-src sin gstatic (favicons s2)').toBe(true);
  });
});
