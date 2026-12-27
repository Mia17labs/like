import { describe, expect, it } from 'vitest';
import { dropToastBody, pushToastBody, readToastBodies, subscribeToastBodies, toastBodiesVersion } from '../dom';

describe('pushToastBody', () => {
it('registra cuerpo y versiona sin reventar', () => {
    const v0 = toastBodiesVersion();
    const e = {} as Element;
expect(() => pushToastBody(e, { iconCls: 'i', icon: null, kickerGone: true, kind: 'OK', msg: 'hola', count: 1 })).not.toThrow();
expect(toastBodiesVersion()).toBe(v0 + 1);
expect(readToastBodies().some((t) => t.e === e && t.d.msg === 'hola')).toBe(true);
    const off = subscribeToastBodies(() => {});
expect(typeof off).toBe('function');
off();
dropToastBody(e);
  });
});

describe('dropToastBody (0 restos)', () => {
it('suelta la entrada, versiona y ya no se lee', () => {
    const e = {} as Element;
pushToastBody(e, { iconCls: 'i', icon: null, kickerGone: true, kind: 'OK', msg: 'fugaz', count: 1 });
    const v0 = toastBodiesVersion();
dropToastBody(e);
expect(toastBodiesVersion()).toBe(v0 + 1);
expect(readToastBodies().some((t) => t.e === e)).toBe(false);
  });
it('null/ausente no revienta ni versiona', () => {
    const v0 = toastBodiesVersion();
expect(() => dropToastBody(null)).not.toThrow();
expect(() => dropToastBody(undefined)).not.toThrow();
expect(() => dropToastBody({} as Element)).not.toThrow();
expect(toastBodiesVersion()).toBe(v0);
  });
it('el push poda desconectados y conserva el resto', () => {
    const dead = { isConnected: false } as unknown as Element;
    const live = {} as Element;
pushToastBody(dead, { iconCls: 'i', icon: null, kickerGone: true, kind: 'OK', msg: 'muerto', count: 1 });
expect(readToastBodies().some((t) => t.e === dead)).toBe(true);
pushToastBody(live, { iconCls: 'i', icon: null, kickerGone: true, kind: 'OK', msg: 'vivo', count: 1 });
    const all = readToastBodies();
expect(all.some((t) => t.e === dead)).toBe(false);
expect(all.some((t) => t.e === live)).toBe(true);
dropToastBody(live);
expect(readToastBodies().some((t) => t.e === live)).toBe(false);
  });
});
