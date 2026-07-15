import { describe, expect, it } from 'vitest';

import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { SavingTransaction } from '../../types/saving';
import {
  getBestSavingMonth,
  getMonthlySavingStats,
  getSavingsBalance,
  getTotalDeposited,
  getTotalWithdrawn,
  getWorstSavingMonth,
} from './savingsCalculations';

const testExchangeRates: ExchangeRatesToBYN = {
  BYN: 1,
  USD: 3,
  EUR: 4,
  RUB: 0.03,
};

const savingTransactions: SavingTransaction[] = [
  {
    id: '1',
    type: 'deposit',
    amount: 100,
    currency: 'USD',
    date: '2026-07-05',
    description: 'Отложили с зарплаты',
  },
  {
    id: '2',
    type: 'deposit',
    amount: 200,
    currency: 'BYN',
    date: '2026-07-10',
    description: 'Дополнительное пополнение',
  },
  {
    id: '3',
    type: 'withdrawal',
    amount: 50,
    currency: 'USD',
    date: '2026-07-15',
    description: 'Забрали на покупку',
  },
  {
    id: '4',
    type: 'deposit',
    amount: 100,
    currency: 'EUR',
    date: '2026-08-05',
    description: 'Пополнение в евро',
  },
  {
    id: '5',
    type: 'withdrawal',
    amount: 3000,
    currency: 'RUB',
    date: '2026-08-20',
    description: 'Снятие в рублях',
  },
  {
    id: '6',
    type: 'withdrawal',
    amount: 100,
    currency: 'BYN',
    date: '2026-09-01',
    description: 'Снятие без пополнений',
  },
];

describe('savingsCalculations', () => {
  describe('getTotalDeposited', () => {
    it('считает сумму всех пополнений в выбранной валюте', () => {
      const result = getTotalDeposited(
        savingTransactions,
        'BYN',
        testExchangeRates
      );

      expect(result).toBe(900);
    });

    it('считает сумму всех пополнений в USD', () => {
      const result = getTotalDeposited(
        savingTransactions,
        'USD',
        testExchangeRates
      );

      expect(result).toBe(300);
    });

    it('возвращает 0, если пополнений нет', () => {
      const onlyWithdrawals = savingTransactions.filter(
        (transaction) => transaction.type === 'withdrawal'
      );

      const result = getTotalDeposited(
        onlyWithdrawals,
        'BYN',
        testExchangeRates
      );

      expect(result).toBe(0);
    });
  });

  describe('getTotalWithdrawn', () => {
    it('считает сумму всех снятий в выбранной валюте', () => {
      const result = getTotalWithdrawn(
        savingTransactions,
        'BYN',
        testExchangeRates
      );

      expect(result).toBe(340);
    });

    it('считает сумму всех снятий в USD', () => {
      const result = getTotalWithdrawn(
        savingTransactions,
        'USD',
        testExchangeRates
      );

      expect(result).toBeCloseTo(113.3333, 4);
    });

    it('возвращает 0, если снятий нет', () => {
      const onlyDeposits = savingTransactions.filter(
        (transaction) => transaction.type === 'deposit'
      );

      const result = getTotalWithdrawn(
        onlyDeposits,
        'BYN',
        testExchangeRates
      );

      expect(result).toBe(0);
    });
  });

  describe('getSavingsBalance', () => {
    it('считает баланс сбережений как пополнения минус снятия', () => {
      const result = getSavingsBalance(
        savingTransactions,
        'BYN',
        testExchangeRates
      );

      expect(result).toBe(560);
    });

    it('может вернуть отрицательный баланс', () => {
      const negativeTransactions: SavingTransaction[] = [
        {
          id: '1',
          type: 'withdrawal',
          amount: 100,
          currency: 'BYN',
          date: '2026-07-01',
        },
      ];

      const result = getSavingsBalance(
        negativeTransactions,
        'BYN',
        testExchangeRates
      );

      expect(result).toBe(-100);
    });

    it('возвращает 0, если операций нет', () => {
      const result = getSavingsBalance([], 'BYN', testExchangeRates);

      expect(result).toBe(0);
    });
  });

  describe('getMonthlySavingStats', () => {
    it('группирует операции по месяцам', () => {
      const result = getMonthlySavingStats(
        savingTransactions,
        'BYN',
        testExchangeRates
      );

      expect(result).toEqual([
        {
          month: '2026-07',
          deposited: 500,
          withdrawn: 150,
          net: 350,
        },
        {
          month: '2026-08',
          deposited: 400,
          withdrawn: 90,
          net: 310,
        },
        {
          month: '2026-09',
          deposited: 0,
          withdrawn: 100,
          net: -100,
        },
      ]);
    });

    it('сортирует месяцы по возрастанию', () => {
      const unorderedTransactions: SavingTransaction[] = [
        {
          id: '1',
          type: 'deposit',
          amount: 100,
          currency: 'BYN',
          date: '2026-09-01',
        },
        {
          id: '2',
          type: 'deposit',
          amount: 100,
          currency: 'BYN',
          date: '2026-07-01',
        },
        {
          id: '3',
          type: 'deposit',
          amount: 100,
          currency: 'BYN',
          date: '2026-08-01',
        },
      ];

      const result = getMonthlySavingStats(
        unorderedTransactions,
        'BYN',
        testExchangeRates
      );

      expect(result.map((stat) => stat.month)).toEqual([
        '2026-07',
        '2026-08',
        '2026-09',
      ]);
    });

    it('возвращает пустой массив, если операций нет', () => {
      const result = getMonthlySavingStats([], 'BYN', testExchangeRates);

      expect(result).toEqual([]);
    });

    it('конвертирует месячную статистику в выбранную валюту', () => {
      const result = getMonthlySavingStats(
        savingTransactions,
        'USD',
        testExchangeRates
      );

      expect(result).toEqual([
        {
          month: '2026-07',
          deposited: 166.67,
          withdrawn: 50,
          net: 116.67,
        },
        {
          month: '2026-08',
          deposited: 133.33,
          withdrawn: 30,
          net: 103.33,
        },
        {
          month: '2026-09',
          deposited: 0,
          withdrawn: 33.33,
          net: -33.33,
        },
      ]);
    });
  });

  describe('getBestSavingMonth', () => {
    it('возвращает месяц с самым большим итогом net', () => {
      const monthlyStats = getMonthlySavingStats(
        savingTransactions,
        'BYN',
        testExchangeRates
      );

      const result = getBestSavingMonth(monthlyStats);

      expect(result).toEqual({
        month: '2026-07',
        deposited: 500,
        withdrawn: 150,
        net: 350,
      });
    });

    it('возвращает null, если статистики нет', () => {
      expect(getBestSavingMonth([])).toBeNull();
    });
  });

  describe('getWorstSavingMonth', () => {
    it('возвращает месяц с самым маленьким итогом net', () => {
      const monthlyStats = getMonthlySavingStats(
        savingTransactions,
        'BYN',
        testExchangeRates
      );

      const result = getWorstSavingMonth(monthlyStats);

      expect(result).toEqual({
        month: '2026-09',
        deposited: 0,
        withdrawn: 100,
        net: -100,
      });
    });

    it('возвращает null, если статистики нет', () => {
      expect(getWorstSavingMonth([])).toBeNull();
    });
  });
});