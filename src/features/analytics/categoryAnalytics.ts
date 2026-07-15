import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Currency } from '../../types/currency';
import type { Transaction } from '../../types/transaction';
import { convertCurrency } from '../../utils/currency';

export type CategoryExpenseStat = {
  category: string;
  amount: number;
};

export function getExpensesByCategory(
  transactions: Transaction[],
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): CategoryExpenseStat[] {
  const expensesByCategory: Record<string, number> = {};

  transactions
    .filter((transaction) => transaction.type === 'expense')
    .forEach((transaction) => {
      const amount = convertCurrency(
        transaction.amount,
        transaction.currency,
        displayCurrency,
        exchangeRates
      );

      if (!expensesByCategory[transaction.category]) {
        expensesByCategory[transaction.category] = 0;
      }

      expensesByCategory[transaction.category] += amount;
    });

  return Object.entries(expensesByCategory)
    .map(([category, amount]) => ({
      category,
      amount: Number(amount.toFixed(2)),
    }))
    .sort((a, b) => b.amount - a.amount);
}