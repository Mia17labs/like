import { describe, expect, it } from 'vitest';
import { getAiConn, setAiConnStatus, subscribeAiUi, __resetAiUiForTests } from './aiUi';

describe('aiUi slice', () => {
  it('mapa por provider con notify al cambiar', () => {
    __resetAiUiForTests();
    expect(getAiConn('gemini').text).toBe('');
    let n = 0;
    const off = subscribeAiUi(() => { n++; });
    setAiConnStatus('gemini', 'Cuota OK', 'key-status ok');
    expect(getAiConn('gemini').text).toBe('Cuota OK');
    expect(n).toBe(1);
    setAiConnStatus('gemini', 'Cuota OK', 'key-status ok');
    expect(n).toBe(1);
    setAiConnStatus('geminiBox', '1/2', '');
    expect(getAiConn('geminiBox').text).toBe('1/2');
    expect(n).toBe(2);
    setAiConnStatus('', 'x', 'y');
    expect(n).toBe(2);
    off();
    __resetAiUiForTests();
  });
});
