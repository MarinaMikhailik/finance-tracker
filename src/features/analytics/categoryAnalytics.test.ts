import { describe, expect, it } from 'vitest';

import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Transaction } from '../../types/transaction';
import { getExpensesByCategory } from './categoryAnalytics';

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
    amount: 3000,
    currency: 'BYN',
    category: 'Зарплата',
    date: '2026-07-01',
    description: 'Зарплата',
    paymentMethod: 'transfer',
  },
  {
    id: '2',
    type: 'expense',
    amount: 100,
    currency: 'BYN',
    category: 'Продукты',
    date: '2026-07-02',
    description: 'Магазин',
    paymentMethod: 'card',
  },
  {
    id: '3',
    type: 'expense',
    amount: 20,
    currency: 'USD',
    category: 'Продукты',
    date: '2026-07-03',
    description: 'Продукты в валюте',
    paymentMethod: 'card',
  },
  {
    id: '4',
    type: 'expense',
    amount: 50,
    currency: 'BYN',
    category: 'Кафе',
    date: '2026-07-04',
    description: 'Кофе',
    paymentMethod: 'card',
  },
  {
    id: '5',
    type: 'expense',
    amount: 1000,
    currency: 'RUB',
    category: 'Транспорт',
    date: '2026-07-05',
    description: 'Такси',
    paymentMethod: 'cash',
  },
  {
    id: '6',
    type: 'expense',
    amount: 10,
    currency: 'EUR',
    category: 'Кафе',
    date: '2026-07-06',
    description: 'Обед',
    paymentMethod: 'card',
  },
];

describe('getExpensesByCategory', () => {
  it('группирует расходы по категориям в BYN', () => {
    const result = getExpensesByCategory(
      transactions,
      'BYN',
      testExchangeRates
    );

    expect(result).toEqual([
      {
        category: 'Продукты',
        amount: 160,
      },
      {
        category: 'Кафе',
        amount: 90,
      },
      {
        category: 'Транспорт',
        amount: 30,
      },
    ]);
  });

  it('игнорирует доходы', () => {
    const result = getExpensesByCategory(
      transactions,
      'BYN',
      testExchangeRates
    );

    const salaryCategory = result.find(
      (item) => item.category === 'Зарплата'
    );

    expect(salaryCategory).toBeUndefined();
  });

  it('сортирует категории по убыванию суммы расходов', () => {
    const result = getExpensesByCategory(
      transactions,
      'BYN',
      testExchangeRates
    );

    expect(result.map((item) => item.category)).toEqual([
      'Продукты',
      'Кафе',
      'Транспорт',
    ]);
  });

  it('конвертирует расходы в USD', () => {
    const result = getExpensesByCategory(
      transactions,
      'USD',
      testExchangeRates
    );

    expect(result).toEqual([
      {
        category: 'Продукты',
        amount: 53.33,
      },
      {
        category: 'Кафе',
        amount: 30,
      },
      {
        category: 'Транспорт',
        amount: 10,
      },
    ]);
  });

  it('конвертирует расходы в EUR', () => {
    const result = getExpensesByCategory(
      transactions,
      'EUR',
      testExchangeRates
    );

    expect(result).toEqual([
      {
        category: 'Продукты',
        amount: 40,
      },
      {
        category: 'Кафе',
        amount: 22.5,
      },
      {
        category: 'Транспорт',
        amount: 7.5,
      },
    ]);
  });

  it('возвращает пустой массив, если операций нет', () => {
    const result = getExpensesByCategory([], 'BYN', testExchangeRates);

    expect(result).toEqual([]);
  });

  it('возвращает пустой массив, если есть только доходы', () => {
    const onlyIncome: Transaction[] = [
      {
        id: '1',
        type: 'income',
        amount: 3000,
        currency: 'BYN',
        category: 'Зарплата',
        date: '2026-07-01',
        description: 'Зарплата',
        paymentMethod: 'transfer',
      },
    ];

    const result = getExpensesByCategory(
      onlyIncome,
      'BYN',
      testExchangeRates
    );

    expect(result).toEqual([]);
  });

  it('округляет суммы до двух знаков после запятой', () => {
    const result = getExpensesByCategory(
      [
        {
          id: '1',
          type: 'expense',
          amount: 100,
          currency: 'BYN',
          category: 'Продукты',
          date: '2026-07-01',
          paymentMethod: 'card',
        },
      ],
      'USD',
      testExchangeRates
    );

    expect(result).toEqual([
      {
        category: 'Продукты',
        amount: 33.33,
      },
    ]);
  });
});
