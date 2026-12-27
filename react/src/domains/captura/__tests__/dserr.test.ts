import { describe, expect, it, vi } from 'vitest';
import { dsErr } from '../dserr';
import * as utils from '../../../lib/utils';

describe('dserr puro', () => {
it('delega con tag por defecto', () => {
    const spy = vi.spyOn(utils, 'safeCatch').mockImplementation(() => {});
dsErr(new Error('x'));
expect(spy).toHaveBeenCalledTimes(1);
expect(spy.mock.calls[0][1]).toBe('data-sources');
dsErr(new Error('y'), 'tag');
expect(spy.mock.calls[1][1]).toBe('tag');
spy.mockRestore();
  });
});
