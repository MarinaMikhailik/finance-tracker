import { describe, expect, it } from 'vitest';
import { getGoalProgress, projectSavings } from './goalCalculations';

describe('financial goal', () => {
  it('calculates progress and remaining months', () => {
    expect(getGoalProgress(16000, 20000, 1000)).toEqual({ remaining: 4000, percent: 80, months: 4 });
  });
  it('handles a completed goal', () => {
    expect(getGoalProgress(21000, 20000, 0)).toEqual({ remaining: 0, percent: 105, months: 0 });
  });
  it('does not predict a date without contributions', () => {
    expect(getGoalProgress(0, 20000, 0).months).toBeNull();
  });
  it('rounds projection to cents', () => {
    expect(projectSavings(100.01, 0.1, 3)).toBe(100.31);
  });
});
