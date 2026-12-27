// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { __resetConnForTests, setConnSlice } from '../../../store/slices/conn';
import { opencodeCfgData, opencodeHeadersData } from '../../genera/ai-opencode';

beforeEach(() => {
__resetConnForTests({});
});

describe('OpenCode v2 (config real)', () => {
it('usuario por defecto opencode · conexión al cfg del card', () => {
    expect(opencodeCfgData().user).toBe('opencode');
    expect(opencodeCfgData().url).toBe('http://127.0.0.1:4096');
    setConnSlice({ opencodeUser: 'mialike', opencodePass: 'secret' });
    expect(opencodeCfgData().user).toBe('mialike');
    expect((opencodeHeadersData().Authorization || '')).toContain('Basic');
  });
it('sin contraseña no se manda Authorization (server abierto honesto)', () => {
    setConnSlice({ opencodeUser: 'x' });
    expect(opencodeHeadersData().Authorization).toBeUndefined();
  });
});
