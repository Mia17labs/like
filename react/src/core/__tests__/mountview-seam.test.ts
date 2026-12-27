import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { miaHarness, mountViewFn, publishHarness } from '../harness';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

function codeLines(src: string): string[] {
  const out: string[] = [];
  let block = false;
  for (const ln of src.split('\n')) {
    let s = ln;
    if (!block) {
      const t = s.trim();
      if (t.startsWith('//') || t.startsWith('*')) continue;
      const bi = s.indexOf('/*');
      if (bi >= 0) {
        const ei = s.indexOf('*/', bi + 2);
s = ei >= 0 ? s.slice(0, bi) + s.slice(ei + 2) : s.slice(0, bi);
        if (ei < 0) block = true;
      }
      if (!s.trim()) continue;
out.push(s);
    } else {
      const ei = s.indexOf('*/');
      if (ei < 0) continue;
block = false;
s = s.slice(ei + 2);
      if (s.trim()) out.push(s);
    }
  }
  return out;
}

describe('mountView 0 bare en src', () => {
it('viewRegistry publica al seam, sin pin bare', () => {
    const code = codeLines(readFileSync(join(root, 'src', 'viewRegistry.ts'), 'utf8')).join('\n');
expect(code).not.toMatch(/\)\.mountView\s*=(?!=)/);
expect(code).not.toMatch(/window\.mountView\s*=(?!=)/);
expect(code).not.toMatch(/globalThis\)?\.mountView\s*=(?!=)/);
expect(code).toMatch(/publishHarness\(\{\s*mountView/);
  });
it('harness lee el seam, sin lector bare', () => {
    const code = codeLines(readFileSync(join(root, 'src', 'core', 'harness.ts'), 'utf8')).join('\n');
expect(code).not.toMatch(/\)\.mountView(?!\?)/);
expect(code).not.toMatch(/window\.mountView/);
expect(code).toMatch(/miaHarness\(\)\?\.mountView/);
  });
});

describe('mountViewFn contra el seam', () => {
it('null sin seam, fn con seam (con restore)', () => {
    const g = globalThis as unknown as Record<string, unknown>;
    const prevHarness = g.__miaHarness;
    const hadMountView = 'mountView' in g;
    const prevMountView = g.mountView;
    try {
      delete g.__miaHarness;
      delete g.mountView;
expect(miaHarness()).toBeNull();
expect(mountViewFn()).toBeNull();
publishHarness({ mountView: () => Promise.resolve(true) });
      const fn = mountViewFn();
expect(typeof fn).toBe('function');
    } finally {
      if (prevHarness === undefined) delete g.__miaHarness;
      else g.__miaHarness = prevHarness;
      if (!hadMountView) delete g.mountView;
      else g.mountView = prevMountView;
    }
expect(mountViewFn()).toBeNull();
  });
});
