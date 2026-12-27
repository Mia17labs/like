import { describe, expect, it } from 'vitest';
import { getJobsUi, setJobsUiSlice, subscribeJobsUi, __resetJobsUiForTests } from './jobsUi';

describe('jobsUi slice', () => {
  it('open + label + count con notify al cambiar', () => {
    __resetJobsUiForTests();
    expect(getJobsUi()).toEqual({ open: false, label: '0 tareas', count: 0 });
    let n = 0;
    const off = subscribeJobsUi(() => { n++; });
    setJobsUiSlice({ open: true, label: '2 en curso', count: 2 });
    expect(getJobsUi().open).toBe(true);
    expect(getJobsUi().label).toBe('2 en curso');
    expect(n).toBe(1);
    setJobsUiSlice({ open: true, label: '2 en curso', count: 2 });
    expect(n).toBe(1);
    off();
    __resetJobsUiForTests();
  });
});
