// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { pushBizSlice, unshiftBizSlice, getBiz, __resetBizForTests } from '../slices/biz';
import type { BizItem } from '../slices/biz';
import * as domLib from '../../lib/dom';

describe('BIZ capacity limit', () => {
beforeEach(() => {
__resetBizForTests();
vi.clearAllMocks();
  });

it('debería aceptar items hasta exactamente 500', () => {
    const items: BizItem[] = Array.from({ length: 500 }, (_, i) => ({
id: `item-${i}`,
name: `Item ${i}`,
setup: 0,
    }));

    const result = pushBizSlice(...items);
expect(result).toHaveLength(500);
expect(result[0].id).toBe('item-0');
expect(result[499].id).toBe('item-499');
  });

it('debería rechazar parcialmente: aceptar lo que cabe y avisar de lo rechazado', () => {
    const items: BizItem[] = Array.from({ length: 500 }, (_, i) => ({
id: `item-${i}`,
name: `Item ${i}`,
setup: 0,
    }));

pushBizSlice(...items);
    const biz = getBiz();
expect(biz).toHaveLength(500);

    const toastSpy = vi.spyOn(domLib, 'toast');

pushBizSlice(
      ...Array.from({ length: 10 }, (_, i) => ({
id: `overflow-${i}`,
name: `Overflow ${i}`,
setup: 0,
      }))
    );

expect(toastSpy).toHaveBeenCalledWith('Cartera llena: 10 elementos no se añadieron', 'warn');

    const bizAfter = getBiz();
expect(bizAfter).toHaveLength(500);

expect(bizAfter.some((b: BizItem) => b.id === 'overflow-0')).toBe(false);
  });

it('debería aceptar parcialmente un lote que cabe en parte', () => {

    const items: BizItem[] = Array.from({ length: 498 }, (_, i) => ({
id: `item-${i}`,
name: `Item ${i}`,
setup: 0,
    }));

pushBizSlice(...items);
    const biz = getBiz();
expect(biz).toHaveLength(498);

    const toastSpy = vi.spyOn(domLib, 'toast');

pushBizSlice(
      ...Array.from({ length: 5 }, (_, i) => ({
id: `partial-${i}`,
name: `Partial ${i}`,
setup: 0,
      }))
    );

    const bizAfter = getBiz();
expect(bizAfter).toHaveLength(500);

expect(bizAfter.some((b: BizItem) => b.id === 'partial-0')).toBe(true);
expect(bizAfter.some((b: BizItem) => b.id === 'partial-1')).toBe(true);
expect(bizAfter.some((b: BizItem) => b.id === 'partial-2')).toBe(false); 

expect(toastSpy).toHaveBeenCalledWith('Cartera llena: 3 elementos no se añadieron', 'warn');
  });

it('debería mantener todos los items existentes sin perder ninguno', () => {
    const items: BizItem[] = Array.from({ length: 500 }, (_, i) => ({
id: `item-${i}`,
name: `Item ${i}`,
setup: 0,
    }));

pushBizSlice(...items);

vi.spyOn(domLib, 'toast');

pushBizSlice({
id: 'item-501',
name: 'Item 501',
setup: 0,
    });

    const biz = getBiz();
expect(biz.length).toBe(500);
expect(biz.some((b: BizItem) => b.id === 'item-0')).toBe(true);
expect(biz.some((b: BizItem) => b.id === 'item-250')).toBe(true);
expect(biz.some((b: BizItem) => b.id === 'item-499')).toBe(true);
  });

it('unshiftBizSlice: debería rechazar si ya está lleno', () => {
    const items: BizItem[] = Array.from({ length: 500 }, (_, i) => ({
id: `item-${i}`,
name: `Item ${i}`,
setup: 0,
    }));

pushBizSlice(...items);

    const toastSpy = vi.spyOn(domLib, 'toast');

unshiftBizSlice({
id: 'item-first',
name: 'Item First',
setup: 0,
    });

expect(toastSpy).toHaveBeenCalledWith('Cartera llena: 1 elemento no se añadió', 'warn');

    const biz = getBiz();
expect(biz).toHaveLength(500);
expect(biz.some((b: BizItem) => b.id === 'item-first')).toBe(false);
  });
});
