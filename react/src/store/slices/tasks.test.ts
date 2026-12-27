import { describe, expect, it, beforeEach } from 'vitest';
import {
getTasks, setTasksSlice, addTaskSlice, patchTaskSlice, deleteTaskSlice,
subscribeTasks, syncTasksFromS, __resetTasksForTests,
} from './tasks';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

const T = (id: string) => ({ id, title: 't' + id, status: 'open' });

describe('tasks slice', () => {
beforeEach(() => {
seedS({});
__resetTasksForTests();
  });
it('default vacío sin S', () => {
expect(getTasks()).toEqual([]);
  });
it('add al frente + cap 200 + espejo', () => {
seedS({});
addTaskSlice(T('a'));
addTaskSlice(T('b'));
expect(getTasks().map((t) => t.id)).toEqual(['b', 'a']);
expect((mirrorS()?.tasks as Array<{ id: string }> | undefined)?.map((t: any) => t.id)).toEqual(['b', 'a']);
    const big = Array.from({ length: 200 }, (_, i) => T('m' + i));
setTasksSlice(big);
addTaskSlice(T('z'));
expect(getTasks().length).toBe(200);
expect(getTasks()[0].id).toBe('z');
  });
it('patch y delete', () => {
seedS({});
addTaskSlice(T('a'));
expect(patchTaskSlice('a', { status: 'done' })).toBe(true);
expect(getTasks()[0].status).toBe('done');
expect(patchTaskSlice('nope', {})).toBe(false);
expect(deleteTaskSlice('a')).toBe(true);
expect(getTasks()).toEqual([]);
expect(deleteTaskSlice('a')).toBe(false);
  });
it('sync adopta S + notifica', () => {
seedS({ tasks: [] });
addTaskSlice(T('a'));
    let n = 0;
    const off = subscribeTasks(() => { n++; });
seedSField('tasks', [T('b')]);
expect(syncTasksFromS().map((t) => t.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
addTaskSlice(T('a'));
    const a = getTasks();
a[0].title = 'x';
expect(getTasks()[0].title).toBe('ta');
  });
});
