import { describe, expect, it } from 'vitest';

import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Transaction } from '../../types/transaction';
import { getBudgetInsights } from './budgetInsights';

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
    amount: 50,
    currency: 'USD',
    category: 'Продукты',
    date: '2026-07-03',
    description: 'Продукты в валюте',
    paymentMethod: 'card',
  },
  {
    id: '4',
    type: 'expense',
    amount: 200,
    currency: 'BYN',
    category: 'Дом',
    date: '2026-07-03',
    description: 'Покупка для дома',
    paymentMethod: 'card',
  },
  {
    id: '5',
    type: 'expense',
    amount: 40,
    currency: 'BYN',
    category: 'Кафе',
    date: '2026-07-04',
    description: 'Кофе',
    paymentMethod: 'card',
  },
];

describe('getBudgetInsights', () => {
  it('возвращает инсайт о пустых данных, если операций нет', () => {
    const result = getBudgetInsights([], 'BYN', testExchangeRates);

    expect(result).toEqual([
      {
        id: 'empty',
        title: 'Пока нет данных',
        description:
          'Добавьте доходы и расходы за выбранный период, чтобы увидеть инсайты.',
      },
    ]);
  });

  it('возвращает инсайт, если расходов нет', () => {
    const onlyIncome: Transaction[] = [
      {
        id: '1',
        type: 'income',
        amount: 1000,
        currency: 'BYN',
        category: 'Зарплата',
        date: '2026-07-01',
        paymentMethod: 'transfer',
      },
    ];

    const result = getBudgetInsights(
      onlyIncome,
      'BYN',
      testExchangeRates
    );

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'no-expenses',
          title: 'Расходов нет',
        }),
      ])
    );
  });

  it('возвращает инсайт, если доходов нет', () => {
    const onlyExpenses: Transaction[] = [
      {
        id: '1',
        type: 'expense',
        amount: 100,
        currency: 'BYN',
        category: 'Продукты',
        date: '2026-07-01',
        paymentMethod: 'card',
      },
    ];

    const result = getBudgetInsights(
      onlyExpenses,
      'BYN',
      testExchangeRates
    );

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'no-income',
          title: 'Доходов нет',
        }),
      ])
    );
  });

  it('считает долю расходов от доходов', () => {
    const result = getBudgetInsights(
      transactions,
      'BYN',
      testExchangeRates
    );

    const expenseShareInsight = result.find(
      (insight) => insight.id === 'expense-share'
    );

    expect(expenseShareInsight).toBeDefined();
    expect(expenseShareInsight?.title).toBe('Доля расходов');
    expect(expenseShareInsight?.description).toContain('49%');
  });

  it('возвращает предупреждение, если расходы больше доходов', () => {
    const negativeBudgetTransactions: Transaction[] = [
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
        amount: 250,
        currency: 'BYN',
        category: 'Расход',
        date: '2026-07-02',
        paymentMethod: 'card',
      },
    ];

    const result = getBudgetInsights(
      negativeBudgetTransactions,
      'BYN',
      testExchangeRates
    );

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'negative-balance-warning',
          title: 'Расходы выше доходов',
        }),
      ])
    );
  });

  it('определяет самую затратную категорию', () => {
    const result = getBudgetInsights(
      transactions,
      'BYN',
      testExchangeRates
    );

    const topCategoryInsight = result.find(
      (insight) => insight.id === 'top-category'
    );

    expect(topCategoryInsight).toBeDefined();
    expect(topCategoryInsight?.title).toBe('Самая затратная категория');
    expect(topCategoryInsight?.description).toContain('Продукты');
    expect(topCategoryInsight?.description).toContain('250');
  });

  it('определяет самую крупную трату', () => {
    const result = getBudgetInsights(
      transactions,
      'BYN',
      testExchangeRates
    );

    const biggestExpenseInsight = result.find(
      (insight) => insight.id === 'biggest-expense'
    );

    expect(biggestExpenseInsight).toBeDefined();
    expect(biggestExpenseInsight?.title).toBe('Самая крупная трата');
    expect(biggestExpenseInsight?.description).toContain('200');
    expect(biggestExpenseInsight?.description).toContain('Дом');
  });

  it('считает средний расход в день по уникальным дням с расходами', () => {
    const result = getBudgetInsights(
      transactions,
      'BYN',
      testExchangeRates
    );

    const averageDailyExpenseInsight = result.find(
      (insight) => insight.id === 'average-daily-expense'
    );

    expect(averageDailyExpenseInsight).toBeDefined();
    expect(averageDailyExpenseInsight?.title).toBe('Средний расход в день');
    expect(averageDailyExpenseInsight?.description).toContain('163');
  });

  it('конвертирует инсайты в выбранную валюту отображения', () => {
    const result = getBudgetInsights(
      transactions,
      'USD',
      testExchangeRates
    );

    const topCategoryInsight = result.find(
      (insight) => insight.id === 'top-category'
    );

    const biggestExpenseInsight = result.find(
      (insight) => insight.id === 'biggest-expense'
    );

    expect(topCategoryInsight?.description).toContain('83');
    expect(biggestExpenseInsight?.description).toContain('66');
  });

  it('возвращает максимум 5 инсайтов', () => {
    const result = getBudgetInsights(
      transactions,
      'BYN',
      testExchangeRates
    );

    expect(result.length).toBeLessThanOrEqual(5);
  });
});