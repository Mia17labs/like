import { describe, expect, it } from 'vitest';
import { getTallerUi, setTallerModelLabelSlice, pushTallerCorrectMsg, subscribeTallerUi, __resetTallerUiForTests } from './tallerUi';

describe('tallerUi slice', () => {
  it('label y log con tope', () => {
    __resetTallerUiForTests();
    let n = 0;
    const off = subscribeTallerUi(() => { n++; });
    setTallerModelLabelSlice('GPT · openai');
    expect(getTallerUi().modelLabel).toBe('GPT · openai');
    expect(n).toBe(1);
    pushTallerCorrectMsg('user', 'hola');
    pushTallerCorrectMsg('assistant', 'ok');
    expect(getTallerUi().correctMsgs.length).toBe(2);
    expect(n).toBe(3);
    pushTallerCorrectMsg('user', '');
    expect(getTallerUi().correctMsgs.length).toBe(2);
    off();
    __resetTallerUiForTests();
  });
});
