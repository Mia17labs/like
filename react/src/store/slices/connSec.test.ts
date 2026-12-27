import { describe, expect, it, beforeEach } from 'vitest';
import {
getConnSecOpen, isConnSecOpen, setConnSecOpenSlice,
toggleConnSecOpenSlice, __resetConnSecForTests,
} from './connSec';

describe('connSec slice', () => {
beforeEach(() => {
__resetConnSecForTests();
  });
it('todo colapsado por defecto', () => {
expect(getConnSecOpen()).toEqual({});
expect(isConnSecOpen('ia')).toBe(false);
  });
it('set/get por sección', () => {
setConnSecOpenSlice('ia', true);
expect(isConnSecOpen('ia')).toBe(true);
expect(isConnSecOpen('media')).toBe(false);
  });
it('toggle invierte', () => {
toggleConnSecOpenSlice('voz');
expect(isConnSecOpen('voz')).toBe(true);
toggleConnSecOpenSlice('voz');
expect(isConnSecOpen('voz')).toBe(false);
  });
it('set idéntico no rompe (idempotente)', () => {
setConnSecOpenSlice('datos', false);
expect(isConnSecOpen('datos')).toBe(false);
  });
});
