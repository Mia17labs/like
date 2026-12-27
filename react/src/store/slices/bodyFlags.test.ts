import { describe, expect, it } from 'vitest';
import {
BODY_FLAG_CONTRACT,
setBodyFlag,
hasBodyFlag,
toggleBodyFlag,
__resetBodyFlagsForTests,
} from './bodyFlags';

describe('bodyFlags', () => {
it('set/has/toggle con espejo (sin document en node)', () => {
__resetBodyFlagsForTests();
expect(hasBodyFlag('chat-mode')).toBe(false);
expect(setBodyFlag('chat-mode', true)).toBe(true);
expect(hasBodyFlag('chat-mode')).toBe(true);
expect(toggleBodyFlag('chat-mode')).toBe(false);
expect(toggleBodyFlag('chat-mode', true)).toBe(true);
setBodyFlag('chat-mode', false);
expect(hasBodyFlag('chat-mode')).toBe(false);
  });
it('contrato cubre todos los flags', () => {
    for (const f of ['locked', 'hub-open', 'chat-mode', 'view-connect-on', 'sell-mode',
'mpick-open', 'zone-fan-open', 'term-files-open', 'term-files-wide',
'preview-open', 'prov-win-expanded', 'hub-chat-pick-open', 'sidebar-collapsed',
'topbar-compact', 'mpick-win98', 'chat-mode-agency', 'chat-mode-normal']) {
expect(BODY_FLAG_CONTRACT[f], 'sin contrato: ' + f).toBeTruthy();
    }
  });
});
