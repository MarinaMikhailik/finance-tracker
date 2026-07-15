import { describe, expect, it } from 'vitest';

import type { Transaction } from '../../types/transaction';
import { filterTransactions } from './filterTransactions';
import type { TransactionFilters } from './types';

const transactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    amount: 3000,
    currency: 'BYN',
    category: 'Зарплата',
    date: '2026-07-01',
    description: 'Зарплата за июль',
    paymentMethod: 'transfer',
  },
  {
    id: '2',
    type: 'expense',
    amount: 120,
    currency: 'BYN',
    category: 'Продукты',
    date: '2026-07-02',
    description: 'Покупка продуктов в магазине',
    paymentMethod: 'card',
  },
  {
    id: '3',
    type: 'expense',
    amount: 25,
    currency: 'USD',
    category: 'Кафе',
    date: '2026-07-03',
    description: 'Кофе и обед',
    paymentMethod: 'card',
  },
  {
    id: '4',
    type: 'expense',
    amount: 40,
    currency: 'EUR',
    category: 'Транспорт',
    date: '2026-07-04',
    description: 'Такси в поездке',
    paymentMethod: 'card',
  },
  {
    id: '5',
    type: 'income',
    amount: 100,
    currency: 'USD',
    category: 'Подарки',
    date: '2026-07-05',
    description: 'Подарок от родственников',
    paymentMethod: 'cash',
  },
];

const defaultFilters: TransactionFilters = {
  type: 'all',
  category: 'all',
  currency: 'all',
  search: '',
};

describe('filterTransactions', () => {
  it('возвращает все операции, если фильтры не выбраны', () => {
    const result = filterTransactions(transactions, defaultFilters);

    expect(result).toHaveLength(5);
    expect(result).toEqual(transactions);
  });

  it('фильтрует операции по типу income', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      type: 'income',
    });

    expect(result).toHaveLength(2);
    expect(result.map((transaction) => transaction.id)).toEqual(['1', '5']);
  });

  it('фильтрует операции по типу expense', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      type: 'expense',
    });

    expect(result).toHaveLength(3);
    expect(result.map((transaction) => transaction.id)).toEqual([
      '2',
      '3',
      '4',
    ]);
  });

  it('фильтрует операции по категории', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      category: 'Продукты',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('фильтрует операции по валюте', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      currency: 'USD',
    });

    expect(result).toHaveLength(2);
    expect(result.map((transaction) => transaction.id)).toEqual(['3', '5']);
  });

  it('ищет операцию по описанию', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      search: 'кофе',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('ищет операцию по категории', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      search: 'транспорт',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('4');
  });

  it('поиск не зависит от регистра', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      search: 'КОФЕ',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('обрезает лишние пробелы в поиске', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      search: '   кофе   ',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('возвращает пустой массив, если ничего не найдено', () => {
    const result = filterTransactions(transactions, {
      ...defaultFilters,
      search: 'спортзал',
    });

    expect(result).toHaveLength(0);
  });

  it('применяет несколько фильтров одновременно', () => {
    const result = filterTransactions(transactions, {
      type: 'expense',
      category: 'Кафе',
      currency: 'USD',
      search: 'обед',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('возвращает пустой массив, если один из комбинированных фильтров не совпадает', () => {
    const result = filterTransactions(transactions, {
      type: 'expense',
      category: 'Кафе',
      currency: 'EUR',
      search: 'обед',
    });

    expect(result).toHaveLength(0);
  });

  it('находит по категории, даже если description пустой', () => {
    const transactionsWithEmptyDescription: Transaction[] = [
      {
        id: '1',
        type: 'expense',
        amount: 50,
        currency: 'BYN',
        category: 'Аптека',
        date: '2026-07-01',
        description: '',
        paymentMethod: 'card',
      },
    ];

    const result = filterTransactions(transactionsWithEmptyDescription, {
      ...defaultFilters,
      search: 'аптека',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('работает, если description отсутствует', () => {
    const transactionsWithoutDescription: Transaction[] = [
      {
        id: '1',
        type: 'expense',
        amount: 50,
        currency: 'BYN',
        category: 'Аптека',
        date: '2026-07-01',
        paymentMethod: 'card',
      },
    ];

    const result = filterTransactions(transactionsWithoutDescription, {
      ...defaultFilters,
      search: 'аптека',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });
});

