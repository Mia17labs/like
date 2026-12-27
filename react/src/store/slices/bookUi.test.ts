import { describe, expect, it } from 'vitest';
import { getBookUi, setBookUiSlice, subscribeBookUi, __resetBookUiForTests } from './bookUi';

describe('bookUi slice', () => {
  it('nace vacío y fusiona por campo', () => {
    __resetBookUiForTests();
    expect(getBookUi().provActive).toBe(false);
    let n = 0;
    const off = subscribeBookUi(() => { n++; });
    setBookUiSlice({ status: 'Generating…', provActive: true });
    expect(getBookUi().status).toBe('Generating…');
    expect(n).toBe(1);
    setBookUiSlice({ status: 'Generating…', provActive: true });
    expect(n).toBe(1);
    off();
    __resetBookUiForTests();
  });
  it('campos native/inputs/frame', () => {
    __resetBookUiForTests();
    expect(getBookUi().nativeOn).toBe(false);
    expect(getBookUi().waStyle).toBe('hybrid');
    expect(getBookUi().provFrameHidden).toBe(false);
    let n = 0;
    const off = subscribeBookUi(() => { n++; });
    setBookUiSlice({ nativeOn: true, nativeName: 'Calendly', nativePh: 'https://x', waStyle: 'whatsapp', calUrl: 'https://x/y', waPhone: '3461', provFrameHidden: true });
    const s = getBookUi();
    expect(s.nativeOn).toBe(true);
    expect(s.nativeName).toBe('Calendly');
    expect(s.calUrl).toBe('https://x/y');
    expect(s.waPhone).toBe('3461');
    expect(s.provFrameHidden).toBe(true);
    expect(n).toBe(1);
    off();
    __resetBookUiForTests();
  });
});
