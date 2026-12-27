import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getConn,
setConnSlice,
replaceConnSlice,
deleteConnKey,
getConnSnapshot,
syncConnFromS,
__resetConnForTests,
} from './conn';

beforeEach(() => {
seedS({ conn: {} });
__resetConnForTests({});
});

describe('conn slice', () => {
it('set fusiona por campo y espeja en el espejo', () => {
setConnSlice({ gemini: 'FAKE-GEMINI' });
expect(getConn().gemini).toBe('FAKE-GEMINI');
expect(getConn().gemini).toBe('FAKE-GEMINI');
setConnSlice({ puterEnabled: true });
expect(getConn().gemini).toBe('FAKE-GEMINI');
expect(getConn().puterEnabled).toBe(true);
  });

it('replace sustituye el dict entero (restore)', () => {
setConnSlice({ gemini: 'X' });
replaceConnSlice({ qwen: 'FAKE-QWEN' });
expect(getConn()).toEqual({ qwen: 'FAKE-QWEN' });
expect(getConn()).toEqual({ qwen: 'FAKE-QWEN' });
  });

it('delete borra la key y espeja (disconnect)', () => {
setConnSlice({ yelp: 'FAKE-YELP', qwen: 'FAKE-QWEN' });
deleteConnKey('yelp');
expect('yelp' in getConn()).toBe(false);
expect(getConn().qwen).toBe('FAKE-QWEN');
expect('yelp' in getConn()).toBe(false);
  });

it('snapshot estable por referencia (no realimenta render)', () => {
expect(getConnSnapshot()).toBe(getConnSnapshot());
setConnSlice({ qwen: 'FAKE-QWEN' });
expect(getConnSnapshot().qwen).toBe('FAKE-QWEN');
  });

it('migra opencodezen a opencodego y limpia la clave antigua', () => {
setConnSlice({ opencodezen: 'OLD-KEY' });
expect(getConn().opencodego).toBe('OLD-KEY');
expect('opencodezen' in getConn()).toBe(false);
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('conn', { yelp: 'FAKE-YELP' });
syncConnFromS();
expect(getConn().yelp).toBe('FAKE-YELP');
  });
});
