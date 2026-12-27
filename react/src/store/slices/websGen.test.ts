import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getWebGenAbort,
setWebGenAbortSlice,
getWebGenMode,
setWebGenModeSlice,
getWebSkill,
setWebSkillSlice,
getWebMulti,
setWebMultiSlice,
syncWebSkillFromS,
__resetWebsGenForTests,
} from './websGen';

beforeEach(() => {
seedS({});
__resetWebsGenForTests({});
});

describe('websGen slice', () => {
it('abort/mode escalares espejan', () => {
setWebGenAbortSlice(true);
expect(getWebGenAbort()).toBe(true);
expect(getWebGenAbort()).toBe(true);
setWebGenModeSlice('pro');
expect(getWebGenMode()).toBe('pro');
  });

it('skill/multi objeto espejan por copia', () => {
setWebSkillSlice({ ids: ['a'], brief: 'b', repoUrl: '' });
expect(getWebSkill().brief).toBe('b');
setWebMultiSlice({ models: ['m1'] });
expect(getWebMulti().models).toEqual(['m1']);
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('webSkill', { ids: [], brief: 'x', repoUrl: '' });
syncWebSkillFromS();
expect(getWebSkill().brief).toBe('x');
  });

it('parciales hacen merge (brief sobrevive a ids y viceversa)', () => {
setWebSkillSlice({ ids: ['a'], brief: 'b', repoUrl: '' });
setWebSkillSlice({ brief: 'c' });
expect(getWebSkill()).toMatchObject({ ids: ['a'], brief: 'c', repoUrl: '' });
setWebSkillSlice({ ids: ['z'] });
expect(getWebSkill()).toMatchObject({ ids: ['z'], brief: 'c' });
setWebMultiSlice({ models: ['m1'], count: 4 });
setWebMultiSlice({ synth: 's' });
expect(getWebMulti()).toMatchObject({ models: ['m1'], count: 4, synth: 's' });
  });
});
