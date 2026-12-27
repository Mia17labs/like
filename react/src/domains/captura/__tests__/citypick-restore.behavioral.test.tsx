// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { cityPickerMount, cityPickerValue } from '../city-parts';
import { setCityPickSlice, __resetCityPickForTests } from '../../../store/slices/cityPick';

describe('city pick sobrevive al remontar (T18c)', () => {
it('mount restaura el pick guardado cuando el input vuelve vacío', () => {
__resetCityPickForTests();
    const mount = document.createElement('div');
mount.id = 'ovCityMount';
    const hidden = document.createElement('input');
hidden.type = 'hidden';
hidden.id = 'ovCity';
hidden.value = '';
document.body.appendChild(mount);
document.body.appendChild(hidden);
    try {
setCityPickSlice({ ov: 'Madrid, España' });
cityPickerMount('ov', '');
expect(cityPickerValue('ov')).toBe('Madrid, España');
    } finally {
mount.remove();
hidden.remove();
__resetCityPickForTests();
    }
  });
});
