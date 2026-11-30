import { describe, expect, it } from 'vitest';
import { getGoalProgress, getSixMonthAverage, projectSavings } from './goalCalculations';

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

import type { SavingTransaction } from '../../types/saving';
import { defaultExchangeRatesToBYN } from '../../data/exchangeRates';

describe('planned expense and six-month average', () => {
  it('reserves the planned expense without changing actual balance', () => {
    expect(getGoalProgress(16000, 20000, 1000, 5000)).toEqual({ remaining: 9000, percent: 64, months: 9 });
    expect(projectSavings(16000, 1000, 12, 5000)).toBe(23000);
  });
  it('includes six full months, withdrawals and months without operations', () => {
    const tx = (date: string, amount: number, type: SavingTransaction['type'] = 'deposit'): SavingTransaction =>
      ({ id: date, date, amount, type, currency: 'USD' });
    expect(getSixMonthAverage([
      tx('2026-04-30', 9999),
      tx('2026-05-01', 3000),
      tx('2026-08-01', 1200),
      tx('2026-10-31', 600, 'withdrawal'),
      tx('2026-11-01', 9999),
    ], defaultExchangeRatesToBYN, new Date(2026, 10, 30))).toBe(600);
  });
  it('returns zero without operations and supports a negative average', () => {
    const today = new Date(2026, 0, 15);
    expect(getSixMonthAverage([], defaultExchangeRatesToBYN, today)).toBe(0);
    expect(getSixMonthAverage([{ id: '1', date: '2025-12-01', amount: 600, type: 'withdrawal', currency: 'USD' }], defaultExchangeRatesToBYN, today)).toBe(-100);
  });
});
