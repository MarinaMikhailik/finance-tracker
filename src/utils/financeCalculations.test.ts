import { describe, expect, it } from 'vitest';

import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import type { Transaction } from '../types/transaction';
import {
  getAverageDailyExpense,
  getBalance,
  getTotalExpenses,
  getTotalIncome,
  getTransactionAmountInBYN,
  getTransactionAmountInCurrency,
} from './financeCalculations';

const testExchangeRates: ExchangeRatesToBYN = {
  BYN: 1,
  USD: 3,
  EUR: 4,
  RUB: 0.03,
};

const transactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    amount: 1000,
    currency: 'BYN',
    category: 'Зарплата',
    date: '2026-07-01',
    description: 'Зарплата',
    paymentMethod: 'transfer',
  },
  {
    id: '2',
    type: 'income',
    amount: 100,
    currency: 'USD',
    category: 'Премия',
    date: '2026-07-02',
    description: 'Премия в валюте',
    paymentMethod: 'transfer',
  },
  {
    id: '3',
    type: 'expense',
    amount: 200,
    currency: 'BYN',
    category: 'Продукты',
    date: '2026-07-03',
    description: 'Магазин',
    paymentMethod: 'card',
  },
  {
    id: '4',
    type: 'expense',
    amount: 50,
    currency: 'USD',
    category: 'Кафе',
    date: '2026-07-03',
    description: 'Кафе',
    paymentMethod: 'card',
  },
  {
    id: '5',
    type: 'expense',
    amount: 1000,
    currency: 'RUB',
    category: 'Транспорт',
    date: '2026-07-04',
    description: 'Такси',
    paymentMethod: 'cash',
  },
];

describe('financeCalculations', () => {
  describe('getTransactionAmountInBYN', () => {
    it('возвращает сумму BYN без изменений', () => {
      const transaction = transactions[0];

      expect(getTransactionAmountInBYN(transaction, testExchangeRates)).toBe(
        1000
      );
    });

    it('конвертирует USD в BYN', () => {
      const transaction = transactions[1];

      expect(getTransactionAmountInBYN(transaction, testExchangeRates)).toBe(
        300
      );
    });

    it('конвертирует RUB в BYN', () => {
      const transaction = transactions[4];

      expect(getTransactionAmountInBYN(transaction, testExchangeRates)).toBe(
        30
      );
    });
  });

  describe('getTransactionAmountInCurrency', () => {
    it('конвертирует транзакцию из USD в BYN', () => {
      const transaction = transactions[1];

      expect(
        getTransactionAmountInCurrency(
          transaction,
          'BYN',
          testExchangeRates
        )
      ).toBe(300);
    });

    it('конвертирует транзакцию из BYN в USD', () => {
      const transaction = transactions[0];

      expect(
        getTransactionAmountInCurrency(
          transaction,
          'USD',
          testExchangeRates
        )
      ).toBeCloseTo(333.3333, 4);
    });

    it('оставляет сумму без изменений, если валюта совпадает', () => {
      const transaction = transactions[1];

      expect(
        getTransactionAmountInCurrency(
          transaction,
          'USD',
          testExchangeRates
        )
      ).toBe(100);
    });
  });

  describe('getTotalIncome', () => {
    it('считает общий доход в BYN с учётом разных валют', () => {
      expect(getTotalIncome(transactions, testExchangeRates)).toBe(1300);
    });

    it('возвращает 0, если доходов нет', () => {
      const onlyExpenses = transactions.filter(
        (transaction) => transaction.type === 'expense'
      );

      expect(getTotalIncome(onlyExpenses, testExchangeRates)).toBe(0);
    });
  });

  describe('getTotalExpenses', () => {
    it('считает общие расходы в BYN с учётом разных валют', () => {
      expect(getTotalExpenses(transactions, testExchangeRates)).toBe(380);
    });

    it('возвращает 0, если расходов нет', () => {
      const onlyIncome = transactions.filter(
        (transaction) => transaction.type === 'income'
      );

      expect(getTotalExpenses(onlyIncome, testExchangeRates)).toBe(0);
    });
  });

  describe('getBalance', () => {
    it('считает баланс как доходы минус расходы', () => {
      expect(getBalance(transactions, testExchangeRates)).toBe(920);
    });

    it('возвращает отрицательный баланс, если расходы больше доходов', () => {
      const negativeBalanceTransactions: Transaction[] = [
        {
          id: '1',
          type: 'income',
          amount: 100,
          currency: 'BYN',
          category: 'Доход',
          date: '2026-07-01',
          paymentMethod: 'transfer',
        },
        {
          id: '2',
          type: 'expense',
          amount: 200,
          currency: 'BYN',
          category: 'Расход',
          date: '2026-07-02',
          paymentMethod: 'card',
        },
      ];

      expect(
        getBalance(negativeBalanceTransactions, testExchangeRates)
      ).toBe(-100);
    });

    it('возвращает 0, если операций нет', () => {
      expect(getBalance([], testExchangeRates)).toBe(0);
    });
  });

  describe('getAverageDailyExpense', () => {
    it('считает средний расход по уникальным дням с расходами', () => {
      expect(getAverageDailyExpense(transactions, testExchangeRates)).toBe(190);
    });

    it('считает несколько расходов в один день как один день', () => {
      const sameDayExpenses: Transaction[] = [
        {
          id: '1',
          type: 'expense',
          amount: 100,
          currency: 'BYN',
          category: 'Продукты',
          date: '2026-07-01',
          paymentMethod: 'card',
        },
        {
          id: '2',
          type: 'expense',
          amount: 200,
          currency: 'BYN',
          category: 'Кафе',
          date: '2026-07-01',
          paymentMethod: 'card',
        },
      ];

      expect(
        getAverageDailyExpense(sameDayExpenses, testExchangeRates)
      ).toBe(300);
    });

    it('возвращает 0, если расходов нет', () => {
      const onlyIncome = transactions.filter(
        (transaction) => transaction.type === 'income'
      );

      expect(getAverageDailyExpense(onlyIncome, testExchangeRates)).toBe(0);
    });

    it('возвращает 0, если операций нет', () => {
      expect(getAverageDailyExpense([], testExchangeRates)).toBe(0);
    });
  });
});