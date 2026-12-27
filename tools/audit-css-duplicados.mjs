#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cssPath = path.join(here, '..', 'react', 'public', 'css', 'tail.css');

const raw = fs.readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ');

const blocks = [];
let depth = 0;
let sel = '';
let selLine = 1;
let buf = '';
let isAt = false;

for (let i = 0, ln = 1; i < raw.length; i++) {
  const c = raw[i];
  if (c === '\n') ln++;
  if (c === '{') {
    depth++;
    if (depth === 1) {
      sel = buf.replace(/\s+/g, ' ').trim();
      isAt = sel.startsWith('@');
      selLine = ln;
      buf = '';
    }
    continue;
  }
  if (c === '}') {
    depth--;
    if (depth === 0) {
      if (!isAt && sel) blocks.push({ sel, line: selLine });
      sel = '';
      isAt = false;
      buf = '';
    }
    continue;
  }
  if (depth === 0) {
    if (c === ';') { buf = ''; continue; } 
    if (isAt) { continue; }                 
    if (/[{}]/.test(c)) continue;
    buf += c;
    if (buf.startsWith('@')) isAt = true;
  }
}

const seen = new Map();
for (const b of blocks) {
  if (!b.sel) continue;
  const arr = seen.get(b.sel) || [];
  arr.push(b.line);
  seen.set(b.sel, arr);
}
const dups = [...seen.entries()].filter(([, v]) => v.length > 1);

const impCount = (raw.match(/!important/g) || []).length;

console.log('AUDIT-CSS-DUPLICATES · ' + path.basename(cssPath) + ' · ' + blocks.length + ' top-level rules');
console.log('  !important: ' + impCount + ' (baseline only goes down)');
console.log('  duplicate top-level selectors: ' + dups.length);
for (const [sel, arr] of dups) console.log('   • ' + arr.length + '× ' + sel + ' (lines ' + arr.join(', ') + ')');
if (!dups.length) console.log('   (none) — no duplicate top-level selectors');
