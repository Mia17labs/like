import { describe, expect, it } from 'vitest';
import { anyNodes } from '../any-ceiling.mjs';

describe('anyNodes (AST)', () => {
it('formas que la regex anterior no veía', () => {
expect(anyNodes('function f(): Promise<any> { return null as unknown as Promise<any>; }')).toHaveLength(2);
expect(anyNodes('type T = Record<string, any>;')).toHaveLength(1);
expect(anyNodes('const m = new Map<string, any>();')).toHaveLength(1);
expect(anyNodes('const f: (...a: unknown[]) => any = () => 1;')).toHaveLength(1);
  });
it('formas clásicas', () => {
expect(anyNodes('let a: any; function g(b?: any) {} const c = a as any; let d: any[] = [];')).toHaveLength(4);
  });
it('comentarios, strings y nombres no cuentan', () => {
expect(anyNodes('// x: any\n/* as any */ const s = ": any as any"; const anyThing = 1; type U = unknown;')).toHaveLength(0);
  });
it('TSX', () => {
expect(anyNodes('const C = (p: { x: any }) => <div>{String(p.x)}</div>;', 'c.tsx')).toHaveLength(1);
  });
});
