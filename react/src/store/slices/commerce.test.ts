import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getWebbook,
setWebbookSlice,
getShop,
setShopSlice,
getSvcFilter,
setSvcFilterSlice,
getCustomCities,
setCustomCitiesSlice,
syncCustomCitiesFromS,
__resetCommerceForTests,
} from './commerce';

beforeEach(() => {
seedS({});
__resetCommerceForTests({});
});

describe('commerce slice', () => {
it('webbook/shop objeto espejan por campo', () => {
setWebbookSlice({ plat: 'calendly' });
expect(getWebbook().plat).toBe('calendly');
expect(getWebbook().plat).toBe('calendly');
setShopSlice({ plat: 'shopify' });
expect(getShop().plat).toBe('shopify');
  });

it('shop fusiona parciales (abrir workspace no pierde plat)', () => {
setShopSlice({ plat: 'shopify', model: 'm' });
setShopSlice({ _provUrl: 'https://admin.shopify.com' });
expect(getShop()).toEqual({ plat: 'shopify', model: 'm', _provUrl: 'https://admin.shopify.com' });
expect(getShop().plat).toBe('shopify');
  });
it('svcFilter conserva defaults y espeja', () => {
setSvcFilterSlice({ cat: 'food' });
expect(getSvcFilter()).toEqual({ cat: 'food' });
expect(getSvcFilter()).toEqual({ cat: 'food' });
  });

it('customCities array espeja y sync adopta load', () => {
setCustomCitiesSlice([{ name: 'C1' }]);
expect(getCustomCities()).toEqual([{ name: 'C1' }]);
expect(getCustomCities()).toEqual([{ name: 'C1' }]);
seedSField('customCities', [{ name: 'Toledo' }]);
syncCustomCitiesFromS();
expect(getCustomCities()).toEqual([{ name: 'Toledo' }]);
  });
});
