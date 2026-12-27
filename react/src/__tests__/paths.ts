import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function findUp(start: string, pred: (d: string) => boolean): string {
  let d = start;
  for (let i = 0; i < 8; i++) {
    if (pred(d)) return d;
    const up = dirname(d);
    if (up === d) break;
d = up;
  }
  return start;
}

export function docsRoot(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return findUp(here, (d) => existsSync(join(d, 'CONTRIBUTING.md')));
}
