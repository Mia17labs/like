// @vitest-environment happy-dom

import { describe, it, expect } from 'vitest';
import { applyPipeStageData, type PipeBiz } from '../team-run';

describe('Team goal idempotence', () => {
it('should add wonAt timestamp when entering "ganado" from another stage', () => {
    const b: PipeBiz = {
id: 'biz-1',
name: 'Test Biz',
stage: 'negociacion',
setup: 1000,
    };

expect(b.wonAt).toBeUndefined();

applyPipeStageData(b, 'ganado', 'negociacion');

expect(b.wonAt).toBeDefined();
expect(typeof b.wonAt).toBe('number');
  });

it('should NOT set wonAt if already in "ganado"', () => {
    const b: PipeBiz = {
id: 'biz-2',
name: 'Already Won',
stage: 'ganado',
setup: 500,
wonAt: 9999999,
    };

    const originalWonAt = b.wonAt;

applyPipeStageData(b, 'ganado', 'ganado');

expect(b.wonAt).toBe(originalWonAt);
  });

it('should clear wonAt when leaving "ganado" state', () => {
    const b: PipeBiz = {
id: 'biz-3',
name: 'Win and Lose',
stage: 'ganado',
setup: 300,
wonAt: Date.now(),
    };

expect(b.wonAt).toBeDefined();

applyPipeStageData(b, 'negociacion', 'ganado');

expect(b.wonAt).toBeUndefined();
  });

it('should allow re-counting after leaving and re-entering "ganado"', () => {
    const b: PipeBiz = {
id: 'biz-4',
name: 'Cycle Test',
stage: 'negociacion',
setup: 200,
    };

applyPipeStageData(b, 'ganado', 'negociacion');
    const firstWonAt = b.wonAt;
expect(firstWonAt).toBeDefined();

applyPipeStageData(b, 'negociacion', 'ganado');
expect(b.wonAt).toBeUndefined();

    const initialTime = Date.now();
    while (Date.now() <= initialTime) {
      /* */
    }

applyPipeStageData(b, 'ganado', 'negociacion');
    const secondWonAt = b.wonAt;

expect(secondWonAt).toBeDefined();

expect(typeof secondWonAt).toBe('number');
  });
});
