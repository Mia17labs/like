import { describe, expect, it } from 'vitest';
import { getShopUi, setShopUiSlice, subscribeShopUi, __resetShopUiForTests } from './shopUi';

describe('shopUi slice', () => {
it('nace vacío y fusiona por campo', () => {
__resetShopUiForTests();
expect(getShopUi().liveText).toBe('');
expect(getShopUi().provWin).toBeNull();
    let n = 0;
    const off = subscribeShopUi(() => { n++; });
setShopUiSlice({ liveText: 'Pulling…', provWin: { active: true, kind: 'shopify' } });
expect(getShopUi().liveText).toBe('Pulling…');
expect(n).toBe(1);
setShopUiSlice({ liveText: 'Pulling…', provWin: { active: true, kind: 'shopify' } });
expect(n).toBe(1);

setShopUiSlice({ nativeShopify: 'x.myshopify.com', nativeWoo: 'not connected' });
expect(getShopUi().nativeShopify).toBe('x.myshopify.com');
expect(n).toBe(2);
off();
__resetShopUiForTests();
  });
});
